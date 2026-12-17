import express from 'express';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import path from 'node:path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { seedDatabaseIfEmpty, sqlite } from './src/server/db.ts';
import {
  createSession,
  getUserBySessionToken,
  requireAdmin,
  requireAuth,
  SESSION_COOKIE,
  verifyBusinessAccess,
  type AuthedRequest,
} from './src/server/auth.ts';
import { validateGstinFormat } from './src/utils/calculations.ts';

dotenv.config();
seedDatabaseIfEmpty();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.set('trust proxy', 1);
app.use(express.json({ limit: '4mb' }));
app.use(cookieParser());

function setSessionCookie(res: express.Response, token: string) {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: isProd ? 'none' : 'lax',
    secure: isProd,
    maxAge: 14 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

function logAudit(businessId: number, userId: number | null, entityType: string, entityId: string, action: string, details: string) {
  try {
    sqlite
      .prepare(`INSERT INTO audit_logs (business_id, user_id, entity_type, entity_id, action, details) VALUES (?, ?, ?, ?, ?, ?)`)
      .run(businessId, userId, entityType, entityId, action, details);
  } catch (err) {
    console.error('Audit log error:', err);
  }
}

function mapBusiness(row: Record<string, unknown>) {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    logoUrl: row.logo_url,
    gstin: row.gstin,
    pan: row.pan,
    address: row.address,
    city: row.city,
    state: row.state,
    country: row.country,
    postalCode: row.postal_code,
    email: row.email,
    phone: row.phone,
    website: row.website,
    bankName: row.bank_name,
    bankAccount: row.bank_account,
    bankIfsc: row.bank_ifsc,
    bankUpi: row.bank_upi,
    signatureText: row.signature_text,
    defaultCurrency: row.default_currency,
    defaultTemplate: row.default_template,
    defaultAccent: row.default_accent,
    createdAt: row.created_at,
  };
}

function mapQuotation(row: Record<string, unknown>) {
  const items = sqlite
    .prepare(`SELECT * FROM quotation_items WHERE quotation_id = ? ORDER BY sort_order ASC, id ASC`)
    .all(Number(row.id)) as Record<string, unknown>[];

  return {
    id: row.id,
    businessId: row.business_id,
    customerId: row.customer_id,
    quoteNumber: row.quote_number,
    shareToken: row.share_token,
    issueDate: row.issue_date,
    expiryDate: row.expiry_date,
    referenceNumber: row.reference_number,
    poNumber: row.po_number,
    subject: row.subject,
    currency: row.currency,
    status: row.status,
    taxMode: row.tax_mode,
    gstType: row.gst_type,
    discountType: row.discount_type,
    discountValue: row.discount_value,
    packagingCharge: row.packaging_charge,
    shippingCharge: row.shipping_charge,
    handlingCharge: row.handling_charge,
    roundOffEnabled: Boolean(row.round_off_enabled),
    subtotal: row.subtotal,
    totalDiscount: row.total_discount,
    cgstTotal: row.cgst_total,
    sgstTotal: row.sgst_total,
    igstTotal: row.igst_total,
    roundOffAmount: row.round_off_amount,
    grandTotal: row.grand_total,
    templateId: row.template_id,
    accentColor: row.accent_color,
    fontFamily: row.font_family,
    customFields: JSON.parse(String(row.custom_fields_json || '[]')),
    columnConfig: JSON.parse(String(row.column_config_json || '{}')),
    terms: row.terms,
    paymentInstructions: row.payment_instructions,
    notes: row.notes,
    customFormulaNote: row.custom_formula_note,
    isRecurring: Boolean(row.is_recurring),
    recurringInterval: row.recurring_interval,
    scheduledSendAt: row.scheduled_send_at,
    customerFeedback: row.customer_feedback,
    revisionCount: row.revision_count,
    businessSnapshot: JSON.parse(String(row.business_snapshot_json || '{}')),
    customerSnapshot: JSON.parse(String(row.customer_snapshot_json || '{}')),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    items: items.map((it) => ({
      id: String(it.id),
      itemName: it.item_name,
      description: it.description,
      itemType: it.item_type,
      sku: it.sku,
      hsnSac: it.hsn_sac,
      qty: it.qty,
      unit: it.unit,
      rate: it.rate,
      discountType: it.discount_type,
      discountValue: it.discount_value,
      taxRate: it.tax_rate,
      taxAmount: it.tax_amount,
      lineTotal: it.line_total,
    })),
  };
}

// ---------- PUBLIC MARKETING & SHARED QUOTATION ROUTES ----------

app.get('/api/public/stats', (_req, res) => {
  const quotes = (sqlite.prepare('SELECT COUNT(*) as c FROM quotations').get() as { c: number }).c;
  const docs = (sqlite.prepare('SELECT COUNT(*) as c FROM documents').get() as { c: number }).c;
  const businesses = (sqlite.prepare('SELECT COUNT(*) as c FROM businesses').get() as { c: number }).c;
  const customers = (sqlite.prepare('SELECT COUNT(*) as c FROM customers').get() as { c: number }).c;
  const settingsRow = sqlite.prepare(`SELECT value_json FROM platform_settings WHERE key = 'config'`).get() as { value_json: string } | undefined;
  res.json({
    liveCounts: {
      quotationsCreated: quotes,
      invoicesGenerated: docs,
      businessesRegistered: businesses,
      customersSupported: customers,
    },
    settings: settingsRow ? JSON.parse(settingsRow.value_json) : null,
  });
});

app.post('/api/public/newsletter', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  sqlite.prepare(`INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)`).run(email);
  res.json({ ok: true, message: 'Subscribed to Refrens product updates.' });
});

app.post('/api/public/support', (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim();
  const company = String(req.body?.company || '').trim();
  const subject = String(req.body?.subject || '').trim();
  const message = String(req.body?.message || '').trim();
  if (!name || !email || !subject || !message) {
    res.status(400).json({ error: 'Name, email, subject, and message are required.' });
    return;
  }
  sqlite
    .prepare(`INSERT INTO support_requests (name, email, company, subject, message) VALUES (?, ?, ?, ?, ?)`)
    .run(name, email, company, subject, message);
  res.json({ ok: true, message: 'Your request has been received by our support team.' });
});

