import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';

const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'refrens.sqlite');
export const sqlite = new DatabaseSync(dbPath);

sqlite.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'owner',
    email_verified INTEGER NOT NULL DEFAULT 0,
    verification_token TEXT,
    reset_token TEXT,
    reset_expires_at TEXT,
    plan TEXT NOT NULL DEFAULT 'free',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS businesses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    logo_url TEXT NOT NULL DEFAULT '',
    gstin TEXT NOT NULL DEFAULT '',
    pan TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    state TEXT NOT NULL DEFAULT '',
    country TEXT NOT NULL DEFAULT 'India',
    postal_code TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    website TEXT NOT NULL DEFAULT '',
    bank_name TEXT NOT NULL DEFAULT '',
    bank_account TEXT NOT NULL DEFAULT '',
    bank_ifsc TEXT NOT NULL DEFAULT '',
    bank_upi TEXT NOT NULL DEFAULT '',
    signature_text TEXT NOT NULL DEFAULT 'Authorized Signatory',
    default_currency TEXT NOT NULL DEFAULT 'INR',
    default_template TEXT NOT NULL DEFAULT 'modern',
    default_accent TEXT NOT NULL DEFAULT '#7138D8',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS team_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'editor',
    status TEXT NOT NULL DEFAULT 'invited',
    invited_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    company_name TEXT NOT NULL DEFAULT '',
    gstin TEXT NOT NULL DEFAULT '',
    billing_address TEXT NOT NULL DEFAULT '',
    shipping_address TEXT NOT NULL DEFAULT '',
    contact_person TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    gst_verified INTEGER NOT NULL DEFAULT 0,
    gst_verification_source TEXT NOT NULL DEFAULT '',
    gst_verified_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    company TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    stage TEXT NOT NULL DEFAULT 'new',
    value REAL NOT NULL DEFAULT 0,
    assigned_to TEXT NOT NULL DEFAULT '',
    follow_up_date TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    type TEXT NOT NULL DEFAULT 'service',
    sku TEXT NOT NULL DEFAULT '',
    hsn_sac TEXT NOT NULL DEFAULT '',
    unit TEXT NOT NULL DEFAULT 'Unit',
    rate REAL NOT NULL DEFAULT 0,
    tax_rate REAL NOT NULL DEFAULT 18,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS quotations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
    quote_number TEXT NOT NULL,
    share_token TEXT NOT NULL UNIQUE,
    issue_date TEXT NOT NULL,
    expiry_date TEXT NOT NULL,
    reference_number TEXT NOT NULL DEFAULT '',
    po_number TEXT NOT NULL DEFAULT '',
    subject TEXT NOT NULL DEFAULT '',
    currency TEXT NOT NULL DEFAULT 'INR',
    status TEXT NOT NULL DEFAULT 'draft',
    tax_mode TEXT NOT NULL DEFAULT 'exclusive',
    gst_type TEXT NOT NULL DEFAULT 'intra',
    discount_type TEXT NOT NULL DEFAULT 'percent',
    discount_value REAL NOT NULL DEFAULT 0,
    packaging_charge REAL NOT NULL DEFAULT 0,
    shipping_charge REAL NOT NULL DEFAULT 0,
    handling_charge REAL NOT NULL DEFAULT 0,
    round_off_enabled INTEGER NOT NULL DEFAULT 1,
    subtotal REAL NOT NULL DEFAULT 0,
    total_discount REAL NOT NULL DEFAULT 0,
    cgst_total REAL NOT NULL DEFAULT 0,
    sgst_total REAL NOT NULL DEFAULT 0,
    igst_total REAL NOT NULL DEFAULT 0,
    round_off_amount REAL NOT NULL DEFAULT 0,
    grand_total REAL NOT NULL DEFAULT 0,
    template_id TEXT NOT NULL DEFAULT 'modern',
    accent_color TEXT NOT NULL DEFAULT '#7138D8',
    font_family TEXT NOT NULL DEFAULT 'Plus Jakarta Sans',
    custom_fields_json TEXT NOT NULL DEFAULT '[]',
    column_config_json TEXT NOT NULL DEFAULT '{}',
    terms TEXT NOT NULL DEFAULT '',
    payment_instructions TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    custom_formula_note TEXT NOT NULL DEFAULT '',
    is_recurring INTEGER NOT NULL DEFAULT 0,
    recurring_interval TEXT NOT NULL DEFAULT 'none',
    scheduled_send_at TEXT NOT NULL DEFAULT '',
    customer_feedback TEXT NOT NULL DEFAULT '',
    revision_count INTEGER NOT NULL DEFAULT 1,
    business_snapshot_json TEXT NOT NULL DEFAULT '{}',
    customer_snapshot_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS quotation_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quotation_id INTEGER NOT NULL REFERENCES quotations(id) ON DELETE CASCADE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    item_name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    item_type TEXT NOT NULL DEFAULT 'service',
    sku TEXT NOT NULL DEFAULT '',
    hsn_sac TEXT NOT NULL DEFAULT '',
    qty REAL NOT NULL DEFAULT 1,
    unit TEXT NOT NULL DEFAULT 'Unit',
    rate REAL NOT NULL DEFAULT 0,
    discount_type TEXT NOT NULL DEFAULT 'percent',
    discount_value REAL NOT NULL DEFAULT 0,
    tax_rate REAL NOT NULL DEFAULT 18,
    tax_amount REAL NOT NULL DEFAULT 0,
    line_total REAL NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS quotation_revisions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quotation_id INTEGER NOT NULL REFERENCES quotations(id) ON DELETE CASCADE,
    version INTEGER NOT NULL,
    changed_by TEXT NOT NULL,
    summary TEXT NOT NULL,
    snapshot_json TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    source_quotation_id INTEGER REFERENCES quotations(id) ON DELETE SET NULL,
    customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
    doc_type TEXT NOT NULL,
    doc_number TEXT NOT NULL,
    issue_date TEXT NOT NULL,
    due_date TEXT NOT NULL DEFAULT '',
    currency TEXT NOT NULL DEFAULT 'INR',
    status TEXT NOT NULL DEFAULT 'issued',
    subtotal REAL NOT NULL DEFAULT 0,
    cgst_total REAL NOT NULL DEFAULT 0,
    sgst_total REAL NOT NULL DEFAULT 0,
    igst_total REAL NOT NULL DEFAULT 0,
    grand_total REAL NOT NULL DEFAULT 0,
    items_json TEXT NOT NULL DEFAULT '[]',
    business_snapshot_json TEXT NOT NULL DEFAULT '{}',
    customer_snapshot_json TEXT NOT NULL DEFAULT '{}',
    notes TEXT NOT NULL DEFAULT '',
    terms TEXT NOT NULL DEFAULT '',
    payment_status TEXT NOT NULL DEFAULT 'unpaid',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    action TEXT NOT NULL,
    details TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS support_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    company TEXT NOT NULL DEFAULT '',
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS platform_settings (
    key TEXT PRIMARY KEY,
    value_json TEXT NOT NULL
  );
