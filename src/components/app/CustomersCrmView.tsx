import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Download,
  Edit3,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  BusinessDocument,
  Customer,
  Lead,
  ProductItem,
  Quotation,
} from '../../types/refrens';
import { formatMoney } from '../../utils/calculations';

interface CustomersCrmViewProps {
  businessId: number;
  customers: Customer[];
  leads: Lead[];
  products: ProductItem[];
  quotations: Quotation[];
  documents: BusinessDocument[];
  onRefresh: () => void;
  onCreateQuoteForCustomer: (cust: Customer) => void;
  onCreateQuoteFromLead: (lead: Lead) => void;
}

export const CustomersCrmView: React.FC<CustomersCrmViewProps> = ({
  businessId,
  customers,
  leads,
  products,
  quotations,
  documents,
  onRefresh,
  onCreateQuoteForCustomer,
  onCreateQuoteFromLead,
}) => {
  const [tab, setTab] = useState<'customers' | 'leads' | 'products'>('customers');
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  // Customer form modal
  const [custModal, setCustModal] = useState<Partial<Customer> | null>(null);
  const [leadModal, setLeadModal] = useState<Partial<Lead> | null>(null);
  const [prodModal, setProdModal] = useState<Partial<ProductItem> | null>(null);

  const filteredCustomers = useMemo(() => {
    const t = search.toLowerCase();
    return customers.filter(
      (c) =>
        !t ||
        c.name.toLowerCase().includes(t) ||
        c.companyName.toLowerCase().includes(t) ||
        c.email.toLowerCase().includes(t) ||
        c.gstin.toLowerCase().includes(t)
    );
  }, [customers, search]);

  const saveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!custModal?.name) return;
    const isEdit = Boolean(custModal.id);
    const url = isEdit
      ? `/api/businesses/${businessId}/customers/${custModal.id}`
      : `/api/businesses/${businessId}/customers`;
    await fetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(custModal),
    });
    setCustModal(null);
    onRefresh();
  };

  const deleteCustomer = async (id: number) => {
    await fetch(`/api/businesses/${businessId}/customers/${id}`, { method: 'DELETE' });
    if (selectedCustomer?.id === id) setSelectedCustomer(null);
    onRefresh();
  };

  const handleBulkCsvImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const text = String(reader.result || '');
      const lines = text.split(/\r?\n/).filter(Boolean);
      if (lines.length < 2) return;
      const rows = lines.slice(1).map((line) => {
        const cols = line.split(',').map((s) => s.replace(/^"|"$/g, '').trim());
        return {
          name: cols[0] || '',
          companyName: cols[1] || '',
          email: cols[2] || '',
          phone: cols[3] || '',
          gstin: cols[4] || '',
          billingAddress: cols[5] || '',
        };
      });
      await fetch(`/api/businesses/${businessId}/customers/bulk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customers: rows }),
      });
      onRefresh();
    };
    reader.readAsText(file);
  };

  const exportCustomersCsv = () => {
    const header = ['Name', 'Company', 'Email', 'Phone', 'GSTIN', 'Billing Address'];
    const rows = filteredCustomers.map((c) => [
      c.name,
      c.companyName,
      c.email,
      c.phone,
      c.gstin,
      c.billingAddress,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v || '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'refrens-customers.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const saveLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadModal?.name) return;
    const isEdit = Boolean(leadModal.id);
    const url = isEdit
      ? `/api/businesses/${businessId}/leads/${leadModal.id}`
      : `/api/businesses/${businessId}/leads`;
    await fetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(leadModal),
    });
    setLeadModal(null);
    onRefresh();
  };

  const updateLeadStage = async (lead: Lead, stage: Lead['stage']) => {
    await fetch(`/api/businesses/${businessId}/leads/${lead.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...lead, stage }),
    });
    onRefresh();
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodModal?.name) return;
    const isEdit = Boolean(prodModal.id);
    const url = isEdit
      ? `/api/businesses/${businessId}/products/${prodModal.id}`
      : `/api/businesses/${businessId}/products`;
    await fetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(prodModal),
    });
    setProdModal(null);
    onRefresh();
  };

  const deleteProduct = async (id: number) => {
    await fetch(`/api/businesses/${businessId}/products/${id}`, { method: 'DELETE' });
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#111827]">
            Customers, Leads CRM & Catalog
          </h1>
          <p className="text-sm text-[#64748B]">
            Manage client records, track sales pipeline leads, and maintain reusable products & services.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-[#E5E7EB] bg-white p-1">
          {(
            [
              ['customers', `Customers (${customers.length})`],
              ['leads', `Leads CRM (${leads.length})`],
              ['products', `Products & Services (${products.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                tab === id ? 'bg-[#7138D8] text-white' : 'text-[#64748B] hover:text-[#111827]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* CUSTOMERS TAB */}
      {tab === 'customers' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className={`${selectedCustomer ? 'lg:col-span-7' : 'lg:col-span-12'} rounded-xl border border-[#E5E7EB] bg-white overflow-hidden`}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] p-4">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search customers or GSTIN..."
                  className="w-full rounded-lg border border-[#E5E7EB] pl-9 pr-3 py-2 text-xs"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs font-semibold text-[#111827] hover:bg-[#F8FAFC]">
                  <Upload className="h-3.5 w-3.5" /> Import CSV
                  <input type="file" accept=".csv" onChange={handleBulkCsvImport} className="hidden" />
                </label>
                <button
                  type="button"
                  onClick={exportCustomersCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs font-semibold text-[#111827] hover:bg-[#F8FAFC]"
                >
                  <Download className="h-3.5 w-3.5" /> Export
                </button>
                <button
                  type="button"
                  onClick={() => setCustModal({ name: '', companyName: '', gstin: '', email: '', phone: '', billingAddress: '', shippingAddress: '', notes: '' })}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#7138D8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#5E2AB8]"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Customer
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-[#64748B]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Customer / Company</th>
                    <th className="px-4 py-3 font-semibold">GSTIN</th>
                    <th className="px-4 py-3 font-semibold">Contact</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {filteredCustomers.map((c) => (
                    <tr
                      key={c.id}
                      onClick={() => setSelectedCustomer(c)}
                      className={`cursor-pointer hover:bg-[#F8FAFC] ${
                        selectedCustomer?.id === c.id ? 'bg-purple-50/40' : ''
                      }`}
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#111827]">{c.companyName || c.name}</p>
                        <p className="text-[11px] text-[#64748B]">{c.name}</p>
                      </td>
                      <td className="px-4 py-3 font-mono text-[#64748B]">{c.gstin || '-'}</td>
                      <td className="px-4 py-3 text-[#64748B]">
                        <p>{c.email}</p>
                        <p>{c.phone}</p>
                      </td>
                      <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onCreateQuoteForCustomer(c)}
                            className="rounded px-2 py-1 text-[11px] font-semibold text-[#7138D8] hover:bg-purple-50"
                          >
                            + Quote
                          </button>
                          <button
                            type="button"
                            onClick={() => setCustModal(c)}
                            className="rounded p-1.5 text-[#64748B] hover:bg-slate-100"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCustomer(c.id)}
                            className="rounded p-1.5 text-[#64748B] hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredCustomers.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-[#64748B]">
                        No customers found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {selectedCustomer && (
            <div className="lg:col-span-5 rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#111827]">
                    {selectedCustomer.companyName || selectedCustomer.name}
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    {selectedCustomer.email} · {selectedCustomer.phone}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCustomer(null)}
                  className="text-xs text-[#64748B] hover:text-[#111827]"
                >
                  Close
                </button>
              </div>
              <div className="rounded-lg bg-[#F8FAFC] p-3 text-xs space-y-1">
                <p><span className="font-semibold">GSTIN:</span> {selectedCustomer.gstin || 'N/A'}</p>
                <p><span className="font-semibold">Billing:</span> {selectedCustomer.billingAddress || 'N/A'}</p>
                <p><span className="font-semibold">Notes:</span> {selectedCustomer.notes || 'None'}</p>
              </div>
              <div>
                <h4 className="font-display text-xs font-bold uppercase text-[#111827]">
                  Customer Quotations
                </h4>
                <div className="mt-2 divide-y divide-[#E5E7EB] text-xs">
                  {quotations
                    .filter((q) => q.customerId === selectedCustomer.id)
                    .map((q) => (
                      <div key={q.id} className="flex justify-between py-2">
                        <span className="font-mono text-[#7138D8]">{q.quoteNumber}</span>
                        <span className="font-mono tabular-nums">{formatMoney(q.grandTotal, q.currency)}</span>
                      </div>
                    ))}
                </div>
              </div>
              <div>
                <h4 className="font-display text-xs font-bold uppercase text-[#111827]">
                  Customer Invoices & Docs
                </h4>
                <div className="mt-2 divide-y divide-[#E5E7EB] text-xs">
                  {documents
                    .filter((d) => d.customerId === selectedCustomer.id)
                    .map((d) => (
                      <div key={d.id} className="flex justify-between py-2">
                        <span className="font-mono text-[#2563EB]">{d.docNumber}</span>
                        <span className="font-mono tabular-nums">{formatMoney(d.grandTotal, d.currency)}</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* LEADS CRM TAB */}
      {tab === 'leads' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setLeadModal({
                  name: '',
                  company: '',
                  email: '',
                  phone: '',
                  stage: 'new',
                  value: 0,
                  assignedTo: '',
                  followUpDate: new Date().toISOString().slice(0, 10),
                  notes: '',
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#7138D8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5E2AB8]"
            >
              <Plus className="h-3.5 w-3.5" /> Add Lead
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {leads.map((l) => (
              <div key={l.id} className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#111827]">{l.company || l.name}</h3>
                    <p className="text-xs text-[#64748B]">{l.name} · {l.email}</p>
                  </div>
                  <select
                    value={l.stage}
                    onChange={(e) => updateLeadStage(l, e.target.value as Lead['stage'])}
                    className="rounded border border-[#E5E7EB] bg-[#F8FAFC] px-2 py-1 text-[11px] font-semibold capitalize"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="qualified">Qualified</option>
                    <option value="proposal">Proposal</option>
                    <option value="won">Won</option>
                    <option value="lost">Lost</option>
                  </select>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#64748B]">Est. Value: <strong className="font-mono text-[#111827]">₹{Number(l.value).toLocaleString('en-IN')}</strong></span>
                  <span className="text-[#64748B]">Follow-up: {l.followUpDate || 'Unset'}</span>
                </div>
                {l.notes && <p className="text-xs text-[#64748B]">{l.notes}</p>}
                <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-3">
                  <button
                    type="button"
                    onClick={() => setLeadModal(l)}
                    className="text-xs font-semibold text-[#64748B] hover:text-[#111827]"
                  >
                    Edit Lead
                  </button>
                  <button
                    type="button"
                    onClick={() => onCreateQuoteFromLead(l)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#7138D8] hover:underline"
                  >
                    Convert to Quotation <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PRODUCTS & SERVICES TAB */}
      {tab === 'products' && (
        <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] p-4">
            <h2 className="font-display text-sm font-bold text-[#111827]">
              Saved Products & Services Catalog
            </h2>
            <button
              type="button"
              onClick={() =>
                setProdModal({ name: '', description: '', type: 'service', sku: '', hsnSac: '', unit: 'Unit', rate: 0, taxRate: 18 })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#7138D8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#5E2AB8]"
            >
              <Plus className="h-3.5 w-3.5" /> Add Item
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-[#64748B]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Item Name</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">SKU / HSN-SAC</th>
                  <th className="px-4 py-3 text-right font-semibold">Rate</th>
                  <th className="px-4 py-3 text-right font-semibold">GST %</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#111827]">{p.name}</p>
                      <p className="text-[11px] text-[#64748B]">{p.description}</p>
                    </td>
                    <td className="px-4 py-3 capitalize text-[#64748B]">{p.type}</td>
                    <td className="px-4 py-3 font-mono text-[#64748B]">
                      {p.sku || '-'} / {p.hsnSac || '-'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold">
                      ₹{Number(p.rate).toLocaleString('en-IN')} / {p.unit}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{p.taxRate}%</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setProdModal(p)}
                        className="rounded p-1.5 text-[#64748B] hover:bg-slate-100"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id)}
                        className="rounded p-1.5 text-[#64748B] hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CUSTOMER MODAL */}
      {custModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form onSubmit={saveCustomer} className="w-full max-w-lg rounded-2xl bg-white p-6 space-y-3 shadow-xl">
            <h3 className="font-display text-lg font-bold">{custModal.id ? 'Edit Customer' : 'Add Customer'}</h3>
            <div className="grid grid-cols-2 gap-3">
              <input required placeholder="Contact Name" value={custModal.name || ''} onChange={(e) => setCustModal({ ...custModal, name: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
              <input placeholder="Company Name" value={custModal.companyName || ''} onChange={(e) => setCustModal({ ...custModal, companyName: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
              <input placeholder="Email" value={custModal.email || ''} onChange={(e) => setCustModal({ ...custModal, email: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
              <input placeholder="Phone" value={custModal.phone || ''} onChange={(e) => setCustModal({ ...custModal, phone: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
            </div>
            <input placeholder="GSTIN" value={custModal.gstin || ''} onChange={(e) => setCustModal({ ...custModal, gstin: e.target.value })} className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs" />
            <input placeholder="Billing Address" value={custModal.billingAddress || ''} onChange={(e) => setCustModal({ ...custModal, billingAddress: e.target.value })} className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
            <textarea rows={2} placeholder="Customer Notes" value={custModal.notes || ''} onChange={(e) => setCustModal({ ...custModal, notes: e.target.value })} className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setCustModal(null)} className="rounded-lg border border-[#E5E7EB] px-4 py-2 text-xs font-semibold">Cancel</button>
              <button type="submit" className="rounded-lg bg-[#7138D8] px-4 py-2 text-xs font-semibold text-white">Save Customer</button>
            </div>
          </form>
        </div>
      )}

      {/* LEAD MODAL */}
      {leadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form onSubmit={saveLead} className="w-full max-w-lg rounded-2xl bg-white p-6 space-y-3 shadow-xl">
            <h3 className="font-display text-lg font-bold">{leadModal.id ? 'Edit Lead' : 'Add New Lead'}</h3>
            <div className="grid grid-cols-2 gap-3">
              <input required placeholder="Lead Name" value={leadModal.name || ''} onChange={(e) => setLeadModal({ ...leadModal, name: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
              <input placeholder="Company" value={leadModal.company || ''} onChange={(e) => setLeadModal({ ...leadModal, company: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
              <input placeholder="Email" value={leadModal.email || ''} onChange={(e) => setLeadModal({ ...leadModal, email: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
              <input placeholder="Phone" value={leadModal.phone || ''} onChange={(e) => setLeadModal({ ...leadModal, phone: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
              <input type="number" placeholder="Deal Value" value={leadModal.value ?? 0} onChange={(e) => setLeadModal({ ...leadModal, value: Number(e.target.value) })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
              <input type="date" value={leadModal.followUpDate || ''} onChange={(e) => setLeadModal({ ...leadModal, followUpDate: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
            </div>
            <input placeholder="Assigned Sales Rep" value={leadModal.assignedTo || ''} onChange={(e) => setLeadModal({ ...leadModal, assignedTo: e.target.value })} className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
            <textarea rows={2} placeholder="Communication Notes" value={leadModal.notes || ''} onChange={(e) => setLeadModal({ ...leadModal, notes: e.target.value })} className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setLeadModal(null)} className="rounded-lg border border-[#E5E7EB] px-4 py-2 text-xs font-semibold">Cancel</button>
              <button type="submit" className="rounded-lg bg-[#7138D8] px-4 py-2 text-xs font-semibold text-white">Save Lead</button>
            </div>
          </form>
        </div>
      )}

      {/* PRODUCT MODAL */}
      {prodModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form onSubmit={saveProduct} className="w-full max-w-lg rounded-2xl bg-white p-6 space-y-3 shadow-xl">
            <h3 className="font-display text-lg font-bold">{prodModal.id ? 'Edit Catalog Item' : 'Add Product or Service'}</h3>
            <div className="grid grid-cols-2 gap-3">
              <input required placeholder="Item Name" value={prodModal.name || ''} onChange={(e) => setProdModal({ ...prodModal, name: e.target.value })} className="col-span-2 rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
              <select value={prodModal.type || 'service'} onChange={(e) => setProdModal({ ...prodModal, type: e.target.value as 'product' | 'service' })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs">
                <option value="service">Service</option>
                <option value="product">Product</option>
              </select>
              <input placeholder="Unit (e.g. Project, Nos, Hrs)" value={prodModal.unit || 'Unit'} onChange={(e) => setProdModal({ ...prodModal, unit: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
              <input placeholder="SKU" value={prodModal.sku || ''} onChange={(e) => setProdModal({ ...prodModal, sku: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs" />
              <input placeholder="HSN / SAC Code" value={prodModal.hsnSac || ''} onChange={(e) => setProdModal({ ...prodModal, hsnSac: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs" />
              <input type="number" step="any" placeholder="Rate" value={prodModal.rate ?? 0} onChange={(e) => setProdModal({ ...prodModal, rate: Number(e.target.value) })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs" />
              <select value={prodModal.taxRate ?? 18} onChange={(e) => setProdModal({ ...prodModal, taxRate: Number(e.target.value) })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs">
                {[0, 5, 12, 18, 28].map((r) => (
                  <option key={r} value={r}>{r}% GST</option>
                ))}
              </select>
            </div>
            <textarea rows={2} placeholder="Description" value={prodModal.description || ''} onChange={(e) => setProdModal({ ...prodModal, description: e.target.value })} className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setProdModal(null)} className="rounded-lg border border-[#E5E7EB] px-4 py-2 text-xs font-semibold">Cancel</button>
              <button type="submit" className="rounded-lg bg-[#7138D8] px-4 py-2 text-xs font-semibold text-white">Save Item</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
