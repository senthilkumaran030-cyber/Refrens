import React, { useEffect, useMemo, useState } from 'react';
import {
  Copy,
  Download,
  ExternalLink,
  History,
  Layers,
  Mail,
  MessageSquare,
  Plus,
  Printer,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  BusinessProfile,
  CurrencyCode,
  Customer,
  ProductItem,
  Quotation,
  QuotationLineItem,
  TemplateId,
} from '../../types/refrens';
import {
  calculateQuotationTotals,
  createEmptyQuotation,
  formatMoney,
} from '../../utils/calculations';
import { generateQuotationPdf } from '../../utils/pdfGenerator';
import { QuotationPreview } from './QuotationPreview';

interface QuotationGeneratorProps {
  initialQuotation?: Quotation | null;
  business: BusinessProfile | null;
  customers: Customer[];
  products: ProductItem[];
  isAuthenticated: boolean;
  onSaveQuotation: (q: Quotation) => Promise<Quotation | null>;
  onBulkCreateQuotations: (base: Quotation, customerIds: number[]) => Promise<number>;
  onRequestAuth: () => void;
  onBackToDashboard?: () => void;
}

const CURRENCIES: CurrencyCode[] = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD', 'AUD'];
const ACCENTS = ['#7138D8', '#2563EB', '#0F172A', '#059669', '#D97706', '#DC2626'];

