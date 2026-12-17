import React, { useEffect, useState } from 'react';
import { CheckCircle2, Plus, Trash2, Upload } from 'lucide-react';
import type {
  AuditLog,
  BusinessProfile,
  TeamMember,
  User,
} from '../../types/refrens';

interface SettingsViewProps {
  user: User;
  businesses: BusinessProfile[];
  activeBusiness: BusinessProfile;
  onSelectBusiness: (biz: BusinessProfile) => void;
  onRefreshBusinesses: () => void;
  onUserUpdated: (u: User) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  user,
  businesses,
  activeBusiness,
  onSelectBusiness,
  onRefreshBusinesses,
  onUserUpdated,
}) => {
  const [bizForm, setBizForm] = useState<BusinessProfile>(activeBusiness);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [inviteForm, setInviteForm] = useState({ name: '', email: '', role: 'editor' });
  const [newBizName, setNewBizName] = useState('');
  const [userName, setUserName] = useState(user.name);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    setBizForm(activeBusiness);
    fetch(`/api/businesses/${activeBusiness.id}/team`)
      .then((r) => r.json())
      .then((d) => setTeam(d.members || []))
      .catch(() => {});
    fetch(`/api/businesses/${activeBusiness.id}/audit-logs`)
      .then((r) => r.json())
      .then((d) => setLogs(d.logs || []))
      .catch(() => {});
  }, [activeBusiness]);

  const handleSaveBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/businesses/${activeBusiness.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bizForm),
    });
    if (res.ok) {
      setMsg('Business profile saved.');
      onRefreshBusinesses();
    }
  };

  const handleCreateBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBizName.trim()) return;
    const res = await fetch('/api/businesses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newBizName.trim(), email: user.email }),
    });
    const data = await res.json();
    if (res.ok && data.business) {
      setNewBizName('');
      onRefreshBusinesses();
      onSelectBusiness(data.business);
    }
  };

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/businesses/${activeBusiness.id}/team`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(inviteForm),
    });
    if (res.ok) {
      setInviteForm({ name: '', email: '', role: 'editor' });
      const d = await fetch(`/api/businesses/${activeBusiness.id}/team`).then((r) => r.json());
      setTeam(d.members || []);
    }
  };

  const removeMember = async (memberId: number) => {
    await fetch(`/api/businesses/${activeBusiness.id}/team/${memberId}`, { method: 'DELETE' });
    setTeam((prev) => prev.filter((m) => m.id !== memberId));
  };

  const handleVerifyEmail = async () => {
    const res = await fetch('/api/auth/verify-email', { method: 'POST' });
    const data = await res.json();
    if (res.ok && data.user) {
      onUserUpdated(data.user);
      setMsg('Email address marked as verified.');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: userName }),
    });
    const data = await res.json();
    if (res.ok && data.user) {
      onUserUpdated(data.user);
      setMsg('User profile updated.');
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setBizForm((prev) => ({ ...prev, logoUrl: String(reader.result || '') }));
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#111827]">
          Business Settings, Team & Audit Trail
        </h1>
        <p className="text-sm text-[#64748B]">
          Configure multiple businesses, bank details, team role permissions, and user profile.
        </p>
      </div>

      {msg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {msg}
        </div>
      )}

      {/* User Account & Multi-Business Switcher */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form onSubmit={handleSaveProfile} className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold uppercase text-[#111827]">User Profile</h2>
            <span className="text-xs font-semibold capitalize text-[#7138D8]">
              {user.plan} Plan · {user.role}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs text-[#64748B]">Full Name</label>
              <input value={userName} onChange={(e) => setUserName(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="text-xs text-[#64748B]">Email</label>
              <input disabled value={user.email} className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2 text-xs text-[#64748B]" />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {user.emailVerified ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" /> Email verified
              </span>
            ) : (
              <button type="button" onClick={handleVerifyEmail} className="text-xs font-semibold text-[#2563EB] hover:underline">
                Verify Email Address
              </button>
            )}
            <button type="submit" className="rounded-lg bg-[#7138D8] px-4 py-2 text-xs font-semibold text-white">
              Update Profile
            </button>
          </div>
        </form>

        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3">
          <h2 className="font-display text-sm font-bold uppercase text-[#111827]">
            Businesses ({businesses.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            {businesses.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => onSelectBusiness(b)}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                  b.id === activeBusiness.id
                    ? 'border-[#7138D8] bg-[#7138D8]/10 text-[#7138D8]'
                    : 'border-[#E5E7EB] text-[#111827]'
                }`}
              >
                {b.name}
              </button>
            ))}
          </div>
          <form onSubmit={handleCreateBusiness} className="flex gap-2 pt-2">
            <input
              placeholder="Add another business profile..."
              value={newBizName}
              onChange={(e) => setNewBizName(e.target.value)}
              className="flex-1 rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs"
            />
            <button type="submit" className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs font-semibold hover:bg-[#F8FAFC]">
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </form>
        </div>
      </div>

      {/* Business Profile Details */}
      <form onSubmit={handleSaveBusiness} className="rounded-xl border border-[#E5E7EB] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-sm font-bold uppercase text-[#111827]">
            Active Business Profile — {activeBusiness.name}
          </h2>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5E7EB] px-3 py-1.5 text-xs font-semibold text-[#7138D8]">
            <Upload className="h-3.5 w-3.5" /> Upload Logo
            <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input placeholder="Business Name" value={bizForm.name} onChange={(e) => setBizForm({ ...bizForm, name: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
          <input placeholder="GSTIN" value={bizForm.gstin} onChange={(e) => setBizForm({ ...bizForm, gstin: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs" />
          <input placeholder="PAN" value={bizForm.pan} onChange={(e) => setBizForm({ ...bizForm, pan: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs" />
          <input placeholder="Street Address" value={bizForm.address} onChange={(e) => setBizForm({ ...bizForm, address: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
          <input placeholder="City" value={bizForm.city} onChange={(e) => setBizForm({ ...bizForm, city: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
          <input placeholder="State" value={bizForm.state} onChange={(e) => setBizForm({ ...bizForm, state: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
          <input placeholder="Email" value={bizForm.email} onChange={(e) => setBizForm({ ...bizForm, email: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
          <input placeholder="Phone" value={bizForm.phone} onChange={(e) => setBizForm({ ...bizForm, phone: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
          <input placeholder="Website" value={bizForm.website} onChange={(e) => setBizForm({ ...bizForm, website: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
          <input placeholder="Bank Name" value={bizForm.bankName} onChange={(e) => setBizForm({ ...bizForm, bankName: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
          <input placeholder="Bank Account #" value={bizForm.bankAccount} onChange={(e) => setBizForm({ ...bizForm, bankAccount: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs" />
          <input placeholder="IFSC Code" value={bizForm.bankIfsc} onChange={(e) => setBizForm({ ...bizForm, bankIfsc: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs" />
          <input placeholder="UPI ID" value={bizForm.bankUpi} onChange={(e) => setBizForm({ ...bizForm, bankUpi: e.target.value })} className="rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-xs" />
          <input placeholder="Authorized Signatory" value={bizForm.signatureText} onChange={(e) => setBizForm({ ...bizForm, signatureText: e.target.value })} className="sm:col-span-2 rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="rounded-lg bg-[#7138D8] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#5E2AB8]">
            Save Business Settings
          </button>
        </div>
      </form>

      {/* Team Members & Audit Log */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4">
          <h2 className="font-display text-sm font-bold uppercase text-[#111827]">
            Team Collaboration & Roles
          </h2>
          <form onSubmit={handleInviteMember} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
            <input required placeholder="Name" value={inviteForm.name} onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })} className="sm:col-span-4 rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
            <input required type="email" placeholder="Email" value={inviteForm.email} onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })} className="sm:col-span-4 rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs" />
            <select value={inviteForm.role} onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })} className="sm:col-span-2 rounded-lg border border-[#E5E7EB] px-2 py-2 text-xs">
              <option value="admin">Admin</option>
              <option value="editor">Editor</option>
              <option value="viewer">Viewer</option>
            </select>
            <button type="submit" className="sm:col-span-2 rounded-lg bg-[#7138D8] py-2 text-xs font-semibold text-white">
              Invite
            </button>
          </form>
          <div className="divide-y divide-[#E5E7EB] text-xs">
            {team.map((m) => (
              <div key={m.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="font-semibold text-[#111827]">{m.name}</p>
                  <p className="text-[#64748B]">{m.email}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="capitalize font-medium text-[#7138D8]">{m.role}</span>
                  <button type="button" onClick={() => removeMember(m.id)} className="text-[#64748B] hover:text-red-600">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {team.length === 0 && <p className="py-3 text-[#64748B]">No team members invited yet.</p>}
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3">
          <h2 className="font-display text-sm font-bold uppercase text-[#111827]">
            Quotation & Business Audit Trail
          </h2>
          <div className="max-h-72 overflow-y-auto divide-y divide-[#E5E7EB] text-xs">
            {logs.map((log) => (
              <div key={log.id} className="py-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold capitalize text-[#111827]">
                    {log.entityType} · {log.action}
                  </span>
                  <span className="font-mono text-[11px] text-[#64748B]">{log.createdAt.slice(0, 16)}</span>
                </div>
                <p className="mt-0.5 text-[#64748B]">{log.details}</p>
              </div>
            ))}
            {logs.length === 0 && <p className="py-4 text-[#64748B]">No audit events logged yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};