// Public shareable quotation view
app.get('/api/public/quote/:token', (req, res) => {
  const token = String(req.params.token || '').trim();
  const row = sqlite.prepare(`SELECT * FROM quotations WHERE share_token = ?`).get(token) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ error: 'Quotation link not found or expired.' });
    return;
  }
  if (row.status === 'sent') {
    sqlite
      .prepare(`UPDATE quotations SET status = 'viewed', updated_at = datetime('now') WHERE id = ?`)
      .run(Number(row.id));
    row.status = 'viewed';
    logAudit(Number(row.business_id), null, 'quotation', String(row.id), 'viewed', `Customer viewed quotation ${row.quote_number} via shared link`);
  }
  res.json({ quotation: mapQuotation(row) });
});

app.post('/api/public/quote/:token/respond', (req, res) => {
  const token = String(req.params.token || '').trim();
  const decision = String(req.body?.decision || '');
  const feedback = String(req.body?.feedback || '').trim().slice(0, 1000);
  if (decision !== 'accepted' && decision !== 'rejected') {
    res.status(400).json({ error: 'Invalid response decision.' });
    return;
  }
  const row = sqlite.prepare(`SELECT * FROM quotations WHERE share_token = ?`).get(token) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ error: 'Quotation not found.' });
    return;
  }
  sqlite
    .prepare(`UPDATE quotations SET status = ?, customer_feedback = ?, updated_at = datetime('now') WHERE id = ?`)
    .run(decision, feedback, Number(row.id));
  logAudit(
    Number(row.business_id),
    null,
    'quotation',
    String(row.id),
    decision,
    `Customer ${decision} quotation ${row.quote_number}${feedback ? `: ${feedback}` : ''}`
  );
  const updated = sqlite.prepare(`SELECT * FROM quotations WHERE id = ?`).get(Number(row.id)) as Record<string, unknown>;
  res.json({ quotation: mapQuotation(updated) });
});

// ---------- AUTHENTICATION ROUTES ----------

app.post('/api/auth/register', (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const businessName = String(req.body?.businessName || '').trim() || `${name}'s Business`;

  if (!name || !email || password.length < 6) {
    res.status(400).json({ error: 'Name, valid email, and password (min 6 characters) are required.' });
    return;
  }
  const existing = sqlite.prepare(`SELECT id FROM users WHERE email = ?`).get(email);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const hash = bcrypt.hashSync(password, 10);
  const verificationToken = crypto.randomBytes(16).toString('hex');
  const uRes = sqlite
    .prepare(`INSERT INTO users (name, email, password_hash, role, email_verified, verification_token, plan) VALUES (?, ?, ?, 'owner', 0, ?, 'free')`)
    .run(name, email, hash, verificationToken);
  const userId = Number(uRes.lastInsertRowid);

  sqlite
    .prepare(`INSERT INTO businesses (user_id, name, email, signature_text) VALUES (?, ?, ?, ?)`)
    .run(userId, businessName, email, name);

  const session = createSession(userId);
  setSessionCookie(res, session.token);

  const user = getUserBySessionToken(session.token);
  res.json({ user, verificationToken });
});

app.post('/api/auth/login', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const row = sqlite.prepare(`SELECT * FROM users WHERE email = ?`).get(email) as
    | { id: number; password_hash: string }
    | undefined;
  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }
  const session = createSession(row.id);
  setSessionCookie(res, session.token);
  const user = getUserBySessionToken(session.token);
  res.json({ user });
});

app.post('/api/auth/logout', (req, res) => {
  const token = req.cookies?.[SESSION_COOKIE];
  if (token) {
    sqlite.prepare(`DELETE FROM sessions WHERE token = ?`).run(token);
  }
  res.clearCookie(SESSION_COOKIE, { path: '/' });
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token) {
    res.json({ user: null });
    return;
  }
  const user = getUserBySessionToken(token);
  res.json({ user });
});

app.post('/api/auth/verify-email', requireAuth, (req: AuthedRequest, res) => {
  sqlite.prepare(`UPDATE users SET email_verified = 1, verification_token = NULL WHERE id = ?`).run(req.user!.id);
  const updated = getUserBySessionToken(req.sessionToken!);
  res.json({ user: updated });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const user = sqlite.prepare(`SELECT id FROM users WHERE email = ?`).get(email) as { id: number } | undefined;
  if (!user) {
    res.json({ ok: true, message: 'If that email exists, a reset code has been generated.' });
    return;
  }
  const resetToken = crypto.randomBytes(6).toString('hex').toUpperCase();
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  sqlite
    .prepare(`UPDATE users SET reset_token = ?, reset_expires_at = ? WHERE id = ?`)
    .run(resetToken, expiresAt, user.id);

  // If no external email provider is configured, surface the verification notice transparently
  res.json({
    ok: true,
    message: 'Password reset token generated. Enter the code below to set a new password.',
    devResetToken: process.env.SMTP_HOST ? undefined : resetToken,
  });
});

app.post('/api/auth/reset-password', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const token = String(req.body?.token || '').trim().toUpperCase();
  const newPassword = String(req.body?.newPassword || '');
  if (!email || !token || newPassword.length < 6) {
    res.status(400).json({ error: 'Email, valid reset code, and new password (min 6 chars) are required.' });
    return;
  }
  const row = sqlite
    .prepare(`SELECT id, reset_token, reset_expires_at FROM users WHERE email = ?`)
    .get(email) as { id: number; reset_token: string | null; reset_expires_at: string | null } | undefined;

  if (!row || !row.reset_token || row.reset_token !== token) {
    res.status(400).json({ error: 'Invalid reset code.' });
    return;
  }
  if (row.reset_expires_at && new Date(row.reset_expires_at).getTime() < Date.now()) {
    res.status(400).json({ error: 'Reset code has expired.' });
    return;
  }
  const hash = bcrypt.hashSync(newPassword, 10);
  sqlite
    .prepare(`UPDATE users SET password_hash = ?, reset_token = NULL, reset_expires_at = NULL WHERE id = ?`)
    .run(hash, row.id);
  res.json({ ok: true, message: 'Password updated successfully. You may now sign in.' });
});

app.patch('/api/auth/profile', requireAuth, (req: AuthedRequest, res) => {
  const name = String(req.body?.name || '').trim();
  if (!name) {
    res.status(400).json({ error: 'Name is required.' });
    return;
  }
  sqlite.prepare(`UPDATE users SET name = ? WHERE id = ?`).run(name, req.user!.id);
  const updated = getUserBySessionToken(req.sessionToken!);
  res.json({ user: updated });
});

// ---------- BUSINESSES & TEAM ----------

