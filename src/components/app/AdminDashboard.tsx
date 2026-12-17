import React, { useEffect, useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import type { PlatformSettings } from '../../types/refrens';

interface AdminOverviewData {
  users: { id: number; name: string; email: string; role: string; email_verified: number; plan: string; created_at: string }[];
  businesses: { id: number; user_id: number; name: string; gstin: string; email: string; city: string; country: string }[];
  quotations: { id: number; quote_number: string; status: string; currency: string; grand_total: number; issue_date: string }[];
  documents: { id: number; doc_type: string; doc_number: string; payment_status: string; currency: string; grand_total: number }[];
  supportRequests: { id: number; name: string; email: string; company: string; subject: string; message: string; status: string; created_at: string }[];
  subscribers: { id: number; email: string; created_at: string }[];
  settings: PlatformSettings | null;
}

export const AdminDashboard: React.FC = () => {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [tab, setTab] = useState<'overview' | 'users' | 'config' | 'support'>('overview');
  const [settings, setSettings] = useState<PlatformSettings>({
    freePlanQuoteLimit: 15,
    freePlanTeamLimit: 1,
    freePlanBusinessLimit: 1,
    premiumPlanQuoteLimit: 10000,
    premiumPlanTeamLimit: 25,
    enableAiInsights: true,
    enableRecurringQuotes: true,
  });
  const [notice, setNotice] = useState('');

  const load = () => {
    fetch('/api/admin/overview')
      .then((r) => r.json())
      .then((d: AdminOverviewData) => {
        setData(d);
        if (d.settings) setSettings(d.settings);
      })
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const updateUserPlan = async (userId: number, plan: string, role: string) => {
    await fetch(`/api/admin/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan, role }),
    });
    load();
  };

  const saveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    setNotice('Platform feature limits & pricing settings updated.');
    load();
  };

  const resolveSupport = async (id: number) => {
    await fetch(`/api/admin/support/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'resolved' }),
    });
    load();
  };

  if (!data) {
    return (
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-10 text-center text-sm text-[#64748B]">
        Loading platform administration console...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#111827]">
            Platform Administration Console
          </h1>
          <p className="text-sm text-[#64748B]">
            Monitor users, businesses, quotations, plan feature limits, and support requests.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-[#E5E7EB] bg-white p-1">
          {(
            [
              ['overview', 'Monitoring'],
              ['users', `Users (${data.users.length})`],
              ['config', 'Plan & Features'],
              ['support', `Support (${data.supportRequests.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold ${
                tab === id ? 'bg-[#111827] text-white' : 'text-[#64748B] hover:text-[#111827]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {notice}
        </div>
      )}

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <p className="text-xs text-[#64748B]">Registered Users</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums">{data.users.length}</p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <p className="text-xs text-[#64748B]">Businesses</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums">{data.businesses.length}</p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <p className="text-xs text-[#64748B]">Total Quotations</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#7138D8]">
                {data.quotations.length}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
              <p className="text-xs text-[#64748B]">Invoices & Docs</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#2563EB]">
                {data.documents.length}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
              <h2 className="font-display text-sm font-bold text-[#111827]">
                Registered Businesses
              </h2>
              <div className="mt-3 divide-y divide-[#E5E7EB] text-xs">
                {data.businesses.map((b) => (
                  <div key={b.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="font-semibold text-[#111827]">{b.name}</p>
                      <p className="text-[#64748B]">{b.city || '—'} · {b.email}</p>
                    </div>
                    <span className="font-mono text-[#64748B]">{b.gstin || 'No GSTIN'}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
              <h2 className="font-display text-sm font-bold text-[#111827]">
                Recent Platform Quotations
              </h2>
              <div className="mt-3 divide-y divide-[#E5E7EB] text-xs">
                {data.quotations.slice(0, 8).map((q) => (
                  <div key={q.id} className="flex items-center justify-between py-2.5">
                    <span className="font-mono font-semibold text-[#7138D8]">{q.quote_number}</span>
                    <span className="capitalize text-[#64748B]">{q.status}</span>
                    <span className="font-mono tabular-nums font-semibold">
                      {q.currency} {Number(q.grand_total).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-[#64748B]">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Subscription Plan</th>
                <th className="px-4 py-3 font-semibold">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {data.users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-semibold text-[#111827]">{u.name}</td>
                  <td className="px-4 py-3 text-[#64748B]">{u.email}</td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={(e) => updateUserPlan(u.id, u.plan, e.target.value)}
                      className="rounded border border-[#E5E7EB] px-2 py-1 text-xs"
                    >
                      <option value="owner">Owner</option>
                      <option value="member">Member</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={u.plan}
                      onChange={(e) => updateUserPlan(u.id, e.target.value, u.role)}
                      className="rounded border border-[#E5E7EB] px-2 py-1 text-xs capitalize"
                    >
                      <option value="free">Free</option>
                      <option value="premium">Premium</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 font-mono text-[#64748B]">{u.created_at.slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'config' && (
        <form onSubmit={saveConfig} className="rounded-xl border border-[#E5E7EB] bg-white p-6 space-y-5 max-w-2xl">
          <h2 className="font-display text-base font-bold text-[#111827]">
            Configurable Plan Feature Limits (Synced to Pricing Page)
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#64748B]">Free Plan Quotation Limit</label>
              <input
                type="number"
                value={settings.freePlanQuoteLimit}
                onChange={(e) => setSettings({ ...settings, freePlanQuoteLimit: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#64748B]">Free Plan Team Seat Limit</label>
              <input
                type="number"
                value={settings.freePlanTeamLimit}
                onChange={(e) => setSettings({ ...settings, freePlanTeamLimit: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#64748B]">Premium Quotation Limit</label>
              <input
                type="number"
                value={settings.premiumPlanQuoteLimit}
                onChange={(e) => setSettings({ ...settings, premiumPlanQuoteLimit: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#64748B]">Premium Team Seat Limit</label>
              <input
                type="number"
                value={settings.premiumPlanTeamLimit}
                onChange={(e) => setSettings({ ...settings, premiumPlanTeamLimit: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 text-xs font-medium text-[#111827]">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.enableAiInsights}
                onChange={(e) => setSettings({ ...settings, enableAiInsights: e.target.checked })}
              />
              Enable Gemini AI Insights
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.enableRecurringQuotes}
                onChange={(e) => setSettings({ ...settings, enableRecurringQuotes: e.target.checked })}
              />
              Enable Recurring Quotations
            </label>
          </div>

          <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-[#7138D8] px-5 py-2.5 text-xs font-semibold text-white">
            <Save className="h-3.5 w-3.5" /> Save Configuration
          </button>
        </form>
      )}

      {tab === 'support' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3">
            <h2 className="font-display text-sm font-bold text-[#111827]">Support Requests Inbox</h2>
            <div className="divide-y divide-[#E5E7EB]">
              {data.supportRequests.map((req) => (
                <div key={req.id} className="py-3 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-[#111827]">{req.subject}</p>
                    {req.status === 'resolved' ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Resolved
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => resolveSupport(req.id)}
                        className="rounded bg-[#7138D8] px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        Mark Resolved
                      </button>
                    )}
                  </div>
                  <p className="text-[#64748B]">
                    From {req.name} ({req.email}) {req.company ? `· ${req.company}` : ''}
                  </p>
                  <p className="text-[#111827]">{req.message}</p>
                </div>
              ))}
              {data.supportRequests.length === 0 && (
                <p className="py-6 text-xs text-[#64748B]">No support requests yet.</p>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3">
            <h2 className="font-display text-sm font-bold text-[#111827]">
              Newsletter Subscribers ({data.subscribers.length})
            </h2>
            <ul className="divide-y divide-[#E5E7EB] text-xs">
              {data.subscribers.map((s) => (
                <li key={s.id} className="py-2 flex justify-between">
                  <span>{s.email}</span>
                  <span className="font-mono text-[#64748B]">{s.created_at.slice(0, 10)}</span>
                </li>
              ))}
              {data.subscribers.length === 0 && (
                <li className="py-4 text-[#64748B]">No subscribers yet.</li>
              )}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
