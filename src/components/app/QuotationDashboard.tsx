import React, { useMemo, useState } from 'react';
import {
  Archive,
  ArrowUpDown,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileCheck,
  Plus,
  Search,
  Share2,
} from 'lucide-react';
import type { DocumentType, Quotation, QuotationStatus } from '../../types/refrens';
import { formatMoney } from '../../utils/calculations';
import { generateQuotationPdf } from '../../utils/pdfGenerator';

interface QuotationDashboardProps {
  quotations: Quotation[];
  onCreateNew: () => void;
  onEdit: (q: Quotation) => void;
  onDuplicate: (q: Quotation) => void;
  onStatusChange: (quoteId: number, status: QuotationStatus) => void;
  onConvert: (quoteId: number, docType: DocumentType) => void;
}

const STATUS_BADGE: Record<QuotationStatus, string> = {
  draft: 'bg-slate-100 text-slate-700',
  sent: 'bg-blue-50 text-blue-700',
  viewed: 'bg-indigo-50 text-indigo-700',
  accepted: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-red-50 text-red-700',
  expired: 'bg-amber-50 text-amber-800',
  converted: 'bg-purple-50 text-[#7138D8]',
  archived: 'bg-slate-100 text-slate-500',
};

export const QuotationDashboard: React.FC<QuotationDashboardProps> = ({
  quotations,
  onCreateNew,
  onEdit,
  onDuplicate,
  onStatusChange,
  onConvert,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'issueDate' | 'expiryDate' | 'grandTotal' | 'quoteNumber'>('issueDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [convertTarget, setConvertTarget] = useState<Quotation | null>(null);
  const [shareToast, setShareToast] = useState('');
  const pageSize = 8;

  const counts = useMemo(() => {
    const map: Record<QuotationStatus, number> = {
      draft: 0,
      sent: 0,
      viewed: 0,
      accepted: 0,
      rejected: 0,
      expired: 0,
      converted: 0,
      archived: 0,
    };
    for (const q of quotations) {
      if (map[q.status] !== undefined) map[q.status]++;
    }
    return map;
  }, [quotations]);

  const upcomingExpiries = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return quotations
      .filter((q) => (q.status === 'sent' || q.status === 'viewed' || q.status === 'draft') && q.expiryDate >= today)
      .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate))
      .slice(0, 4);
  }, [quotations]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return quotations
      .filter((q) => {
        if (statusFilter === 'all' && q.status === 'archived') return false;
        if (statusFilter !== 'all' && q.status !== statusFilter) return false;
        if (!term) return true;
        const cust = `${q.customerSnapshot.name} ${q.customerSnapshot.companyName}`.toLowerCase();
        return (
          q.quoteNumber.toLowerCase().includes(term) ||
          cust.includes(term) ||
          q.subject.toLowerCase().includes(term)
        );
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortBy === 'grandTotal') cmp = a.grandTotal - b.grandTotal;
        else cmp = String(a[sortBy]).localeCompare(String(b[sortBy]));
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [quotations, search, statusFilter, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const toggleSort = (field: typeof sortBy) => {
    if (sortBy === field) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(field);
      setSortDir('desc');
    }
  };

  const exportCsv = () => {
    const headers = ['Quotation Number', 'Customer', 'Company', 'Subject', 'Issue Date', 'Expiry Date', 'Currency', 'Grand Total', 'Status'];
    const rows = filtered.map((q) => [
      q.quoteNumber,
      q.customerSnapshot.name,
      q.customerSnapshot.companyName,
      q.subject,
      q.issueDate,
      q.expiryDate,
      q.currency,
      q.grandTotal,
      q.status,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `refrens-quotations-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#111827]">Quotation Dashboard</h1>
          <p className="text-sm text-[#64748B]">
            Track quotation pipeline, follow-ups, customer approvals, and invoice conversions.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#111827] hover:bg-[#F8FAFC]"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#7138D8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5E2AB8]"
          >
            <Plus className="h-4 w-4" /> New Quotation
          </button>
        </div>
      </div>

      {/* 8 Overview Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {[
          { label: 'Total', val: quotations.length, key: 'all', accent: 'text-[#111827]' },
          { label: 'Draft', val: counts.draft, key: 'draft', accent: 'text-slate-700' },
          { label: 'Sent', val: counts.sent, key: 'sent', accent: 'text-blue-700' },
          { label: 'Viewed', val: counts.viewed, key: 'viewed', accent: 'text-indigo-700' },
          { label: 'Accepted', val: counts.accepted, key: 'accepted', accent: 'text-emerald-700' },
          { label: 'Rejected', val: counts.rejected, key: 'rejected', accent: 'text-red-700' },
          { label: 'Expired', val: counts.expired, key: 'expired', accent: 'text-amber-700' },
          { label: 'Converted', val: counts.converted, key: 'converted', accent: 'text-[#7138D8]' },
        ].map((stat) => (
          <button
            key={stat.key}
            type="button"
            onClick={() => {
              setStatusFilter(stat.key);
              setPage(1);
            }}
            className={`rounded-xl border p-3.5 text-left transition-colors ${
              statusFilter === stat.key
                ? 'border-[#7138D8] bg-[#7138D8]/5'
                : 'border-[#E5E7EB] bg-white hover:bg-[#F8FAFC]'
            }`}
          >
            <p className="text-xs text-[#64748B]">{stat.label}</p>
            <p className={`mt-1 font-mono text-2xl font-bold tabular-nums ${stat.accent}`}>
              {stat.val}
            </p>
          </button>
        ))}
      </div>

      {/* Recent Activity & Upcoming Expiries */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
          <h2 className="font-display text-sm font-bold text-[#111827]">Recent Quotations & Responses</h2>
          <div className="mt-3 divide-y divide-[#E5E7EB]">
            {quotations.slice(0, 4).map((q) => (
              <div key={q.id} className="flex items-center justify-between py-2.5 text-xs">
                <div className="min-w-0">
                  <span className="font-mono font-semibold text-[#7138D8]">{q.quoteNumber}</span>
                  <span className="mx-1.5 text-[#64748B]">·</span>
                  <span className="font-medium text-[#111827]">
                    {q.customerSnapshot.companyName || q.customerSnapshot.name || 'Unnamed Client'}
                  </span>
                </div>
                <span className={`rounded px-2 py-0.5 text-[11px] font-semibold capitalize ${STATUS_BADGE[q.status]}`}>
                  {q.status}
                </span>
              </div>
            ))}
            {quotations.length === 0 && (
              <p className="py-4 text-xs text-[#64748B]">No quotations created yet.</p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
          <h2 className="font-display text-sm font-bold text-[#111827]">Pending Follow-ups & Upcoming Expiry Dates</h2>
          <div className="mt-3 divide-y divide-[#E5E7EB]">
            {upcomingExpiries.map((q) => (
              <div key={q.id} className="flex items-center justify-between py-2.5 text-xs">
                <div className="min-w-0">
                  <span className="font-mono font-semibold text-[#111827]">{q.quoteNumber}</span>
                  <span className="mx-1.5 text-[#64748B]">·</span>
                  <span className="text-[#64748B]">Expires {q.expiryDate}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onEdit(q)}
                  className="font-semibold text-[#2563EB] hover:underline"
                >
                  Follow up
                </button>
              </div>
            ))}
            {upcomingExpiries.length === 0 && (
              <p className="py-4 text-xs text-[#64748B]">No pending quotations expiring soon.</p>
            )}
          </div>
        </div>
      </div>

      {shareToast && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-medium text-emerald-800">
          {shareToast}
        </div>
      )}

      {/* Search, Filter & Quotation Table */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] p-4">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search quote #, customer, subject..."
              className="w-full rounded-lg border border-[#E5E7EB] pl-9 pr-3 py-2 text-xs focus:border-[#7138D8] focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs"
            >
              <option value="all">All Active Statuses</option>
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="viewed">Viewed</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
              <option value="expired">Expired</option>
              <option value="converted">Converted</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-[#64748B]">
              <tr>
                <th className="px-4 py-3 font-semibold">
                  <button type="button" onClick={() => toggleSort('quoteNumber')} className="inline-flex items-center gap-1 hover:text-[#111827]">
                    Quotation # <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">
                  <button type="button" onClick={() => toggleSort('issueDate')} className="inline-flex items-center gap-1 hover:text-[#111827]">
                    Issue Date <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3 font-semibold">
                  <button type="button" onClick={() => toggleSort('expiryDate')} className="inline-flex items-center gap-1 hover:text-[#111827]">
                    Expiry Date <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3 text-right font-semibold">
                  <button type="button" onClick={() => toggleSort('grandTotal')} className="inline-flex items-center gap-1 hover:text-[#111827]">
                    Amount <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {paged.map((q) => (
                <tr key={q.id} className="hover:bg-[#F8FAFC]/70">
                  <td className="px-4 py-3 font-mono font-semibold text-[#7138D8] whitespace-nowrap">
                    {q.quoteNumber}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#111827]">
                      {q.customerSnapshot.companyName || q.customerSnapshot.name || 'Walk-in Client'}
                    </p>
                    <p className="text-[11px] text-[#64748B] truncate max-w-[200px]">{q.subject}</p>
                  </td>
                  <td className="px-4 py-3 tabular-nums text-[#64748B] whitespace-nowrap">{q.issueDate}</td>
                  <td className="px-4 py-3 tabular-nums text-[#64748B] whitespace-nowrap">{q.expiryDate}</td>
                  <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-[#111827] whitespace-nowrap">
                    {formatMoney(q.grandTotal, q.currency)}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={q.status}
                      onChange={(e) => q.id && onStatusChange(q.id, e.target.value as QuotationStatus)}
                      className={`rounded px-2 py-1 text-[11px] font-semibold capitalize ${STATUS_BADGE[q.status]}`}
                    >
                      <option value="draft">Draft</option>
                      <option value="sent">Sent</option>
                      <option value="viewed">Viewed</option>
                      <option value="accepted">Accepted</option>
                      <option value="rejected">Rejected</option>
                      <option value="expired">Expired</option>
                      <option value="converted">Converted</option>
                      <option value="archived">Archived</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(q)}
                        title="View / Edit"
                        className="rounded p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#111827]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicate(q)}
                        title="Duplicate"
                        className="rounded p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#111827]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => generateQuotationPdf(q)}
                        title="Download PDF"
                        className="rounded p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#7138D8]"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      {q.shareToken && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              const url = `${window.location.origin}/?quote=${q.shareToken}`;
                              navigator.clipboard.writeText(url);
                              setShareToast(`Shareable link copied for ${q.quoteNumber}`);
                            }}
                            title="Copy share link"
                            className="rounded p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#2563EB]"
                          >
                            <Share2 className="h-3.5 w-3.5" />
                          </button>
                          <a
                            href={`/?quote=${q.shareToken}`}
                            target="_blank"
                            rel="noreferrer"
                            title="Open customer view"
                            className="rounded p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#111827]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </a>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => setConvertTarget(q)}
                        title="Convert to Invoice / Order"
                        className="rounded p-1.5 text-[#64748B] hover:bg-purple-50 hover:text-[#7138D8]"
                      >
                        <FileCheck className="h-3.5 w-3.5" />
                      </button>
                      {q.status !== 'archived' && q.id && (
                        <button
                          type="button"
                          onClick={() => onStatusChange(q.id!, 'archived')}
                          title="Archive"
                          className="rounded p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-amber-700"
                        >
                          <Archive className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {paged.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-[#64748B]">
                    No quotations match your current filter. Click &quot;New Quotation&quot; to create one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-[#E5E7EB] px-4 py-3 text-xs text-[#64748B]">
          <span>
            Showing {paged.length} of {filtered.length} quotations
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded border border-[#E5E7EB] px-2.5 py-1 disabled:opacity-40"
            >
              Prev
            </button>
            <span className="tabular-nums">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded border border-[#E5E7EB] px-2.5 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Convert Quotation Modal */}
      {convertTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#111827]">
              Convert {convertTarget.quoteNumber}
            </h3>
            <p className="text-xs text-[#64748B]">
              Preserve all customer, line item, and tax details into a linked billing or fulfillment document:
            </p>
            <div className="grid grid-cols-1 gap-2.5">
              {(
                [
                  ['gst_invoice', 'GST Tax Invoice'],
                  ['non_gst_invoice', 'Non-GST Invoice'],
                  ['proforma_invoice', 'Proforma Invoice'],
                  ['sales_order', 'Sales Order'],
                ] as const
              ).map(([docType, label]) => (
                <button
                  key={docType}
                  type="button"
                  onClick={() => {
                    if (convertTarget.id) onConvert(convertTarget.id, docType);
                    setConvertTarget(null);
                  }}
                  className="flex items-center justify-between rounded-xl border border-[#E5E7EB] px-4 py-3 text-left text-sm font-semibold text-[#111827] hover:border-[#7138D8] hover:bg-[#F8FAFC]"
                >
                  <span>{label}</span>
                  <ExternalLink className="h-4 w-4 text-[#7138D8]" />
                </button>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setConvertTarget(null)}
                className="rounded-lg border border-[#E5E7EB] px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