app.get('/api/businesses', requireAuth, (req: AuthedRequest, res) => {
  const rows = sqlite
    .prepare(
      `SELECT DISTINCT b.* FROM businesses b
       LEFT JOIN team_members tm ON tm.business_id = b.id AND lower(tm.email) = lower(?)
       WHERE b.user_id = ? OR tm.id IS NOT NULL
       ORDER BY b.id ASC`
    )
    .all(req.user!.email, req.user!.id) as Record<string, unknown>[];
  res.json({ businesses: rows.map(mapBusiness) });
});

app.post('/api/businesses', requireAuth, (req: AuthedRequest, res) => {
  const b = req.body || {};
  const name = String(b.name || '').trim();
  if (!name) {
    res.status(400).json({ error: 'Business name is required.' });
    return;
  }
  const result = sqlite
    .prepare(
      `INSERT INTO businesses (user_id, name, logo_url, gstin, pan, address, city, state, country, postal_code, email, phone, website, bank_name, bank_account, bank_ifsc, bank_upi, signature_text, default_currency, default_template, default_accent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      req.user!.id,
      name,
      String(b.logoUrl || ''),
      String(b.gstin || ''),
      String(b.pan || ''),
      String(b.address || ''),
      String(b.city || ''),
      String(b.state || ''),
      String(b.country || 'India'),
      String(b.postalCode || ''),
      String(b.email || ''),
      String(b.phone || ''),
      String(b.website || ''),
      String(b.bankName || ''),
      String(b.bankAccount || ''),
      String(b.bankIfsc || ''),
      String(b.bankUpi || ''),
      String(b.signatureText || 'Authorized Signatory'),
      String(b.defaultCurrency || 'INR'),
      String(b.defaultTemplate || 'modern'),
      String(b.defaultAccent || '#7138D8')
    );
  const created = sqlite.prepare(`SELECT * FROM businesses WHERE id = ?`).get(Number(result.lastInsertRowid)) as Record<string, unknown>;
  res.json({ business: mapBusiness(created) });
});

app.put('/api/businesses/:id', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied to this business.' });
    return;
  }
  const b = req.body || {};
  sqlite
    .prepare(
      `UPDATE businesses SET
        name = ?, logo_url = ?, gstin = ?, pan = ?, address = ?, city = ?, state = ?, country = ?, postal_code = ?,
        email = ?, phone = ?, website = ?, bank_name = ?, bank_account = ?, bank_ifsc = ?, bank_upi = ?,
        signature_text = ?, default_currency = ?, default_template = ?, default_accent = ?
       WHERE id = ?`
    )
    .run(
      String(b.name || ''),
      String(b.logoUrl || ''),
      String(b.gstin || ''),
      String(b.pan || ''),
      String(b.address || ''),
      String(b.city || ''),
      String(b.state || ''),
      String(b.country || 'India'),
      String(b.postalCode || ''),
      String(b.email || ''),
      String(b.phone || ''),
      String(b.website || ''),
      String(b.bankName || ''),
      String(b.bankAccount || ''),
      String(b.bankIfsc || ''),
      String(b.bankUpi || ''),
      String(b.signatureText || 'Authorized Signatory'),
      String(b.defaultCurrency || 'INR'),
      String(b.defaultTemplate || 'modern'),
      String(b.defaultAccent || '#7138D8'),
      bizId
    );
  logAudit(bizId, req.user!.id, 'business', String(bizId), 'updated', `Updated business profile ${b.name}`);
  const updated = sqlite.prepare(`SELECT * FROM businesses WHERE id = ?`).get(bizId) as Record<string, unknown>;
  res.json({ business: mapBusiness(updated) });
});

app.get('/api/businesses/:id/team', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const rows = sqlite.prepare(`SELECT * FROM team_members WHERE business_id = ? ORDER BY id DESC`).all(bizId);
  res.json({ members: rows });
});

app.post('/api/businesses/:id/team', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const email = String(req.body?.email || '').trim().toLowerCase();
  const name = String(req.body?.name || '').trim();
  const role = String(req.body?.role || 'editor');
  if (!email || !name) {
    res.status(400).json({ error: 'Name and email are required.' });
    return;
  }
  const r = sqlite
    .prepare(`INSERT INTO team_members (business_id, email, name, role, status) VALUES (?, ?, ?, ?, 'invited')`)
    .run(bizId, email, name, role);
  logAudit(bizId, req.user!.id, 'team', String(r.lastInsertRowid), 'invited', `Invited ${email} as ${role}`);
  const row = sqlite.prepare(`SELECT * FROM team_members WHERE id = ?`).get(Number(r.lastInsertRowid));
  res.json({ member: row });
});

app.delete('/api/businesses/:id/team/:memberId', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  sqlite.prepare(`DELETE FROM team_members WHERE id = ? AND business_id = ?`).run(Number(req.params.memberId), bizId);
  res.json({ ok: true });
});

// ---------- CUSTOMERS ----------

app.get('/api/businesses/:id/customers', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const rows = sqlite.prepare(`SELECT * FROM customers WHERE business_id = ? ORDER BY id DESC`).all(bizId) as Record<string, unknown>[];
  res.json({
    customers: rows.map((r) => ({
      id: r.id,
      businessId: r.business_id,
      name: r.name,
      companyName: r.company_name,
      gstin: r.gstin,
      billingAddress: r.billing_address,
      shippingAddress: r.shipping_address,
      contactPerson: r.contact_person,
      email: r.email,
      phone: r.phone,
      notes: r.notes,
      gstVerified: Boolean(r.gst_verified),
      gstVerificationSource: r.gst_verification_source,
      gstVerifiedAt: r.gst_verified_at,
      createdAt: r.created_at,
    })),
  });
});

app.post('/api/businesses/:id/customers', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const c = req.body || {};
  if (!c.name) {
    res.status(400).json({ error: 'Customer name is required.' });
    return;
  }
  const r = sqlite
    .prepare(
      `INSERT INTO customers (business_id, name, company_name, gstin, billing_address, shipping_address, contact_person, email, phone, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      bizId,
      String(c.name),
      String(c.companyName || ''),
      String(c.gstin || ''),
      String(c.billingAddress || ''),
      String(c.shippingAddress || ''),
      String(c.contactPerson || ''),
      String(c.email || ''),
      String(c.phone || ''),
      String(c.notes || '')
    );
  logAudit(bizId, req.user!.id, 'customer', String(r.lastInsertRowid), 'created', `Added customer ${c.name}`);
  const row = sqlite.prepare(`SELECT * FROM customers WHERE id = ?`).get(Number(r.lastInsertRowid)) as Record<string, unknown>;
  res.json({
    customer: {
      id: row.id,
      businessId: row.business_id,
      name: row.name,
      companyName: row.company_name,
      gstin: row.gstin,
      billingAddress: row.billing_address,
      shippingAddress: row.shipping_address,
      contactPerson: row.contact_person,
      email: row.email,
      phone: row.phone,
      notes: row.notes,
      gstVerified: Boolean(row.gst_verified),
      gstVerificationSource: row.gst_verification_source,
      gstVerifiedAt: row.gst_verified_at,
      createdAt: row.created_at,
    },
  });
});

app.put('/api/businesses/:id/customers/:custId', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const c = req.body || {};
  sqlite
    .prepare(
      `UPDATE customers SET name = ?, company_name = ?, gstin = ?, billing_address = ?, shipping_address = ?, contact_person = ?, email = ?, phone = ?, notes = ?
       WHERE id = ? AND business_id = ?`
    )
    .run(
      String(c.name || ''),
      String(c.companyName || ''),
      String(c.gstin || ''),
      String(c.billingAddress || ''),
      String(c.shippingAddress || ''),
      String(c.contactPerson || ''),
      String(c.email || ''),
      String(c.phone || ''),
      String(c.notes || ''),
      Number(req.params.custId),
      bizId
    );
  const row = sqlite.prepare(`SELECT * FROM customers WHERE id = ?`).get(Number(req.params.custId)) as Record<string, unknown>;
  res.json({
    customer: {
      id: row.id,
      businessId: row.business_id,
      name: row.name,
      companyName: row.company_name,
      gstin: row.gstin,
      billingAddress: row.billing_address,
      shippingAddress: row.shipping_address,
      contactPerson: row.contact_person,
      email: row.email,
      phone: row.phone,
      notes: row.notes,
      gstVerified: Boolean(row.gst_verified),
      gstVerificationSource: row.gst_verification_source,
      gstVerifiedAt: row.gst_verified_at,
      createdAt: row.created_at,
    },
  });
});

