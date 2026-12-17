import React, { useMemo, useState } from 'react';
import { Download, Plus } from 'lucide-react';
import type {
  BusinessDocument,
  BusinessProfile,
  Customer,
  DocumentType,
} from '../../types/refrens';
import { formatMoney } from '../../utils/calculations';
import { generateBusinessDocumentPdf } from '../../utils/pdfGenerator';

interface DocumentsViewProps {
  business: BusinessProfile;
  documents: BusinessDocument[];
  customers: Customer[];
  initialDocType?: DocumentType | null;
  onConsumedInitialDocType?: () => void;
  onRefresh: () => void;
}

const DOC_TYPES: { id: DocumentType; label: string }[] = [
  { id: 'gst_invoice', label: 'GST Invoice' },
  { id: 'non_gst_invoice', label: 'Non-GST Invoice' },
  { id: 'proforma_invoice', label: 'Proforma Invoice' },
  { id: 'sales_order', label: 'Sales Order' },
  { id: 'purchase_order', label: 'Purchase Order' },
  { id: 'estimate', label: 'Estimate' },
  { id: 'delivery_challan', label: 'Delivery Challan' },
  { id: 'credit_note', label: 'Credit Note' },
  { id: 'debit_note', label: 'Debit Note' },
  { id: 'payment_receipt', label: 'Payment Receipt' },
];