`);

export function seedDatabaseIfEmpty() {
  const userCount = (sqlite.prepare('SELECT COUNT(*) as cnt FROM users').get() as { cnt: number }).cnt;
  if (userCount > 0) return;

  const demoHash = bcrypt.hashSync('DemoPass123!', 10);
  const adminHash = bcrypt.hashSync('AdminPass123!', 10);

  const demoUserRes = sqlite
    .prepare(
      `INSERT INTO users (name, email, password_hash, role, email_verified, plan) VALUES (?, ?, ?, 'owner', 1, 'premium')`
    )
    .run('Aarav Mehta', 'demo@refrens-workspace.in', demoHash);
  const demoUserId = Number(demoUserRes.lastInsertRowid);

  sqlite
    .prepare(
      `INSERT INTO users (name, email, password_hash, role, email_verified, plan) VALUES (?, ?, ?, 'admin', 1, 'premium')`
    )
    .run('Platform Administrator', 'admin@refrens-workspace.in', adminHash);

  const bizRes = sqlite
    .prepare(
      `INSERT INTO businesses (user_id, name, gstin, pan, address, city, state, country, postal_code, email, phone, website, bank_name, bank_account, bank_ifsc, bank_upi, signature_text, default_currency, default_template, default_accent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'INR', 'modern', '#7138D8')`
    )
    .run(
      demoUserId,
      'Apex Meridian Consulting Pvt. Ltd.',
      '29AABCU9603R1ZM',
      'AABCU9603R',
      '402 Brigade Gateway, Rajajinagar',
      'Bengaluru',
      'Karnataka',
      'India',
      '560055',
      'billing@apexmeridian.example',
      '+91 80 4120 8890',
      'https://apexmeridian.example',
      'HDFC Bank Ltd.',
      '50200048192014',
      'HDFC0001204',
      'apexmeridian@hdfcbank',
      'Aarav Mehta — Managing Partner'
    );
  const bizId = Number(bizRes.lastInsertRowid);

  // Sample customers
  const c1 = Number(
    sqlite
      .prepare(
        `INSERT INTO customers (business_id, name, company_name, gstin, billing_address, shipping_address, contact_person, email, phone, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        bizId,
        'Rohan Kulkarni',
        'Kulkarni Precision Mfg. Ltd.',
        '27AAACK4412M1Z8',
        'Plot 14, MIDC Industrial Area, Pune, Maharashtra 411019',
        'Plot 14, MIDC Industrial Area, Pune, Maharashtra 411019',
        'Rohan Kulkarni',
        'rohan@kulkarnimfg.example',
        '+91 98230 11204',
        'Prefers IGST invoices with 30-day credit terms.'
      ).lastInsertRowid
  );

  const c2 = Number(
    sqlite
      .prepare(
        `INSERT INTO customers (business_id, name, company_name, gstin, billing_address, shipping_address, contact_person, email, phone, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        bizId,
        'Ananya Deshmukh',
        'Studio Veda Interiors',
        '29AABCS8123K1Z1',
        '18 Indiranagar 100ft Road, Bengaluru, Karnataka 560038',
        '18 Indiranagar 100ft Road, Bengaluru, Karnataka 560038',
        'Ananya Deshmukh',
        'ananya@studioveda.example',
        '+91 99001 44510',
        'Quarterly retainer client for digital workspace tooling.'
      ).lastInsertRowid
  );

  const c3 = Number(
    sqlite
      .prepare(
        `INSERT INTO customers (business_id, name, company_name, gstin, billing_address, shipping_address, contact_person, email, phone, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        bizId,
        'Vikram Nair',
        'CloudScale Systems India',
        '33AAACC7812P1Z4',
        'TIDEL Park, Taramani, Chennai, Tamil Nadu 600113',
        'TIDEL Park, Taramani, Chennai, Tamil Nadu 600113',
        'Vikram Nair',
        'vikram@cloudscale.example',
        '+91 94440 22318',
        'Enterprise IT services buyer.'
      ).lastInsertRowid
  );

  // Sample products & services
  const insertProd = sqlite.prepare(
    `INSERT INTO products (business_id, name, description, type, sku, hsn_sac, unit, rate, tax_rate) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  insertProd.run(bizId, 'ERP Implementation & Onboarding', 'End-to-end financial & quotation workflow rollout', 'service', 'SRV-ERP-01', '998314', 'Project', 85000, 18);
  insertProd.run(bizId, 'Annual SaaS Advisory Retainer', 'Monthly operational governance and GST reporting audit', 'service', 'SRV-RET-02', '998311', 'Month', 28000, 18);
  insertProd.run(bizId, 'Barcode Inventory Scanner Kit', 'Industrial handheld wireless scanner with charging dock', 'product', 'PRD-SCN-04', '847160', 'Units', 12500, 18);
  insertProd.run(bizId, 'Custom Document Template Suite', 'Branded GST invoice, quotation, and PO layouts', 'service', 'SRV-DOC-05', '998319', 'Set', 18000, 18);

  // Sample leads
  const insertLead = sqlite.prepare(
    `INSERT INTO leads (business_id, name, company, email, phone, stage, value, assigned_to, follow_up_date, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  insertLead.run(bizId, 'Siddharth Verma', 'Verma Buildtech', 'siddharth@vermabuild.example', '+91 98110 77320', 'proposal', 145000, 'Aarav Mehta', new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10), 'Requested BOQ quotation for Phase 2.');
  insertLead.run(bizId, 'Meera Krishnan', 'GreenLeaf Exports', 'meera@greenleaf.example', '+91 97400 55190', 'qualified', 92000, 'Neha Kapoor', new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10), 'Evaluating multi-currency USD quotations.');

  // Sample quotations
  const bizSnap = JSON.stringify({
    name: 'Apex Meridian Consulting Pvt. Ltd.',
    logoUrl: '',
    gstin: '29AABCU9603R1ZM',
    pan: 'AABCU9603R',
    address: '402 Brigade Gateway, Rajajinagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    postalCode: '560055',
    email: 'billing@apexmeridian.example',
    phone: '+91 80 4120 8890',
    website: 'https://apexmeridian.example',
    bankName: 'HDFC Bank Ltd.',
    bankAccount: '50200048192014',
    bankIfsc: 'HDFC0001204',
    bankUpi: 'apexmeridian@hdfcbank',
    signatureText: 'Aarav Mehta — Managing Partner',
  });

  const colCfg = JSON.stringify({
    showDescription: true,
    showSku: false,
    showHsn: true,
    showDiscount: true,
    showTax: true,
    labels: { item: 'Item & Description', hsn: 'HSN/SAC', qty: 'Qty', rate: 'Rate', discount: 'Discount', tax: 'GST', total: 'Amount' },
  });

  const quotes = [
    {
      cid: c2,
      num: 'QT-2026-001',
      issue: '2026-11-18',
      expiry: '2026-12-28',
      subject: 'Digital Studio Documentation & Retainer Suite',
      status: 'accepted',
      gstType: 'intra',
      subtotal: 103000,
      cgst: 9270,
      sgst: 9270,
      igst: 0,
      grand: 121540,
      custSnap: JSON.stringify({
        name: 'Ananya Deshmukh',
        companyName: 'Studio Veda Interiors',
        gstin: '29AABCS8123K1Z1',
        billingAddress: '18 Indiranagar 100ft Road, Bengaluru, Karnataka 560038',
        shippingAddress: '18 Indiranagar 100ft Road, Bengaluru, Karnataka 560038',
        contactPerson: 'Ananya Deshmukh',
        email: 'ananya@studioveda.example',
        phone: '+91 99001 44510',
      }),
      items: [
        { name: 'ERP Implementation & Onboarding', desc: 'End-to-end financial & quotation workflow rollout', hsn: '998314', qty: 1, unit: 'Project', rate: 85000, taxRate: 18, taxAmt: 15300, total: 100300 },
        { name: 'Custom Document Template Suite', desc: 'Branded GST invoice, quotation, and PO layouts', hsn: '998319', qty: 1, unit: 'Set', rate: 18000, taxRate: 18, taxAmt: 3240, total: 21240 },
      ],
    },
    {
      cid: c1,
      num: 'QT-2026-002',
      issue: '2026-12-02',
      expiry: '2026-12-22',
      subject: 'Warehouse Scanner Hardware & Setup',
      status: 'sent',
      gstType: 'inter',
      subtotal: 78000,
      cgst: 0,
      sgst: 0,
      igst: 14040,
      grand: 92040,
      custSnap: JSON.stringify({
        name: 'Rohan Kulkarni',
        companyName: 'Kulkarni Precision Mfg. Ltd.',
        gstin: '27AAACK4412M1Z8',
        billingAddress: 'Plot 14, MIDC Industrial Area, Pune, Maharashtra 411019',
        shippingAddress: 'Plot 14, MIDC Industrial Area, Pune, Maharashtra 411019',
        contactPerson: 'Rohan Kulkarni',
        email: 'rohan@kulkarnimfg.example',
        phone: '+91 98230 11204',
      }),
      items: [
        { name: 'Barcode Inventory Scanner Kit', desc: 'Industrial handheld wireless scanner with charging dock', hsn: '847160', qty: 4, unit: 'Units', rate: 12500, taxRate: 18, taxAmt: 9000, total: 59000 },
        { name: 'Annual SaaS Advisory Retainer', desc: 'Monthly operational governance and GST reporting audit', hsn: '998311', qty: 1, unit: 'Month', rate: 28000, taxRate: 18, taxAmt: 5040, total: 33040 },
      ],
    },
    {
      cid: c3,
      num: 'QT-2026-003',
      issue: '2026-12-10',
      expiry: '2026-12-20',
      subject: 'Q1 Cloud Operations & Billing Integration',
      status: 'viewed',
      gstType: 'inter',
      subtotal: 113000,
      cgst: 0,
      sgst: 0,
      igst: 20340,
      grand: 133340,
      custSnap: JSON.stringify({
        name: 'Vikram Nair',
        companyName: 'CloudScale Systems India',
        gstin: '33AAACC7812P1Z4',
        billingAddress: 'TIDEL Park, Taramani, Chennai, Tamil Nadu 600113',
        shippingAddress: 'TIDEL Park, Taramani, Chennai, Tamil Nadu 600113',
        contactPerson: 'Vikram Nair',
        email: 'vikram@cloudscale.example',
        phone: '+91 94440 22318',
      }),
      items: [
        { name: 'ERP Implementation & Onboarding', desc: 'Multi-entity billing & tax workflow setup', hsn: '998314', qty: 1, unit: 'Project', rate: 85000, taxRate: 18, taxAmt: 15300, total: 100300 },
        { name: 'Annual SaaS Advisory Retainer', desc: 'Monthly governance retainer', hsn: '998311', qty: 1, unit: 'Month', rate: 28000, taxRate: 18, taxAmt: 5040, total: 33040 },
      ],
    },
    {
      cid: c2,
      num: 'QT-2026-004',
      issue: '2026-12-14',
      expiry: '2026-12-30',
      subject: 'Additional Branch Template Pack',
      status: 'draft',
      gstType: 'intra',
      subtotal: 18000,
      cgst: 1620,
      sgst: 1620,
      igst: 0,
      grand: 21240,
      custSnap: JSON.stringify({
        name: 'Ananya Deshmukh',
        companyName: 'Studio Veda Interiors',
        gstin: '29AABCS8123K1Z1',
        billingAddress: '18 Indiranagar 100ft Road, Bengaluru, Karnataka 560038',
        shippingAddress: '18 Indiranagar 100ft Road, Bengaluru, Karnataka 560038',
        contactPerson: 'Ananya Deshmukh',
        email: 'ananya@studioveda.example',
        phone: '+91 99001 44510',
      }),
      items: [
        { name: 'Custom Document Template Suite', desc: 'Branch quotation & delivery challan layouts', hsn: '998319', qty: 1, unit: 'Set', rate: 18000, taxRate: 18, taxAmt: 3240, total: 21240 },
      ],
    },
  ];

  const insertQuote = sqlite.prepare(`
    INSERT INTO quotations (
      business_id, customer_id, quote_number, share_token, issue_date, expiry_date,
      subject, currency, status, tax_mode, gst_type, subtotal, cgst_total, sgst_total, igst_total, grand_total,
      column_config_json, terms, payment_instructions, notes, business_snapshot_json, customer_snapshot_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'INR', ?, 'exclusive', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertQItem = sqlite.prepare(`
    INSERT INTO quotation_items (quotation_id, sort_order, item_name, description, item_type, hsn_sac, qty, unit, rate, tax_rate, tax_amount, line_total)
    VALUES (?, ?, ?, ?, 'service', ?, ?, ?, ?, ?, ?, ?)
  `);

  let firstQuoteId = 0;
  for (const q of quotes) {
    const shareToken = crypto.randomBytes(10).toString('hex');
    const qRes = insertQuote.run(
      bizId,
      q.cid,
      q.num,
      shareToken,
      q.issue,
      q.expiry,
      q.subject,
      q.status,
      q.gstType,
      q.subtotal,
      q.cgst,
      q.sgst,
      q.igst,
      q.grand,
      colCfg,
      '1. Valid for 14 days.\n2. 50% advance upon acceptance.',
      'NEFT / IMPS / UPI accepted.',
      'Thank you for your business.',
      bizSnap,
      q.custSnap
    );
    const qId = Number(qRes.lastInsertRowid);
    if (!firstQuoteId) firstQuoteId = qId;
    q.items.forEach((it, idx) => {
      insertQItem.run(qId, idx, it.name, it.desc, it.hsn, it.qty, it.unit, it.rate, it.taxRate, it.taxAmt, it.total);
    });
  }

  // Seed one GST Invoice converted from QT-2026-001
  sqlite
    .prepare(
      `INSERT INTO documents (business_id, source_quotation_id, customer_id, doc_type, doc_number, issue_date, due_date, currency, status, subtotal, cgst_total, sgst_total, igst_total, grand_total, items_json, business_snapshot_json, customer_snapshot_json, notes, terms, payment_status)
       VALUES (?, ?, ?, 'gst_invoice', 'INV-2026-001', '2026-11-22', '2026-12-07', 'INR', 'paid', 103000, 9270, 9270, 0, 121540, ?, ?, ?, 'Converted from QT-2026-001', 'Payment due within 15 days.', 'paid')`
    )
    .run(
      bizId,
      firstQuoteId,
      c2,
      JSON.stringify([
        { id: '1', itemName: 'ERP Implementation & Onboarding', description: 'End-to-end financial & quotation workflow rollout', itemType: 'service', sku: 'SRV-ERP-01', hsnSac: '998314', qty: 1, unit: 'Project', rate: 85000, discountType: 'percent', discountValue: 0, taxRate: 18, taxAmount: 15300, lineTotal: 100300 },
        { id: '2', itemName: 'Custom Document Template Suite', description: 'Branded GST invoice, quotation, and PO layouts', itemType: 'service', sku: 'SRV-DOC-05', hsnSac: '998319', qty: 1, unit: 'Set', rate: 18000, discountType: 'percent', discountValue: 0, taxRate: 18, taxAmt: 3240, taxAmount: 3240, lineTotal: 21240 },
      ]),
      bizSnap,
      quotes[0].custSnap
    );

  // Team member sample
  sqlite
    .prepare(`INSERT INTO team_members (business_id, email, name, role, status) VALUES (?, ?, ?, 'editor', 'active')`)
    .run(bizId, 'neha@apexmeridian.example', 'Neha Kapoor');

  // Platform default settings
  sqlite
    .prepare(`INSERT INTO platform_settings (key, value_json) VALUES (?, ?)`)
    .run(
      'config',
      JSON.stringify({
        freePlanQuoteLimit: 15,
        freePlanTeamLimit: 1,
        freePlanBusinessLimit: 1,
        premiumPlanQuoteLimit: 10000,
        premiumPlanTeamLimit: 25,
        enableAiInsights: true,
        enableRecurringQuotes: true,
      })
    );
}