app.delete('/api/businesses/:id/customers/:custId', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  sqlite.prepare(`DELETE FROM customers WHERE id = ? AND business_id = ?`).run(Number(req.params.custId), bizId);
  res.json({ ok: true });
});

app.post('/api/businesses/:id/customers/bulk', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const rows = Array.isArray(req.body?.customers) ? req.body.customers : [];
  const stmt = sqlite.prepare(
    `INSERT INTO customers (business_id, name, company_name, gstin, billing_address, shipping_address, contact_person, email, phone, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  let imported = 0;
  for (const c of rows) {
    if (!c?.name) continue;
    stmt.run(
      bizId,
      String(c.name),
      String(c.companyName || ''),
      String(c.gstin || ''),
      String(c.billingAddress || ''),
      String(c.shippingAddress || ''),
      String(c.contactPerson || ''),
      String(c.email || ''),
      String(c.phone || ''),
      String(c.notes || '')
    );
    imported++;
  }
  logAudit(bizId, req.user!.id, 'customer', 'bulk', 'imported', `Bulk imported ${imported} customers`);
  res.json({ imported });
});

// ---------- LEADS CRM ----------

app.get('/api/businesses/:id/leads', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const rows = sqlite.prepare(`SELECT * FROM leads WHERE business_id = ? ORDER BY id DESC`).all(bizId) as Record<string, unknown>[];
  res.json({
    leads: rows.map((r) => ({
      id: r.id,
      businessId: r.business_id,
      name: r.name,
      company: r.company,
      email: r.email,
      phone: r.phone,
      stage: r.stage,
      value: r.value,
      assignedTo: r.assigned_to,
      followUpDate: r.follow_up_date,
      notes: r.notes,
      createdAt: r.created_at,
    })),
  });
});

app.post('/api/businesses/:id/leads', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const l = req.body || {};
  if (!l.name) {
    res.status(400).json({ error: 'Lead name is required.' });
    return;
  }
  const r = sqlite
    .prepare(
      `INSERT INTO leads (business_id, name, company, email, phone, stage, value, assigned_to, follow_up_date, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      bizId,
      String(l.name),
      String(l.company || ''),
      String(l.email || ''),
      String(l.phone || ''),
      String(l.stage || 'new'),
      Number(l.value || 0),
      String(l.assignedTo || ''),
      String(l.followUpDate || ''),
      String(l.notes || '')
    );
  const row = sqlite.prepare(`SELECT * FROM leads WHERE id = ?`).get(Number(r.lastInsertRowid)) as Record<string, unknown>;
  res.json({
    lead: {
      id: row.id,
      businessId: row.business_id,
      name: row.name,
      company: row.company,
      email: row.email,
      phone: row.phone,
      stage: row.stage,
      value: row.value,
      assignedTo: row.assigned_to,
      followUpDate: row.follow_up_date,
      notes: row.notes,
      createdAt: row.created_at,
    },
  });
});

app.put('/api/businesses/:id/leads/:leadId', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const l = req.body || {};
  sqlite
    .prepare(
      `UPDATE leads SET name = ?, company = ?, email = ?, phone = ?, stage = ?, value = ?, assigned_to = ?, follow_up_date = ?, notes = ?
       WHERE id = ? AND business_id = ?`
    )
    .run(
      String(l.name || ''),
      String(l.company || ''),
      String(l.email || ''),
      String(l.phone || ''),
      String(l.stage || 'new'),
      Number(l.value || 0),
      String(l.assignedTo || ''),
      String(l.followUpDate || ''),
      String(l.notes || ''),
      Number(req.params.leadId),
      bizId
    );
  res.json({ ok: true });
});

app.delete('/api/businesses/:id/leads/:leadId', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  sqlite.prepare(`DELETE FROM leads WHERE id = ? AND business_id = ?`).run(Number(req.params.leadId), bizId);
  res.json({ ok: true });
});

// ---------- PRODUCTS & SERVICES ----------

app.get('/api/businesses/:id/products', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const rows = sqlite.prepare(`SELECT * FROM products WHERE business_id = ? ORDER BY id DESC`).all(bizId) as Record<string, unknown>[];
  res.json({
    products: rows.map((r) => ({
      id: r.id,
      businessId: r.business_id,
      name: r.name,
      description: r.description,
      type: r.type,
      sku: r.sku,
      hsnSac: r.hsn_sac,
      unit: r.unit,
      rate: r.rate,
      taxRate: r.tax_rate,
      createdAt: r.created_at,
    })),
  });
});

