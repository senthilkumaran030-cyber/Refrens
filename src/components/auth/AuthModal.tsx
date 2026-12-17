import React, { useState } from 'react';
import { CheckCircle2, KeyRound, Lock, Mail, User as UserIcon, X } from 'lucide-react';
import type { User } from '../../types/refrens';
import { RefrensLogo } from '../common/RefrensLogo';

interface AuthModalProps {
  initialMode: 'login' | 'register';
  onClose: () => void;
  onSuccess: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ initialMode, onClose, onSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'reset'>(initialMode);
  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setInfo('');

    try {
      if (mode === 'login') {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Login failed');
        onSuccess(data.user);
      } else if (mode === 'register') {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, businessName }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Registration failed');
        onSuccess(data.user);
      } else if (mode === 'forgot') {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Request failed');
        setInfo(
          data.devResetToken
            ? `${data.message} Verification code: ${data.devResetToken}`
            : data.message
        );
        if (data.devResetToken) setResetToken(data.devResetToken);
        setMode('reset');
      } else if (mode === 'reset') {
        const res = await fetch('/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, token: resetToken, newPassword }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Reset failed');
        setInfo(data.message);
        setMode('login');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (demoEmail: string, demoPass: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: demoEmail, password: demoPass }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      onSuccess(data.user);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-8 shadow-xl">
        <div className="flex items-center justify-between">
          <RefrensLogo variant="light" />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8FAFC]"
            aria-label="Close authentication dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h2 className="mt-5 font-display text-2xl font-bold text-[#111827]">
          {mode === 'login' && 'Sign in to your workspace'}
          {mode === 'register' && 'Create your free Refrens account'}
          {mode === 'forgot' && 'Reset your password'}
          {mode === 'reset' && 'Set a new password'}
        </h2>
        <p className="mt-1 text-sm text-[#64748B]">
          {mode === 'login' && 'Access saved quotations, customers, GST invoices, and analytics.'}
          {mode === 'register' && 'Set up your business profile and start creating quotations.'}
          {mode === 'forgot' && 'Enter your account email to generate a password reset code.'}
          {mode === 'reset' && 'Enter the reset code and choose a new password.'}
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}
        {info && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{info}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[#111827]">Full Name</label>
                <div className="relative mt-1">
                  <UserIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aarav Mehta"
                    className="w-full rounded-lg border border-[#E5E7EB] pl-9 pr-3 py-2.5 text-sm focus:border-[#7138D8] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111827]">Business Name</label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Horizon Studios Pvt. Ltd."
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2.5 text-sm focus:border-[#7138D8] focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#111827]">Work Email</label>
            <div className="relative mt-1">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full rounded-lg border border-[#E5E7EB] pl-9 pr-3 py-2.5 text-sm focus:border-[#7138D8] focus:outline-none"
              />
            </div>
          </div>

          {(mode === 'login' || mode === 'register') && (
            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-[#111827]">Password</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-xs font-medium text-[#7138D8] hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-lg border border-[#E5E7EB] pl-9 pr-3 py-2.5 text-sm focus:border-[#7138D8] focus:outline-none"
                />
              </div>
            </div>
          )}

          {mode === 'reset' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[#111827]">Reset Code</label>
                <div className="relative mt-1">
                  <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    type="text"
                    required
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    className="w-full rounded-lg border border-[#E5E7EB] pl-9 pr-3 py-2.5 font-mono text-sm focus:border-[#7138D8] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111827]">New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3 py-2.5 text-sm focus:border-[#7138D8] focus:outline-none"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#7138D8] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5E2AB8] disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
              ? 'Login'
              : mode === 'register'
              ? 'Sign Up Free'
              : mode === 'forgot'
              ? 'Send Reset Code'
              : 'Update Password'}
          </button>
        </form>

        {/* Demo workspace quick access */}
        {(mode === 'login' || mode === 'register') && (
          <div className="mt-5 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3.5">
            <p className="text-xs font-semibold text-[#111827]">Quick Demo Access</p>
            <p className="mt-0.5 text-[11px] text-[#64748B]">
              Explore pre-populated quotations, customers, and analytics or Admin Console:
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => quickLogin('demo@refrens-workspace.in', 'DemoPass123!')}
                className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-2 text-xs font-semibold text-[#111827] hover:border-[#7138D8]"
              >
                Demo Business Owner
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => quickLogin('admin@refrens-workspace.in', 'AdminPass123!')}
                className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-2 text-xs font-semibold text-[#7138D8] hover:border-[#7138D8]"
              >
                Platform Admin
              </button>
            </div>
          </div>
        )}

        <div className="mt-5 text-center text-xs text-[#64748B]">
          {mode === 'login' ? (
            <>
              Don&apos;t have an account?{' '}
              <button type="button" onClick={() => setMode('register')} className="font-semibold text-[#7138D8] hover:underline">
                Sign Up Free
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button type="button" onClick={() => setMode('login')} className="font-semibold text-[#7138D8] hover:underline">
                Login
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