export const DocumentsView: React.FC<DocumentsViewProps> = ({
  business,
  documents,
  customers,
  initialDocType,
  onConsumedInitialDocType,
  onRefresh,
}) => {
  const [filterType, setFilterType] = useState<string>('all');
  const [showCreate, setShowCreate] = useState(false);
  const [docType, setDocType] = useState<DocumentType>('gst_invoice');
  const [customerId, setCustomerId] = useState<number | ''>('');
  const [itemName, setItemName] = useState('');
  const [rate, setRate] = useState(15000);
  const [qty, setQty] = useState(1);
  const [taxRate, setTaxRate] = useState(18);
  const [notes, setNotes] = useState('');

  React.useEffect(() => {
    if (initialDocType) {
      setDocType(initialDocType);
      setFilterType(initialDocType);
      setShowCreate(true);
      onConsumedInitialDocType?.();
    }
  }, [initialDocType, onConsumedInitialDocType]);

  const filtered = useMemo(() => {
    return documents.filter((d) => filterType === 'all' || d.docType === filterType);
  }, [documents, filterType]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find((c) => c.id === Number(customerId));
    const subtotal = qty * rate;
    const isNonTax = docType === 'non_gst_invoice' || docType === 'payment_receipt' || docType === 'delivery_challan';
    const taxAmt = isNonTax ? 0 : (subtotal * taxRate) / 100;
    const grandTotal = subtotal + taxAmt;

    await fetch(`/api/businesses/${business.id}/documents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        docType,
        customerId: cust?.id || null,
        issueDate: new Date().toISOString().slice(0, 10),
        dueDate: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
        currency: business.defaultCurrency || 'INR',
        subtotal,
        cgstTotal: taxAmt / 2,
        sgstTotal: taxAmt / 2,
        igstTotal: 0,
        grandTotal,
        items: [
          {
            id: '1',
            itemName: itemName || 'Business Service',
            description: '',
            itemType: 'service',
            sku: '',
            hsnSac: '998314',
            qty,
            unit: 'Unit',
            rate,
            discountType: 'percent',
            discountValue: 0,
            taxRate: isNonTax ? 0 : taxRate,
            taxAmount: taxAmt,
            lineTotal: grandTotal,
          },
        ],
        businessSnapshot: {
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
        },
        customerSnapshot: cust
          ? {
              name: cust.name,
              companyName: cust.companyName,
              gstin: cust.gstin,
              billingAddress: cust.billingAddress,
              shippingAddress: cust.shippingAddress,
              contactPerson: cust.contactPerson,
              email: cust.email,
              phone: cust.phone,
            }
          : { name: 'Counter Customer', companyName: '', gstin: '', billingAddress: '', shippingAddress: '', contactPerson: '', email: '', phone: '' },
        notes,
        terms: 'Standard business terms apply.',
        paymentStatus: docType === 'payment_receipt' ? 'paid' : 'unpaid',
      }),
    });

    setShowCreate(false);
    setItemName('');
    onRefresh();
  };

  const togglePayment = async (docId: number, paymentStatus: string) => {
    await fetch(`/api/businesses/${business.id}/documents/${docId}/payment`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentStatus }),
    });
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#111827]">
            Invoices & Business Documents
          </h1>
          <p className="text-sm text-[#64748B]">
            Manage GST invoices, proforma bills, purchase orders, delivery challans, credit/debit notes, and receipts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#7138D8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5E2AB8]"
        >
          <Plus className="h-4 w-4" /> Create Document
        </button>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setFilterType('all')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
            filterType === 'all'
              ? 'bg-[#7138D8] text-white'
              : 'border border-[#E5E7EB] bg-white text-[#64748B]'
          }`}
        >
          All ({documents.length})
        </button>
        {DOC_TYPES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilterType(t.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              filterType === t.id
                ? 'bg-[#7138D8] text-white'
                : 'border border-[#E5E7EB] bg-white text-[#64748B]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-[#64748B]">
            <tr>
              <th className="px-4 py-3 font-semibold">Document #</th>
              <th className="px-4 py-3 font-semibold">Type</th>
              <th className="px-4 py-3 font-semibold">Customer</th>
              <th className="px-4 py-3 font-semibold">Issue Date</th>
              <th className="px-4 py-3 text-right font-semibold">Total</th>
              <th className="px-4 py-3 font-semibold">Payment</th>
              <th className="px-4 py-3 text-right font-semibold">PDF</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {filtered.map((doc) => (
              <tr key={doc.id} className="hover:bg-[#F8FAFC]">
                <td className="px-4 py-3 font-mono font-semibold text-[#7138D8]">
                  {doc.docNumber}
                  {doc.sourceQuotationId && (
                    <span className="ml-2 text-[10px] text-[#64748B]">(From Quote #{doc.sourceQuotationId})</span>
                  )}
                </td>
                <td className="px-4 py-3 capitalize text-[#111827]">
                  {DOC_TYPES.find((t) => t.id === doc.docType)?.label || doc.docType}
                </td>
                <td className="px-4 py-3 font-medium text-[#111827]">
                  {doc.customerSnapshot.companyName || doc.customerSnapshot.name || 'Client'}
                </td>
                <td className="px-4 py-3 tabular-nums text-[#64748B]">{doc.issueDate}</td>
                <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums">
                  {formatMoney(doc.grandTotal, doc.currency)}
                </td>
                <td className="px-4 py-3">
                  <select
                    value={doc.paymentStatus}
                    onChange={(e) => togglePayment(doc.id, e.target.value)}
                    className={`rounded px-2 py-1 text-[11px] font-semibold capitalize ${
                      doc.paymentStatus === 'paid'
                        ? 'bg-emerald-50 text-emerald-700'
                        : doc.paymentStatus === 'partial'
                        ? 'bg-amber-50 text-amber-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    <option value="unpaid">Unpaid</option>
                    <option value="partial">Partial</option>
                    <option value="paid">Paid</option>
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => generateBusinessDocumentPdf(doc)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-xs font-semibold text-[#111827] hover:bg-slate-100"
                  >
                    <Download className="h-3.5 w-3.5" /> PDF
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-[#64748B]">
                  No documents in this category yet. Convert an accepted quotation or click Create Document.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form onSubmit={handleCreate} className="w-full max-w-md rounded-2xl bg-white p-6 space-y-3 shadow-xl">
            <h3 className="font-display text-lg font-bold text-[#111827]">Create Business Document</h3>
            <div>
              <label className="block text-xs font-medium text-[#64748B]">Document Type</label>
              <select value={docType} onChange={(e) => setDocType(e.target.value as DocumentType)} className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs">
                {DOC_TYPES.map((t) => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#64748B]">Customer / Party</label>
              <select value={customerId} onChange={(e) => setCustomerId(Number(e.target.value) || '')} className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs">
                <option value="">Counter / General Party</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.companyName || c.name}</option>
                ))}
              </select>
            </div>
            <input required placeholder="Line Item Description" value={itemName} onChange={(e) => setItemName(e.target.value)} className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] text-[#64748B]">Qty</label>
                <input type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="w-full rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-xs" />
              </div>
              <div>
                <label className="text-[10px] text-[#64748B]">Rate</label>
                <input type="number" min={0} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-xs" />
              </div>
              <div>
                <label className="text-[10px] text-[#64748B]">GST %</label>
                <input type="number" min={0} value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value))} className="w-full rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-xs" />
              </div>
            </div>
            <textarea rows={2} placeholder="Notes / Remarks" value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowCreate(false)} className="rounded-lg border border-[#E5E7EB] px-4 py-2 text-xs font-semibold">Cancel</button>
              <button type="submit" className="rounded-lg bg-[#7138D8] px-4 py-2 text-xs font-semibold text-white">Generate Document</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