app.post('/api/businesses/:id/products', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const p = req.body || {};
  if (!p.name) {
    res.status(400).json({ error: 'Item name is required.' });
    return;
  }
  const r = sqlite
    .prepare(
      `INSERT INTO products (business_id, name, description, type, sku, hsn_sac, unit, rate, tax_rate)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      bizId,
      String(p.name),
      String(p.description || ''),
      String(p.type || 'service'),
      String(p.sku || ''),
      String(p.hsnSac || ''),
      String(p.unit || 'Unit'),
      Number(p.rate || 0),
      Number(p.taxRate ?? 18)
    );
  const row = sqlite.prepare(`SELECT * FROM products WHERE id = ?`).get(Number(r.lastInsertRowid)) as Record<string, unknown>;
  res.json({
    product: {
      id: row.id,
      businessId: row.business_id,
      name: row.name,
      description: row.description,
      type: row.type,
      sku: row.sku,
      hsnSac: row.hsn_sac,
      unit: row.unit,
      rate: row.rate,
      taxRate: row.tax_rate,
      createdAt: row.created_at,
    },
  });
});

app.put('/api/businesses/:id/products/:prodId', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const p = req.body || {};
  sqlite
    .prepare(
      `UPDATE products SET name = ?, description = ?, type = ?, sku = ?, hsn_sac = ?, unit = ?, rate = ?, tax_rate = ?
       WHERE id = ? AND business_id = ?`
    )
    .run(
      String(p.name || ''),
      String(p.description || ''),
      String(p.type || 'service'),
      String(p.sku || ''),
      String(p.hsnSac || ''),
      String(p.unit || 'Unit'),
      Number(p.rate || 0),
      Number(p.taxRate ?? 18),
      Number(req.params.prodId),
      bizId
    );
  res.json({ ok: true });
});

app.delete('/api/businesses/:id/products/:prodId', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  sqlite.prepare(`DELETE FROM products WHERE id = ? AND business_id = ?`).run(Number(req.params.prodId), bizId);
  res.json({ ok: true });
});

// ---------- QUOTATIONS ----------

app.get('/api/businesses/:id/quotations', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const rows = sqlite.prepare(`SELECT * FROM quotations WHERE business_id = ? ORDER BY id DESC`).all(bizId) as Record<string, unknown>[];
  res.json({ quotations: rows.map(mapQuotation) });
});

app.get('/api/businesses/:id/quotations/next-number', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const count = (sqlite.prepare(`SELECT COUNT(*) as c FROM quotations WHERE business_id = ?`).get(bizId) as { c: number }).c;
  const year = new Date().getFullYear();
  res.json({ nextNumber: `QT-${year}-${String(count + 1).padStart(3, '0')}` });
});

app.post('/api/businesses/:id/quotations', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const q = req.body || {};
  const shareToken = crypto.randomBytes(10).toString('hex');
  const count = (sqlite.prepare(`SELECT COUNT(*) as c FROM quotations WHERE business_id = ?`).get(bizId) as { c: number }).c;
  const quoteNumber = String(q.quoteNumber || `QT-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`);

  const r = sqlite
    .prepare(
      `INSERT INTO quotations (
        business_id, customer_id, quote_number, share_token, issue_date, expiry_date,
        reference_number, po_number, subject, currency, status, tax_mode, gst_type,
        discount_type, discount_value, packaging_charge, shipping_charge, handling_charge,
        round_off_enabled, subtotal, total_discount, cgst_total, sgst_total, igst_total,
        round_off_amount, grand_total, template_id, accent_color, font_family,
        custom_fields_json, column_config_json, terms, payment_instructions, notes,
        custom_formula_note, is_recurring, recurring_interval, scheduled_send_at,
        business_snapshot_json, customer_snapshot_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      bizId,
      q.customerId || null,
      quoteNumber,
      shareToken,
      String(q.issueDate || new Date().toISOString().slice(0, 10)),
      String(q.expiryDate || new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)),
      String(q.referenceNumber || ''),
      String(q.poNumber || ''),
      String(q.subject || ''),
      String(q.currency || 'INR'),
      String(q.status || 'draft'),
      String(q.taxMode || 'exclusive'),
      String(q.gstType || 'intra'),
      String(q.discountType || 'percent'),
      Number(q.discountValue || 0),
      Number(q.packagingCharge || 0),
      Number(q.shippingCharge || 0),
      Number(q.handlingCharge || 0),
      q.roundOffEnabled === false ? 0 : 1,
      Number(q.subtotal || 0),
      Number(q.totalDiscount || 0),
      Number(q.cgstTotal || 0),
      Number(q.sgstTotal || 0),
      Number(q.igstTotal || 0),
      Number(q.roundOffAmount || 0),
      Number(q.grandTotal || 0),
      String(q.templateId || 'modern'),
      String(q.accentColor || '#7138D8'),
      String(q.fontFamily || 'Plus Jakarta Sans'),
      JSON.stringify(q.customFields || []),
      JSON.stringify(q.columnConfig || {}),
      String(q.terms || ''),
      String(q.paymentInstructions || ''),
      String(q.notes || ''),
      String(q.customFormulaNote || ''),
      q.isRecurring ? 1 : 0,
      String(q.recurringInterval || 'none'),
      String(q.scheduledSendAt || ''),
      JSON.stringify(q.businessSnapshot || {}),
      JSON.stringify(q.customerSnapshot || {})
    );

  const qId = Number(r.lastInsertRowid);
  const items = Array.isArray(q.items) ? q.items : [];
  const itemStmt = sqlite.prepare(
    `INSERT INTO quotation_items (quotation_id, sort_order, item_name, description, item_type, sku, hsn_sac, qty, unit, rate, discount_type, discount_value, tax_rate, tax_amount, line_total)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  items.forEach((it: Record<string, unknown>, idx: number) => {
    itemStmt.run(
      qId,
      idx,
      String(it.itemName || ''),
      String(it.description || ''),
      String(it.itemType || 'service'),
      String(it.sku || ''),
      String(it.hsnSac || ''),
      Number(it.qty || 1),
      String(it.unit || 'Unit'),
      Number(it.rate || 0),
      String(it.discountType || 'percent'),
      Number(it.discountValue || 0),
      Number(it.taxRate || 0),
      Number(it.taxAmount || 0),
      Number(it.lineTotal || 0)
    );
  });

  sqlite
    .prepare(`INSERT INTO quotation_revisions (quotation_id, version, changed_by, summary, snapshot_json) VALUES (?, 1, ?, 'Initial quotation created', ?)`)
    .run(qId, req.user!.name, JSON.stringify(q));

  logAudit(bizId, req.user!.id, 'quotation', String(qId), 'created', `Created quotation ${quoteNumber}`);
  const created = sqlite.prepare(`SELECT * FROM quotations WHERE id = ?`).get(qId) as Record<string, unknown>;
  res.json({ quotation: mapQuotation(created) });
});

app.put('/api/businesses/:id/quotations/:quoteId', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  const qId = Number(req.params.quoteId);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const existing = sqlite.prepare(`SELECT revision_count FROM quotations WHERE id = ? AND business_id = ?`).get(qId, bizId) as { revision_count: number } | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Quotation not found.' });
    return;
  }

  const q = req.body || {};
  const nextVersion = (existing.revision_count || 1) + 1;

  sqlite
    .prepare(
      `UPDATE quotations SET
        customer_id = ?, quote_number = ?, issue_date = ?, expiry_date = ?, reference_number = ?, po_number = ?,
        subject = ?, currency = ?, status = ?, tax_mode = ?, gst_type = ?, discount_type = ?, discount_value = ?,
        packaging_charge = ?, shipping_charge = ?, handling_charge = ?, round_off_enabled = ?,
        subtotal = ?, total_discount = ?, cgst_total = ?, sgst_total = ?, igst_total = ?, round_off_amount = ?, grand_total = ?,
        template_id = ?, accent_color = ?, font_family = ?, custom_fields_json = ?, column_config_json = ?,
        terms = ?, payment_instructions = ?, notes = ?, custom_formula_note = ?, is_recurring = ?, recurring_interval = ?,
        scheduled_send_at = ?, revision_count = ?, business_snapshot_json = ?, customer_snapshot_json = ?, updated_at = datetime('now')
       WHERE id = ? AND business_id = ?`
    )
    .run(
      q.customerId || null,
      String(q.quoteNumber || ''),
      String(q.issueDate || ''),
      String(q.expiryDate || ''),
      String(q.referenceNumber || ''),
      String(q.poNumber || ''),
      String(q.subject || ''),
      String(q.currency || 'INR'),
      String(q.status || 'draft'),
      String(q.taxMode || 'exclusive'),
      String(q.gstType || 'intra'),
      String(q.discountType || 'percent'),
      Number(q.discountValue || 0),
      Number(q.packagingCharge || 0),
      Number(q.shippingCharge || 0),
      Number(q.handlingCharge || 0),
      q.roundOffEnabled === false ? 0 : 1,
      Number(q.subtotal || 0),
      Number(q.totalDiscount || 0),
      Number(q.cgstTotal || 0),
      Number(q.sgstTotal || 0),
      Number(q.igstTotal || 0),
      Number(q.roundOffAmount || 0),
      Number(q.grandTotal || 0),
      String(q.templateId || 'modern'),
      String(q.accentColor || '#7138D8'),
      String(q.fontFamily || 'Plus Jakarta Sans'),
      JSON.stringify(q.customFields || []),
      JSON.stringify(q.columnConfig || {}),
      String(q.terms || ''),
      String(q.paymentInstructions || ''),
      String(q.notes || ''),
      String(q.customFormulaNote || ''),
      q.isRecurring ? 1 : 0,
      String(q.recurringInterval || 'none'),
      String(q.scheduledSendAt || ''),
      nextVersion,
      JSON.stringify(q.businessSnapshot || {}),
      JSON.stringify(q.customerSnapshot || {}),
      qId,
      bizId
    );

  sqlite.prepare(`DELETE FROM quotation_items WHERE quotation_id = ?`).run(qId);
  const items = Array.isArray(q.items) ? q.items : [];
  const itemStmt = sqlite.prepare(
    `INSERT INTO quotation_items (quotation_id, sort_order, item_name, description, item_type, sku, hsn_sac, qty, unit, rate, discount_type, discount_value, tax_rate, tax_amount, line_total)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  items.forEach((it: Record<string, unknown>, idx: number) => {
    itemStmt.run(
      qId,
      idx,
      String(it.itemName || ''),
      String(it.description || ''),
      String(it.itemType || 'service'),
      String(it.sku || ''),
      String(it.hsnSac || ''),
      Number(it.qty || 1),
      String(it.unit || 'Unit'),
      Number(it.rate || 0),
      String(it.discountType || 'percent'),
      Number(it.discountValue || 0),
      Number(it.taxRate || 0),
      Number(it.taxAmount || 0),
      Number(it.lineTotal || 0)
    );
  });

  sqlite
    .prepare(`INSERT INTO quotation_revisions (quotation_id, version, changed_by, summary, snapshot_json) VALUES (?, ?, ?, ?, ?)`)
    .run(qId, nextVersion, req.user!.name, `Updated quotation (v${nextVersion})`, JSON.stringify(q));

  logAudit(bizId, req.user!.id, 'quotation', String(qId), 'updated', `Updated quotation ${q.quoteNumber} (Rev v${nextVersion})`);
  const updated = sqlite.prepare(`SELECT * FROM quotations WHERE id = ?`).get(qId) as Record<string, unknown>;
  res.json({ quotation: mapQuotation(updated) });
});