export const QuotationGenerator: React.FC<QuotationGeneratorProps> = ({
  initialQuotation,
  business,
  customers,
  products,
  isAuthenticated,
  onSaveQuotation,
  onBulkCreateQuotations,
  onRequestAuth,
  onBackToDashboard,
}) => {
  const hydrateForm = (source?: Quotation | null): Quotation => {
    const base = createEmptyQuotation();
    if (business) {
      base.businessSnapshot = {
        name: business.name,
        logoUrl: business.logoUrl,
        gstin: business.gstin,
        pan: business.pan,
        address: business.address,
        city: business.city,
        state: business.state,
        country: business.country,
        postalCode: business.postalCode,
        email: business.email,
        phone: business.phone,
        website: business.website,
        bankName: business.bankName,
        bankAccount: business.bankAccount,
        bankIfsc: business.bankIfsc,
        bankUpi: business.bankUpi,
        signatureText: business.signatureText,
      };
      base.currency = business.defaultCurrency || 'INR';
      base.templateId = business.defaultTemplate || 'modern';
      base.accentColor = business.defaultAccent || '#7138D8';
    }
    if (!source) return base;
    return {
      ...base,
      ...source,
      businessSnapshot: { ...base.businessSnapshot, ...(source.businessSnapshot || {}) },
      customerSnapshot: { ...base.customerSnapshot, ...(source.customerSnapshot || {}) },
      columnConfig: {
        ...base.columnConfig,
        ...(source.columnConfig || {}),
        labels: { ...base.columnConfig.labels, ...(source.columnConfig?.labels || {}) },
      },
      customFields: Array.isArray(source.customFields) ? source.customFields : base.customFields,
      items: Array.isArray(source.items) && source.items.length > 0 ? source.items : base.items,
    };
  };

  const [form, setForm] = useState<Quotation>(() => hydrateForm(initialQuotation));

  const [editorTab, setEditorTab] = useState<'details' | 'design' | 'advanced'>('details');
  const [mobilePane, setMobilePane] = useState<'edit' | 'preview'>('edit');
  const [saving, setSaving] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [gstVerifyInfo, setGstVerifyInfo] = useState<string>('');
  const [revisions, setRevisions] = useState<{ id: number; version: number; changed_by: string; summary: string; created_at: string }[]>([]);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkCustomerIds, setBulkCustomerIds] = useState<number[]>([]);

  useEffect(() => {
    setForm(hydrateForm(initialQuotation));
    if (!initialQuotation) {
      setRevisions([]);
    }
    setFeedbackBanner(null);
  }, [initialQuotation, business]);

  // Fetch next sequential number if creating new authenticated quote
  useEffect(() => {
    if (isAuthenticated && business && !form.id) {
      fetch(`/api/businesses/${business.id}/quotations/next-number`)
        .then((r) => r.json())
        .then((d) => {
          if (d.nextNumber) {
            setForm((prev) => ({ ...prev, quoteNumber: d.nextNumber }));
          }
        })
        .catch(() => {});
    }
  }, [isAuthenticated, business?.id, form.id]);

  // Fetch revisions when editing an existing saved quotation
  useEffect(() => {
    if (isAuthenticated && business && form.id) {
      fetch(`/api/businesses/${business.id}/quotations/${form.id}/revisions`)
        .then((r) => r.json())
        .then((d) => {
          if (Array.isArray(d.revisions)) setRevisions(d.revisions);
        })
        .catch(() => {});
    }
  }, [isAuthenticated, business?.id, form.id, form.revisionCount]);

  // Real-time decimal-safe calculations
  const calculated = useMemo(() => {
    return calculateQuotationTotals({
      items: Array.isArray(form.items) ? form.items : [],
      taxMode: form.taxMode,
      gstType: form.gstType,
      discountType: form.discountType,
      discountValue: form.discountValue,
      packagingCharge: form.packagingCharge,
      shippingCharge: form.shippingCharge,
      handlingCharge: form.handlingCharge,
      roundOffEnabled: form.roundOffEnabled,
    });
  }, [
    form.items,
    form.taxMode,
    form.gstType,
    form.discountType,
    form.discountValue,
    form.packagingCharge,
    form.shippingCharge,
    form.handlingCharge,
    form.roundOffEnabled,
  ]);

  const liveQuotation: Quotation = useMemo(
    () => ({
      ...form,
      items: calculated.items,
      subtotal: calculated.subtotal,
      totalDiscount: calculated.totalDiscount,
      cgstTotal: calculated.cgstTotal,
      sgstTotal: calculated.sgstTotal,
      igstTotal: calculated.igstTotal,
      roundOffAmount: calculated.roundOffAmount,
      grandTotal: calculated.grandTotal,
    }),
    [form, calculated]
  );

  const handleSelectCustomer = (custIdStr: string) => {
    const id = Number(custIdStr);
    if (!id) {
      setForm((prev) => ({ ...prev, customerId: null }));
      return;
    }
    const cust = customers.find((c) => c.id === id);
    if (!cust) return;
    setForm((prev) => ({
      ...prev,
      customerId: cust.id,
      customerSnapshot: {
        name: cust.name,
        companyName: cust.companyName,
        gstin: cust.gstin,
        billingAddress: cust.billingAddress,
        shippingAddress: cust.shippingAddress,
        contactPerson: cust.contactPerson,
        email: cust.email,
        phone: cust.phone,
      },
    }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 800 * 1024) {
      setFeedbackBanner({ type: 'err', text: 'Logo image must be under 800 KB.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setForm((prev) => ({
        ...prev,
        businessSnapshot: { ...prev.businessSnapshot, logoUrl: dataUrl },
      }));
    };
    reader.readAsDataURL(file);
  };

  const updateItem = (idx: number, patch: Partial<QuotationLineItem>) => {
    setForm((prev) => {
      const next = [...prev.items];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, items: next };
    });
  };

  const addItem = () => {
    setForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: `item-${Date.now()}`,
          itemName: '',
          description: '',
          itemType: 'service',
          sku: '',
          hsnSac: '',
          qty: 1,
          unit: 'Unit',
          rate: 0,
          discountType: 'percent',
          discountValue: 0,
          taxRate: 18,
          taxAmount: 0,
          lineTotal: 0,
        },
      ],
    }));
  };

  const duplicateItem = (idx: number) => {
    setForm((prev) => {
      const copy = { ...prev.items[idx], id: `item-${Date.now()}` };
      const next = [...prev.items];
      next.splice(idx + 1, 0, copy);
      return { ...prev, items: next };
    });
  };

  const removeItem = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.length > 1 ? prev.items.filter((_, i) => i !== idx) : prev.items,
    }));
  };

  const insertCatalogProduct = (prodIdStr: string) => {
    const prod = products.find((p) => p.id === Number(prodIdStr));
    if (!prod) return;
    setForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: `item-${Date.now()}`,
          itemName: prod.name,
          description: prod.description,
          itemType: prod.type,
          sku: prod.sku,
          hsnSac: prod.hsnSac,
          qty: 1,
          unit: prod.unit,
          rate: prod.rate,
          discountType: 'percent',
          discountValue: 0,
          taxRate: prod.taxRate,
          taxAmount: 0,
          lineTotal: 0,
        },
      ],
    }));
  };

  const handleSave = async () => {
    if (!isAuthenticated) {
      onRequestAuth();
      return;
    }
    setSaving(true);
    setFeedbackBanner(null);
    try {
      const saved = await onSaveQuotation(liveQuotation);
      if (saved) {
        setForm(saved);
        setFeedbackBanner({ type: 'ok', text: `Quotation ${saved.quoteNumber} saved successfully.` });
      }
    } catch (err: unknown) {
      setFeedbackBanner({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to save quotation',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleVerifyCustomerGstin = async () => {
    const gstin = form.customerSnapshot.gstin.trim();
    if (!gstin) {
      setGstVerifyInfo('Enter a GSTIN first.');
      return;
    }
    if (!isAuthenticated) {
      setGstVerifyInfo('Sign in to run GSTIN validation.');
      return;
    }
    try {
      const res = await fetch('/api/integrations/verify-gstin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gstin }),
      });
      const data = await res.json();
      setGstVerifyInfo(`${data.message} (${data.source})`);
    } catch {
      setGstVerifyInfo('Unable to reach GST validation service.');
    }
  };

  const shareUrl = form.shareToken
    ? `${window.location.origin}/?quote=${form.shareToken}`
    : '';

  const handleWhatsAppShare = () => {
    const text = `Hello ${form.customerSnapshot.name || ''},\nPlease find quotation *${liveQuotation.quoteNumber}* for *${formatMoney(liveQuotation.grandTotal, liveQuotation.currency)}* (${liveQuotation.subject}).${shareUrl ? `\nView & Approve Online: ${shareUrl}` : ''}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleEmailShare = () => {
    const subject = `Quotation ${liveQuotation.quoteNumber} — ${liveQuotation.subject}`;
    const body = `Hello ${form.customerSnapshot.name || 'Customer'},\n\nPlease find our quotation ${liveQuotation.quoteNumber} totaling ${formatMoney(liveQuotation.grandTotal, liveQuotation.currency)}.\nValid until: ${liveQuotation.expiryDate}\n${shareUrl ? `\nView Online: ${shareUrl}\n` : ''}\nRegards,\n${liveQuotation.businessSnapshot.name}`;
    window.location.href = `mailto:${encodeURIComponent(form.customerSnapshot.email || '')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleBulkSubmit = async () => {
    if (bulkCustomerIds.length === 0) return;
    const count = await onBulkCreateQuotations(liveQuotation, bulkCustomerIds);
    setShowBulkModal(false);
    setBulkCustomerIds([]);
    setFeedbackBanner({ type: 'ok', text: `Generated ${count} quotations for selected customers.` });
  };

  return (
    <div className="space-y-4">
      {/* Top Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          {onBackToDashboard && (
            <button
              type="button"
              onClick={onBackToDashboard}
              className="rounded-lg border border-[#E5E7EB] px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#F8FAFC]"
            >
              ← Back
            </button>
          )}
          <div>
            <h1 className="font-display text-lg font-bold text-[#111827]">
              Quotation Generator <span className="font-mono text-sm font-medium text-[#7138D8]">· {liveQuotation.quoteNumber}</span>
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Mobile Pane Switcher */}
          <div className="flex xl:hidden rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-0.5">
            <button
              type="button"
              onClick={() => setMobilePane('edit')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                mobilePane === 'edit' ? 'bg-white text-[#111827] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              Editor
            </button>
            <button
              type="button"
              onClick={() => setMobilePane('preview')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                mobilePane === 'preview' ? 'bg-white text-[#111827] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              Live Preview
            </button>
          </div>

          <button
            type="button"
            onClick={() => generateQuotationPdf(liveQuotation)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold text-[#111827] hover:bg-[#F8FAFC]"
          >
            <Download className="h-3.5 w-3.5" /> PDF
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold text-[#111827] hover:bg-[#F8FAFC]"
          >
            <Printer className="h-3.5 w-3.5" /> Print
          </button>
          <button
            type="button"
            onClick={handleWhatsAppShare}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
          >
            <MessageSquare className="h-3.5 w-3.5" /> WhatsApp
          </button>
          <button
            type="button"
            onClick={handleEmailShare}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold text-[#2563EB] hover:bg-blue-50"
          >
            <Mail className="h-3.5 w-3.5" /> Email
          </button>
          {shareUrl && (
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(shareUrl);
                setFeedbackBanner({ type: 'ok', text: 'Online shareable quotation link copied to clipboard.' });
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold text-[#111827] hover:bg-[#F8FAFC]"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Copy Link
            </button>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#7138D8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5E2AB8] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : isAuthenticated ? 'Save Quotation' : 'Sign In to Save'}
          </button>
        </div>
      </div>

      {feedbackBanner && (
        <div
          className={`no-print rounded-lg border px-4 py-2.5 text-xs font-medium ${
            feedbackBanner.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {feedbackBanner.text}
        </div>
      )}

      {/* Split Screen: Left Form / Right Live Preview */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* LEFT EDITOR */}
        <div className={`no-print xl:col-span-6 space-y-5 ${mobilePane === 'preview' ? 'hidden xl:block' : ''}`}>
          {/* Editor Sub-tabs */}
          <div className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-white p-1.5">
            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'details', label: 'Details & Items' },
                  { id: 'design', label: 'Template & Columns' },
                  { id: 'advanced', label: 'Recurring & Revisions' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setEditorTab(t.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    editorTab === t.id
                      ? 'bg-[#7138D8] text-white'
                      : 'text-[#64748B] hover:text-[#111827]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            {isAuthenticated && customers.length > 0 && (
              <button
                type="button"
                onClick={() => setShowBulkModal(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-[#F8FAFC]"
              >
                <Layers className="h-3.5 w-3.5" /> Bulk Create
              </button>
            )}
          </div>

          {editorTab === 'details' && (
            <div className="space-y-5">
              {/* Quotation Metadata */}
              <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4">
                <h2 className="font-display text-sm font-bold text-[#111827] uppercase">
                  Quotation Details
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-medium text-[#64748B]">Quotation #</label>
                    <input
                      type="text"
                      value={form.quoteNumber}
                      onChange={(e) => setForm({ ...form, quoteNumber: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs focus:border-[#7138D8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#64748B]">Issue Date</label>
                    <input
                      type="date"
                      value={form.issueDate}
                      onChange={(e) => setForm({ ...form, issueDate: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs focus:border-[#7138D8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#64748B]">Expiry Date</label>
                    <input
                      type="date"
                      value={form.expiryDate}
                      onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs focus:border-[#7138D8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#64748B]">Currency</label>
                    <select
                      value={form.currency}
                      onChange={(e) => setForm({ ...form, currency: e.target.value as CurrencyCode })}
                      className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs focus:border-[#7138D8] focus:outline-none"
                    >
                      {CURRENCIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#64748B]">Status</label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value as Quotation['status'] })}
                      className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs focus:border-[#7138D8] focus:outline-none"
                    >
                      <option value="draft">Draft</option>
                      <option value="sent">Sent</option>
                      <option value="viewed">Viewed</option>
                      <option value="accepted">Accepted</option>
                      <option value="rejected">Rejected</option>
                      <option value="expired">Expired</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#64748B]">Reference / PO #</label>
                    <input
                      type="text"
                      value={form.referenceNumber}
                      onChange={(e) => setForm({ ...form, referenceNumber: e.target.value })}
                      placeholder="Optional Ref #"
                      className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs focus:border-[#7138D8] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#64748B]">Subject / Proposal Title</label>
                  <input
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs focus:border-[#7138D8] focus:outline-none"
                  />
                </div>
              </div>

              {/* Business & Customer Information */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Business Info */}
                <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xs font-bold uppercase text-[#111827]">
                      From (Your Business)
                    </h3>
                    <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#7138D8] hover:underline">
                      <Upload className="h-3 w-3" /> Logo
                      <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                    </label>
                  </div>
                  <input
                    type="text"
                    placeholder="Business Name"
                    value={form.businessSnapshot.name}
                    onChange={(e) =>
                      setForm({ ...form, businessSnapshot: { ...form.businessSnapshot, name: e.target.value } })
                    }
                    className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="GSTIN"
                      value={form.businessSnapshot.gstin}
                      onChange={(e) =>
                        setForm({ ...form, businessSnapshot: { ...form.businessSnapshot, gstin: e.target.value } })
                      }
                      className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs"
                    />
                    <input
                      type="text"
                      placeholder="PAN"
                      value={form.businessSnapshot.pan}
                      onChange={(e) =>
                        setForm({ ...form, businessSnapshot: { ...form.businessSnapshot, pan: e.target.value } })
                      }
                      className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Address, City, State"
                    value={form.businessSnapshot.address}
                    onChange={(e) =>
                      setForm({ ...form, businessSnapshot: { ...form.businessSnapshot, address: e.target.value } })
                    }
                    className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="email"
                      placeholder="Business Email"
                      value={form.businessSnapshot.email}
                      onChange={(e) =>
                        setForm({ ...form, businessSnapshot: { ...form.businessSnapshot, email: e.target.value } })
                      }
                      className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Phone"
                      value={form.businessSnapshot.phone}
                      onChange={(e) =>
                        setForm({ ...form, businessSnapshot: { ...form.businessSnapshot, phone: e.target.value } })
                      }
                      className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                {/* Customer Info */}
                <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-xs font-bold uppercase text-[#111827]">
                      Bill To (Customer)
                    </h3>
                    {customers.length > 0 && (
                      <select
                        value={form.customerId || ''}
                        onChange={(e) => handleSelectCustomer(e.target.value)}
                        className="max-w-[150px] rounded border border-[#E5E7EB] px-2 py-1 text-[11px]"
                      >
                        <option value="">Select saved client...</option>
                        {customers.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.companyName || c.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Contact Name"
                      value={form.customerSnapshot.name}
                      onChange={(e) =>
                        setForm({ ...form, customerSnapshot: { ...form.customerSnapshot, name: e.target.value } })
                      }
                      className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Company Name"
                      value={form.customerSnapshot.companyName}
                      onChange={(e) =>
                        setForm({ ...form, customerSnapshot: { ...form.customerSnapshot, companyName: e.target.value } })
                      }
                      className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Customer GSTIN"
                      value={form.customerSnapshot.gstin}
                      onChange={(e) =>
                        setForm({ ...form, customerSnapshot: { ...form.customerSnapshot, gstin: e.target.value } })
                      }
                      className="flex-1 rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyCustomerGstin}
                      title="Validate GSTIN format"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] px-2.5 py-2 text-[11px] font-semibold text-[#7138D8] hover:bg-[#F8FAFC]"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" /> Check
                    </button>
                  </div>
                  {gstVerifyInfo && <p className="text-[11px] text-[#64748B]">{gstVerifyInfo}</p>}
                  <input
                    type="text"
                    placeholder="Billing Address"
                    value={form.customerSnapshot.billingAddress}
                    onChange={(e) =>
                      setForm({ ...form, customerSnapshot: { ...form.customerSnapshot, billingAddress: e.target.value } })
                    }
                    className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="email"
                      placeholder="Client Email"
                      value={form.customerSnapshot.email}
                      onChange={(e) =>
                        setForm({ ...form, customerSnapshot: { ...form.customerSnapshot, email: e.target.value } })
                      }
                      className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Client Phone"
                      value={form.customerSnapshot.phone}
                      onChange={(e) =>
                        setForm({ ...form, customerSnapshot: { ...form.customerSnapshot, phone: e.target.value } })
                      }
                      className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Line Items */}
              <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-sm font-bold uppercase text-[#111827]">
                    Products & Services
                  </h2>
                  <div className="flex items-center gap-2">
                    {products.length > 0 && (
                      <select
                        value=""
                        onChange={(e) => insertCatalogProduct(e.target.value)}
                        className="rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-xs"
                      >
                        <option value="">+ Add from Catalog</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({formatMoney(p.rate, form.currency)})
                          </option>
                        ))}
                      </select>
                    )}
                    <button
                      type="button"
                      onClick={addItem}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#7138D8] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#5E2AB8]"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Item
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {form.items.map((item, idx) => (
                    <div key={item.id} className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-[#7138D8]">
                          Item #{idx + 1}
                        </span>
                        <div className="flex items-center gap-2">
                          <select
                            value={item.itemType}
                            onChange={(e) =>
                              updateItem(idx, { itemType: e.target.value as 'product' | 'service' })
                            }
                            className="rounded border border-[#E5E7EB] bg-white px-2 py-1 text-[11px]"
                          >
                            <option value="service">Service</option>
                            <option value="product">Product</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => duplicateItem(idx)}
                            title="Duplicate item"
                            className="rounded p-1 text-[#64748B] hover:bg-white hover:text-[#111827]"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(idx)}
                            title="Remove item"
                            className="rounded p-1 text-[#64748B] hover:bg-white hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                        <input
                          type="text"
                          placeholder="Item or service name"
                          value={item.itemName}
                          onChange={(e) => updateItem(idx, { itemName: e.target.value })}
                          className="sm:col-span-6 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium"
                        />
                        <input
                          type="text"
                          placeholder="SKU"
                          value={item.sku}
                          onChange={(e) => updateItem(idx, { sku: e.target.value })}
                          className="sm:col-span-3 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 font-mono text-xs"
                        />
                        <input
                          type="text"
                          placeholder="HSN/SAC"
                          value={item.hsnSac}
                          onChange={(e) => updateItem(idx, { hsnSac: e.target.value })}
                          className="sm:col-span-3 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 font-mono text-xs"
                        />
                      </div>

                      <input
                        type="text"
                        placeholder="Line description (optional)"
                        value={item.description}
                        onChange={(e) => updateItem(idx, { description: e.target.value })}
                        className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs"
                      />

                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-6">
                        <div>
                          <label className="text-[10px] text-[#64748B]">Qty</label>
                          <input
                            type="number"
                            min={0}
                            step="any"
                            value={item.qty}
                            onChange={(e) => updateItem(idx, { qty: Number(e.target.value) })}
                            className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 font-mono text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-[#64748B]">Unit</label>
                          <input
                            type="text"
                            value={item.unit}
                            onChange={(e) => updateItem(idx, { unit: e.target.value })}
                            className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-[#64748B]">Rate</label>
                          <input
                            type="number"
                            min={0}
                            step="any"
                            value={item.rate}
                            onChange={(e) => updateItem(idx, { rate: Number(e.target.value) })}
                            className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 font-mono text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-[#64748B]">Disc ({item.discountType === 'percent' ? '%' : form.currency})</label>
                          <div className="flex">
                            <input
                              type="number"
                              min={0}
                              step="any"
                              value={item.discountValue}
                              onChange={(e) => updateItem(idx, { discountValue: Number(e.target.value) })}
                              className="w-full rounded-l-lg border border-[#E5E7EB] bg-white px-2 py-1.5 font-mono text-xs"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateItem(idx, {
                                  discountType: item.discountType === 'percent' ? 'fixed' : 'percent',
                                })
                              }
                              className="rounded-r-lg border border-l-0 border-[#E5E7EB] bg-white px-1.5 text-[10px] font-bold text-[#7138D8]"
                            >
                              {item.discountType === 'percent' ? '%' : '₹'}
                            </button>
                          </div>
                        </div>
                        <div>
                          <label className="text-[10px] text-[#64748B]">GST %</label>
                          <select
                            value={item.taxRate}
                            onChange={(e) => updateItem(idx, { taxRate: Number(e.target.value) })}
                            className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2 py-1.5 font-mono text-xs"
                          >
                            {[0, 5, 12, 18, 28].map((r) => (
                              <option key={r} value={r}>{r}%</option>
                            ))}
                          </select>
                        </div>
                        <div className="flex flex-col justify-end text-right">
                          <span className="text-[10px] text-[#64748B]">Line Total</span>
                          <span className="font-mono text-xs font-bold text-[#111827] tabular-nums py-1.5">
                            {formatMoney(calculated.items[idx]?.lineTotal || 0, form.currency)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tax Configuration, Discounts, Additional Charges */}
              <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4">
                <h2 className="font-display text-sm font-bold uppercase text-[#111827]">
                  Tax, Discounts & Additional Charges
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-medium text-[#64748B]">GST Treatment</label>
                    <select
                      value={form.gstType}
                      onChange={(e) => setForm({ ...form, gstType: e.target.value as Quotation['gstType'] })}
                      className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs"
                    >
                      <option value="intra">Intra-State (CGST + SGST)</option>
                      <option value="inter">Inter-State (IGST)</option>
                      <option value="none">Non-GST / Export (0%)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#64748B]">Pricing Basis</label>
                    <select
                      value={form.taxMode}
                      onChange={(e) => setForm({ ...form, taxMode: e.target.value as Quotation['taxMode'] })}
                      className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs"
                    >
                      <option value="exclusive">GST Exclusive (Added on Top)</option>
                      <option value="inclusive">GST Inclusive (In Unit Rate)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#64748B]">Overall Discount</label>
                    <div className="mt-1 flex">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={form.discountValue}
                        onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })}
                        className="w-full rounded-l-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            discountType: form.discountType === 'percent' ? 'fixed' : 'percent',
                          })
                        }
                        className="rounded-r-lg border border-l-0 border-[#E5E7EB] bg-[#F8FAFC] px-3 text-xs font-bold text-[#7138D8]"
                      >
                        {form.discountType === 'percent' ? '%' : form.currency}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-medium text-[#64748B]">Packaging Charges</label>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={form.packagingCharge}
                      onChange={(e) => setForm({ ...form, packagingCharge: Number(e.target.value) })}
                      className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#64748B]">Shipping Charges</label>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={form.shippingCharge}
                      onChange={(e) => setForm({ ...form, shippingCharge: Number(e.target.value) })}
                      className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#64748B]">Handling Charges</label>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={form.handlingCharge}
                      onChange={(e) => setForm({ ...form, handlingCharge: Number(e.target.value) })}
                      className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs"
                    />
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#111827]">
                  <input
                    type="checkbox"
                    checked={form.roundOffEnabled}
                    onChange={(e) => setForm({ ...form, roundOffEnabled: e.target.checked })}
                    className="rounded border-[#E5E7EB] text-[#7138D8]"
                  />
                  Enable automatic round-off to nearest whole currency unit
                </label>
              </div>

              {/* Terms, Bank & Signature */}
              <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3">
                <h2 className="font-display text-sm font-bold uppercase text-[#111827]">
                  Terms, Payment & Signature
                </h2>
                <div>
                  <label className="block text-xs font-medium text-[#64748B]">Terms & Conditions</label>
                  <textarea
                    rows={3}
                    value={form.terms}
                    onChange={(e) => setForm({ ...form, terms: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#64748B]">Payment Instructions</label>
                    <input
                      type="text"
                      value={form.paymentInstructions}
                      onChange={(e) => setForm({ ...form, paymentInstructions: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#64748B]">Authorized Signature Name</label>
                    <input
                      type="text"
                      value={form.businessSnapshot.signatureText}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          businessSnapshot: { ...form.businessSnapshot, signatureText: e.target.value },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {editorTab === 'design' && (
            <div className="space-y-5 rounded-xl border border-[#E5E7EB] bg-white p-5">
              <div>
                <h3 className="font-display text-sm font-bold uppercase text-[#111827]">
                  Template Layout
                </h3>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {(
                    [
                      { id: 'modern', label: 'Modern Purple' },
                      { id: 'classic', label: 'Classic Boxed' },
                      { id: 'minimal', label: 'Minimal Ledger' },
                      { id: 'corporate', label: 'Bold Corporate' },
                    ] as const
                  ).map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setForm({ ...form, templateId: tpl.id as TemplateId })}
                      className={`rounded-lg border px-3 py-3 text-xs font-semibold transition-colors ${
                        form.templateId === tpl.id
                          ? 'border-[#7138D8] bg-[#7138D8]/10 text-[#7138D8]'
                          : 'border-[#E5E7EB] text-[#111827] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-display text-sm font-bold uppercase text-[#111827]">
                  Accent Color & Typography
                </h3>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {ACCENTS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setForm({ ...form, accentColor: c })}
                      className={`h-8 w-8 rounded-full border-2 transition-transform ${
                        form.accentColor === c ? 'scale-110 border-[#111827]' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c }}
                      aria-label={`Select color ${c}`}
                    />
                  ))}
                  <select
                    value={form.fontFamily}
                    onChange={(e) =>
                      setForm({ ...form, fontFamily: e.target.value as Quotation['fontFamily'] })
                    }
                    className="ml-auto rounded-lg border border-[#E5E7EB] px-3 py-1.5 text-xs"
                  >
                    <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                    <option value="DM Sans">DM Sans</option>
                    <option value="Georgia">Classic Serif</option>
                  </select>
                </div>
              </div>

              {/* Column Toggles & Renaming */}
              <div className="border-t border-[#E5E7EB] pt-4 space-y-3">
                <h3 className="font-display text-sm font-bold uppercase text-[#111827]">
                  Show / Hide & Rename Table Columns
                </h3>
                <div className="flex flex-wrap gap-4 text-xs">
                  {(
                    [
                      ['showDescription', 'Show Description'],
                      ['showSku', 'Show SKU'],
                      ['showHsn', 'Show HSN/SAC'],
                      ['showDiscount', 'Show Discount'],
                      ['showTax', 'Show GST Column'],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key} className="inline-flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={form.columnConfig[key]}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            columnConfig: { ...form.columnConfig, [key]: e.target.checked },
                          })
                        }
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 pt-2">
                  {(['item', 'hsn', 'qty', 'rate', 'tax', 'total'] as const).map((colKey) => (
                    <div key={colKey}>
                      <label className="text-[10px] uppercase text-[#64748B]">{colKey} Label</label>
                      <input
                        type="text"
                        value={form.columnConfig.labels[colKey]}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            columnConfig: {
                              ...form.columnConfig,
                              labels: { ...form.columnConfig.labels, [colKey]: e.target.value },
                            },
                          })
                        }
                        className="mt-0.5 w-full rounded border border-[#E5E7EB] px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Custom Metadata Fields */}
              <div className="border-t border-[#E5E7EB] pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold uppercase text-[#111827]">
                    Custom Fields & Formula Note
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        customFields: [
                          ...form.customFields,
                          { id: `cf-${Date.now()}`, label: 'Project Code', value: '' },
                        ],
                      })
                    }
                    className="text-xs font-semibold text-[#7138D8] hover:underline"
                  >
                    + Add Custom Field
                  </button>
                </div>
                {form.customFields.map((cf, idx) => (
                  <div key={cf.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={cf.label}
                      onChange={(e) => {
                        const next = [...form.customFields];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setForm({ ...form, customFields: next });
                      }}
                      placeholder="Label"
                      className="w-1/3 rounded border border-[#E5E7EB] px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={cf.value}
                      onChange={(e) => {
                        const next = [...form.customFields];
                        next[idx] = { ...next[idx], value: e.target.value };
                        setForm({ ...form, customFields: next });
                      }}
                      placeholder="Value"
                      className="flex-1 rounded border border-[#E5E7EB] px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          customFields: form.customFields.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1 text-[#64748B] hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-medium text-[#64748B]">
                    Custom Formula / Calculation Explanation Note
                  </label>
                  <input
                    type="text"
                    value={form.customFormulaNote}
                    onChange={(e) => setForm({ ...form, customFormulaNote: e.target.value })}
                    placeholder="e.g. Volume discount calculated on net taxable amount prior to IGST."
                    className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {editorTab === 'advanced' && (
            <div className="space-y-5">
              <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4">
                <h3 className="font-display text-sm font-bold uppercase text-[#111827]">
                  Recurring & Scheduled Delivery
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#111827]">
                      <input
                        type="checkbox"
                        checked={form.isRecurring}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            isRecurring: e.target.checked,
                            recurringInterval: e.target.checked ? 'monthly' : 'none',
                          })
                        }
                      />
                      Recurring Quotation Schedule
                    </label>
                    {form.isRecurring && (
                      <select
                        value={form.recurringInterval}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            recurringInterval: e.target.value as Quotation['recurringInterval'],
                          })
                        }
                        className="mt-2 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs"
                      >
                        <option value="monthly">Monthly</option>
                        <option value="quarterly">Quarterly</option>
                        <option value="yearly">Yearly</option>
                      </select>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#64748B]">
                      Scheduled Follow-up / Send Date
                    </label>
                    <input
                      type="date"
                      value={form.scheduledSendAt}
                      onChange={(e) => setForm({ ...form, scheduledSendAt: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <History className="h-4 w-4 text-[#7138D8]" />
                  <h3 className="font-display text-sm font-bold uppercase text-[#111827]">
                    Revision History
                  </h3>
                </div>
                {revisions.length === 0 ? (
                  <p className="text-xs text-[#64748B]">
                    Save this quotation to begin tracking versioned revisions.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#E5E7EB] text-xs">
                    {revisions.map((rev) => (
                      <li key={rev.id} className="flex items-center justify-between py-2">
                        <div>
                          <span className="font-mono font-semibold text-[#7138D8]">v{rev.version}</span>{' '}
                          <span className="text-[#111827]">{rev.summary}</span>
                        </div>
                        <span className="text-[#64748B]">
                          {rev.changed_by} · {rev.created_at.slice(0, 10)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT LIVE PREVIEW */}
        <div className={`xl:col-span-6 ${mobilePane === 'edit' ? 'hidden xl:block' : ''}`}>
          <div className="sticky top-20">
            <QuotationPreview quotation={liveQuotation} />
          </div>
        </div>
      </div>

      {/* BULK QUOTATION MODAL */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#111827]">
              Bulk Generate Quotations
            </h3>
            <p className="text-xs text-[#64748B]">
              Select multiple customers to clone this quotation template with sequential quote numbers.
            </p>
            <div className="max-h-60 overflow-y-auto divide-y divide-[#E5E7EB] rounded-lg border border-[#E5E7EB]">
              {customers.map((c) => {
                const checked = bulkCustomerIds.includes(c.id);
                return (
                  <label key={c.id} className="flex items-center gap-3 px-3 py-2.5 text-xs cursor-pointer hover:bg-[#F8FAFC]">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setBulkCustomerIds((prev) =>
                          checked ? prev.filter((id) => id !== c.id) : [...prev, c.id]
                        )
                      }
                    />
                    <div>
                      <p className="font-semibold text-[#111827]">{c.companyName || c.name}</p>
                      <p className="text-[#64748B]">{c.email}</p>
                    </div>
                  </label>
                );
              })}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowBulkModal(false)}
                className="rounded-lg border border-[#E5E7EB] px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBulkSubmit}
                disabled={bulkCustomerIds.length === 0}
                className="rounded-lg bg-[#7138D8] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                Create {bulkCustomerIds.length} Quotations
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
