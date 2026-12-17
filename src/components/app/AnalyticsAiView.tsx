import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Send } from 'lucide-react';
import type { BusinessDocument, Quotation } from '../../types/refrens';
import { formatMoney } from '../../utils/calculations';

interface AnalyticsAiViewProps {
  businessId: number;
  quotations: Quotation[];
  documents: BusinessDocument[];
}

const CHART_COLORS = ['#7138D8', '#2563EB', '#059669', '#D97706', '#DC2626', '#64748B'];

const SUGGESTED_AI_PROMPTS = [
  'How many quotations are pending?',
  'Which customers have not responded?',
  'Which quotations are about to expire?',
  'What is the quotation acceptance rate?',
  'Which customers generate the most business?',
];

export const AnalyticsAiView: React.FC<AnalyticsAiViewProps> = ({
  businessId,
  quotations,
  documents,
}) => {
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  const [aiError, setAiError] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const metrics = useMemo(() => {
    let totalValue = 0;
    let acceptedValue = 0;
    let rejectedValue = 0;
    let pendingValue = 0;
    let convertedCount = 0;
    let acceptedOrConvertedCount = 0;

    const customerTotals: Record<string, number> = {};
    const statusMap: Record<string, number> = {};
    const monthlyMap: Record<string, { month: string; quoted: number; count: number }> = {};

    for (const q of quotations) {
      totalValue += q.grandTotal;
      statusMap[q.status] = (statusMap[q.status] || 0) + 1;

      if (q.status === 'accepted' || q.status === 'converted') {
        acceptedValue += q.grandTotal;
        acceptedOrConvertedCount++;
      } else if (q.status === 'rejected') {
        rejectedValue += q.grandTotal;
      } else if (q.status === 'draft' || q.status === 'sent' || q.status === 'viewed') {
        pendingValue += q.grandTotal;
      }
      if (q.status === 'converted') convertedCount++;

      const custName = q.customerSnapshot.companyName || q.customerSnapshot.name || 'Unnamed';
      customerTotals[custName] = (customerTotals[custName] || 0) + q.grandTotal;

      const mKey = (q.issueDate || '').slice(0, 7) || '2026-12';
      if (!monthlyMap[mKey]) monthlyMap[mKey] = { month: mKey, quoted: 0, count: 0 };
      monthlyMap[mKey].quoted += q.grandTotal;
      monthlyMap[mKey].count += 1;
    }

    const conversionRate =
      quotations.length > 0 ? Math.round((acceptedOrConvertedCount / quotations.length) * 100) : 0;

    const topCustomers = Object.entries(customerTotals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);

    const statusData = Object.entries(statusMap).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
    }));

    const monthlyData = Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month));

    const invoiceRevenue = documents.reduce((sum, d) => sum + Number(d.grandTotal || 0), 0);

    return {
      totalValue,
      acceptedValue,
      rejectedValue,
      pendingValue,
      convertedCount,
      conversionRate,
      topCustomers,
      statusData,
      monthlyData,
      invoiceRevenue,
    };
  }, [quotations, documents]);

  const askAi = async (promptText?: string) => {
    const q = (promptText ?? aiQuestion).trim();
    if (!q) return;
    setAiQuestion(q);
    setAiLoading(true);
    setAiError('');
    setAiAnswer('');
    try {
      const res = await fetch('/api/ai/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessId, question: q }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI insights request failed.');
      setAiAnswer(data.answer);
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'Unable to fetch AI insights.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#111827]">
          Reports, Analytics & AI Insights
        </h1>
        <p className="text-sm text-[#64748B]">
          Database-driven pipeline reporting, conversion metrics, and AI-assisted business queries.
        </p>
      </div>

      {/* Financial Pipeline KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
          <p className="text-xs text-[#64748B]">Total Quoted Value</p>
          <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#111827]">
            {formatMoney(metrics.totalValue, 'INR')}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
          <p className="text-xs text-[#64748B]">Accepted / Won Value</p>
          <p className="mt-1 font-mono text-xl font-bold tabular-nums text-emerald-700">
            {formatMoney(metrics.acceptedValue, 'INR')}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
          <p className="text-xs text-[#64748B]">Pending Pipeline</p>
          <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#2563EB]">
            {formatMoney(metrics.pendingValue, 'INR')}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
          <p className="text-xs text-[#64748B]">Rejected Value</p>
          <p className="mt-1 font-mono text-xl font-bold tabular-nums text-red-600">
            {formatMoney(metrics.rejectedValue, 'INR')}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
          <p className="text-xs text-[#64748B]">Conversion Rate</p>
          <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#7138D8]">
            {metrics.conversionRate}% ({metrics.convertedCount} invoiced)
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-[#E5E7EB] bg-white p-5">
          <h2 className="font-display text-sm font-bold text-[#111827]">
            Monthly Quotation Activity
          </h2>
          <div className="mt-4 h-64 w-full">
            {metrics.monthlyData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip />
                  <Bar dataKey="quoted" name="Quoted Value" fill="#7138D8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-[#64748B]">
                Create quotations to view monthly activity charts.
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#E5E7EB] bg-white p-5">
          <h2 className="font-display text-sm font-bold text-[#111827]">
            Quotation Status Distribution
          </h2>
          <div className="mt-4 h-64 w-full">
            {metrics.statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={metrics.statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={82}
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {metrics.statusData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-[#64748B]">
                No quotation status data yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top Customers Table */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-bold text-[#111827]">
            Customer-Wise Performance & Invoice Summary
          </h2>
          <span className="font-mono text-xs text-[#64748B]">
            Total Billed Docs: {formatMoney(metrics.invoiceRevenue, 'INR')}
          </span>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5E7EB] text-[#64748B]">
              <tr>
                <th className="py-2 font-semibold">Customer</th>
                <th className="py-2 text-right font-semibold">Quoted Pipeline Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {metrics.topCustomers.map((c) => (
                <tr key={c.name}>
                  <td className="py-2.5 font-medium text-[#111827]">{c.name}</td>
                  <td className="py-2.5 text-right font-mono font-semibold tabular-nums">
                    {formatMoney(c.value, 'INR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI Quotation Insights Assistant */}
      <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#111827]">
            AI-Assisted Quotation Insights
          </h2>
          <p className="text-xs text-[#64748B]">
            Ask questions about your live quotation pipeline. Answers are computed strictly from your
            business records.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {SUGGESTED_AI_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => askAi(p)}
              className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#111827] hover:border-[#7138D8] hover:text-[#7138D8]"
            >
              {p}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            askAi();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={aiQuestion}
            onChange={(e) => setAiQuestion(e.target.value)}
            placeholder="Ask about pending quotes, top customers, expiry alerts, or conversion rate..."
            className="flex-1 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm focus:border-[#7138D8] focus:outline-none"
          />
          <button
            type="submit"
            disabled={aiLoading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#7138D8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5E2AB8] disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {aiLoading ? 'Analyzing...' : 'Ask'}
          </button>
        </form>

        {aiError && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs font-medium text-amber-800">
            {aiError}
          </div>
        )}

        {aiAnswer && (
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 text-sm leading-relaxed text-[#111827] whitespace-pre-line">
            {aiAnswer}
          </div>
        )}
      </div>
    </div>
  );
};