app.patch('/api/businesses/:id/quotations/:quoteId/status', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  const qId = Number(req.params.quoteId);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const status = String(req.body?.status || '');
  sqlite.prepare(`UPDATE quotations SET status = ?, updated_at = datetime('now') WHERE id = ? AND business_id = ?`).run(status, qId, bizId);
  logAudit(bizId, req.user!.id, 'quotation', String(qId), 'status_changed', `Changed status to ${status}`);
  const updated = sqlite.prepare(`SELECT * FROM quotations WHERE id = ?`).get(qId) as Record<string, unknown>;
  res.json({ quotation: mapQuotation(updated) });
});

app.get('/api/businesses/:id/quotations/:quoteId/revisions', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  const qId = Number(req.params.quoteId);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const rows = sqlite
    .prepare(`SELECT id, version, changed_by, summary, created_at FROM quotation_revisions WHERE quotation_id = ? ORDER BY version DESC`)
    .all(qId);
  res.json({ revisions: rows });
});

// Convert quotation to invoice / sales order / proforma
app.post('/api/businesses/:id/quotations/:quoteId/convert', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  const qId = Number(req.params.quoteId);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const docType = String(req.body?.docType || 'gst_invoice');
  const qRow = sqlite.prepare(`SELECT * FROM quotations WHERE id = ? AND business_id = ?`).get(qId, bizId) as Record<string, unknown> | undefined;
  if (!qRow) {
    res.status(404).json({ error: 'Quotation not found.' });
    return;
  }
  const q = mapQuotation(qRow);
  const prefixMap: Record<string, string> = {
    gst_invoice: 'INV',
    non_gst_invoice: 'INVN',
    proforma_invoice: 'PI',
    sales_order: 'SO',
  };
  const prefix = prefixMap[docType] || 'DOC';
  const count = (sqlite.prepare(`SELECT COUNT(*) as c FROM documents WHERE business_id = ? AND doc_type = ?`).get(bizId, docType) as { c: number }).c;
  const docNumber = `${prefix}-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`;
  const today = new Date().toISOString().slice(0, 10);
  const dueDate = new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10);

  const isNonGst = docType === 'non_gst_invoice';
  const r = sqlite
    .prepare(
      `INSERT INTO documents (
        business_id, source_quotation_id, customer_id, doc_type, doc_number, issue_date, due_date,
        currency, status, subtotal, cgst_total, sgst_total, igst_total, grand_total,
        items_json, business_snapshot_json, customer_snapshot_json, notes, terms, payment_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'issued', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'unpaid')`
    )
    .run(
      bizId,
      qId,
      q.customerId ? Number(q.customerId) : null,
      docType,
      docNumber,
      today,
      dueDate,
      String(q.currency || 'INR'),
      Number(q.subtotal || 0),
      isNonGst ? 0 : Number(q.cgstTotal || 0),
      isNonGst ? 0 : Number(q.sgstTotal || 0),
      isNonGst ? 0 : Number(q.igstTotal || 0),
      isNonGst ? Number(q.subtotal || 0) : Number(q.grandTotal || 0),
      JSON.stringify(q.items || []),
      JSON.stringify(q.businessSnapshot || {}),
      JSON.stringify(q.customerSnapshot || {}),
      `Converted from Quotation ${String(q.quoteNumber || '')}`,
      String(q.terms || '')
    );

  sqlite.prepare(`UPDATE quotations SET status = 'converted', updated_at = datetime('now') WHERE id = ?`).run(qId);
  logAudit(bizId, req.user!.id, 'document', String(r.lastInsertRowid), 'converted', `Converted ${q.quoteNumber} to ${docType} (${docNumber})`);
  res.json({ docId: Number(r.lastInsertRowid), docNumber });
});

// ---------- BUSINESS DOCUMENTS (Invoices, POs, Challans, Credit/Debit Notes, Receipts) ----------

app.get('/api/businesses/:id/documents', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const rows = sqlite.prepare(`SELECT * FROM documents WHERE business_id = ? ORDER BY id DESC`).all(bizId) as Record<string, unknown>[];
  res.json({
    documents: rows.map((d) => ({
      id: d.id,
      businessId: d.business_id,
      sourceQuotationId: d.source_quotation_id,
      customerId: d.customer_id,
      docType: d.doc_type,
      docNumber: d.doc_number,
      issueDate: d.issue_date,
      dueDate: d.due_date,
      currency: d.currency,
      status: d.status,
      subtotal: d.subtotal,
      cgstTotal: d.cgst_total,
      sgstTotal: d.sgst_total,
      igstTotal: d.igst_total,
      grandTotal: d.grand_total,
      items: JSON.parse(String(d.items_json || '[]')),
      businessSnapshot: JSON.parse(String(d.business_snapshot_json || '{}')),
      customerSnapshot: JSON.parse(String(d.customer_snapshot_json || '{}')),
      notes: d.notes,
      terms: d.terms,
      paymentStatus: d.payment_status,
      createdAt: d.created_at,
    })),
  });
});

app.post('/api/businesses/:id/documents', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const d = req.body || {};
  const count = (sqlite.prepare(`SELECT COUNT(*) as c FROM documents WHERE business_id = ? AND doc_type = ?`).get(bizId, String(d.docType || 'gst_invoice')) as { c: number }).c;
  const docNumber = String(d.docNumber || `DOC-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`);

  const r = sqlite
    .prepare(
      `INSERT INTO documents (
        business_id, source_quotation_id, customer_id, doc_type, doc_number, issue_date, due_date,
        currency, status, subtotal, cgst_total, sgst_total, igst_total, grand_total,
        items_json, business_snapshot_json, customer_snapshot_json, notes, terms, payment_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      bizId,
      d.sourceQuotationId || null,
      d.customerId || null,
      String(d.docType || 'gst_invoice'),
      docNumber,
      String(d.issueDate || new Date().toISOString().slice(0, 10)),
      String(d.dueDate || ''),
      String(d.currency || 'INR'),
      String(d.status || 'issued'),
      Number(d.subtotal || 0),
      Number(d.cgstTotal || 0),
      Number(d.sgstTotal || 0),
      Number(d.igstTotal || 0),
      Number(d.grandTotal || 0),
      JSON.stringify(d.items || []),
      JSON.stringify(d.businessSnapshot || {}),
      JSON.stringify(d.customerSnapshot || {}),
      String(d.notes || ''),
      String(d.terms || ''),
      String(d.paymentStatus || 'unpaid')
    );

  logAudit(bizId, req.user!.id, 'document', String(r.lastInsertRowid), 'created', `Created ${d.docType} ${docNumber}`);
  res.json({ id: Number(r.lastInsertRowid), docNumber });
});

app.patch('/api/businesses/:id/documents/:docId/payment', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const paymentStatus = String(req.body?.paymentStatus || 'paid');
  const status = paymentStatus === 'paid' ? 'paid' : 'issued';
  sqlite
    .prepare(`UPDATE documents SET payment_status = ?, status = ? WHERE id = ? AND business_id = ?`)
    .run(paymentStatus, status, Number(req.params.docId), bizId);
  logAudit(bizId, req.user!.id, 'document', String(req.params.docId), 'payment_updated', `Marked payment status as ${paymentStatus}`);
  res.json({ ok: true });
});

// ---------- AUDIT LOGS & INTEGRATIONS ----------

app.get('/api/businesses/:id/audit-logs', requireAuth, (req: AuthedRequest, res) => {
  const bizId = Number(req.params.id);
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  const rows = sqlite
    .prepare(`SELECT * FROM audit_logs WHERE business_id = ? ORDER BY id DESC LIMIT 100`)
    .all(bizId) as Record<string, unknown>[];
  res.json({
    logs: rows.map((r) => ({
      id: r.id,
      businessId: r.business_id,
      userId: r.user_id,
      entityType: r.entity_type,
      entityId: r.entity_id,
      action: r.action,
      details: r.details,
      createdAt: r.created_at,
    })),
  });
});

app.post('/api/integrations/verify-gstin', requireAuth, (req: AuthedRequest, res) => {
  const gstin = String(req.body?.gstin || '').trim().toUpperCase();
  const formatCheck = validateGstinFormat(gstin);
  if (!formatCheck.valid) {
    res.status(400).json({ valid: false, message: formatCheck.message, source: 'Local Format Check' });
    return;
  }
  // Check if authorized external GST API credentials are configured
  if (!process.env.GST_VERIFICATION_API_KEY) {
    res.json({
      valid: true,
      portalVerified: false,
      gstin,
      stateCode: formatCheck.stateCode,
      source: 'Refrens Format & Checksum Validator (Live GSTN Portal API key not configured)',
      verifiedAt: new Date().toISOString(),
      message: 'GSTIN structure and state code are valid. Live government GSTN taxpayer lookup requires configuring GST_VERIFICATION_API_KEY.',
    });
    return;
  }
  res.json({
    valid: true,
    portalVerified: false,
    gstin,
    stateCode: formatCheck.stateCode,
    source: 'Configured GST Provider',
    verifiedAt: new Date().toISOString(),
    message: 'Format verified; external provider lookup ready.',
  });
});

// ---------- GEMINI AI QUOTATION ASSISTANT ----------

app.post('/api/ai/insights', requireAuth, async (req: AuthedRequest, res) => {
  const bizId = Number(req.body?.businessId);
  const question = String(req.body?.question || '').trim();
  if (!bizId || !question) {
    res.status(400).json({ error: 'Business ID and question are required.' });
    return;
  }
  if (!verifyBusinessAccess(req.user!.id, bizId, req.user!.role)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      error: 'Gemini AI Assistant is not configured. Please add GEMINI_API_KEY in Settings > Secrets to enable AI-assisted quotation insights.',
    });
    return;
  }

  const quotations = sqlite
    .prepare(
      `SELECT quote_number, subject, status, currency, grand_total, issue_date, expiry_date, customer_snapshot_json
       FROM quotations WHERE business_id = ? ORDER BY id DESC LIMIT 100`
    )
    .all(bizId) as Record<string, unknown>[];

  const documents = sqlite
    .prepare(`SELECT doc_number, doc_type, status, payment_status, grand_total, currency, issue_date FROM documents WHERE business_id = ? ORDER BY id DESC LIMIT 50`)
    .all(bizId) as Record<string, unknown>[];

  const summaryData = quotations.map((q) => {
    const cust = JSON.parse(String(q.customer_snapshot_json || '{}'));
    return {
      quoteNumber: q.quote_number,
      customer: cust.companyName || cust.name || 'Unnamed',
      subject: q.subject,
      status: q.status,
      currency: q.currency,
      grandTotal: q.grand_total,
      issueDate: q.issue_date,
      expiryDate: q.expiry_date,
    };
  });

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      store: false,
      system_instruction:
        'You are the Refrens Business & Quotation Insights Assistant. Answer questions strictly and accurately using ONLY the provided JSON quotation and invoice records for the authenticated user. Give concise, actionable financial summaries with exact quotation numbers, customer names, and amounts. Never invent numbers or records not present in the dataset.',
      input: `Today is ${new Date().toISOString().slice(0, 10)}.\n\nUser Quotations (${summaryData.length}):\n${JSON.stringify(summaryData)}\n\nConverted/Business Documents (${documents.length}):\n${JSON.stringify(documents)}\n\nUser Question: ${question}`,
    });

    res.json({ answer: interaction.output_text || 'No insight generated.' });
  } catch (err: unknown) {
    console.error('Gemini insights error:', err);
    const msg = err instanceof Error ? err.message : 'Failed to generate AI insights.';
    res.status(502).json({ error: `AI insights error: ${msg}` });
  }
});

// ---------- ADMIN ROUTES ----------

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const users = sqlite.prepare(`SELECT id, name, email, role, email_verified, plan, created_at FROM users ORDER BY id DESC`).all();
  const businesses = sqlite.prepare(`SELECT id, user_id, name, gstin, email, city, country, created_at FROM businesses ORDER BY id DESC`).all();
  const quotations = sqlite.prepare(`SELECT id, business_id, quote_number, status, currency, grand_total, issue_date, expiry_date FROM quotations ORDER BY id DESC LIMIT 100`).all();
  const documents = sqlite.prepare(`SELECT id, business_id, doc_type, doc_number, status, payment_status, currency, grand_total, issue_date FROM documents ORDER BY id DESC LIMIT 100`).all();
  const supportRequests = sqlite.prepare(`SELECT * FROM support_requests ORDER BY id DESC`).all();
  const subscribers = sqlite.prepare(`SELECT * FROM newsletter_subscribers ORDER BY id DESC`).all();
  const settingsRow = sqlite.prepare(`SELECT value_json FROM platform_settings WHERE key = 'config'`).get() as { value_json: string } | undefined;

  res.json({
    users,
    businesses,
    quotations,
    documents,
    supportRequests,
    subscribers,
    settings: settingsRow ? JSON.parse(settingsRow.value_json) : null,
  });
});

app.patch('/api/admin/users/:userId', requireAdmin, (req, res) => {
  const plan = String(req.body?.plan || 'free');
  const role = String(req.body?.role || 'owner');
  sqlite.prepare(`UPDATE users SET plan = ?, role = ? WHERE id = ?`).run(plan, role, Number(req.params.userId));
  res.json({ ok: true });
});

app.put('/api/admin/settings', requireAdmin, (req, res) => {
  const valueJson = JSON.stringify(req.body || {});
  sqlite
    .prepare(`INSERT INTO platform_settings (key, value_json) VALUES ('config', ?) ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json`)
    .run(valueJson);
  res.json({ ok: true });
});

app.patch('/api/admin/support/:id', requireAdmin, (req, res) => {
  const status = String(req.body?.status || 'resolved');
  sqlite.prepare(`UPDATE support_requests SET status = ? WHERE id = ?`).run(status, Number(req.params.id));
  res.json({ ok: true });
});

// ---------- VITE / STATIC SERVING ----------

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Refrens server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
