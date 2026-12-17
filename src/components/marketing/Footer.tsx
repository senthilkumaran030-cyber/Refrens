import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { RefrensLogo } from '../common/RefrensLogo';
import type { NavigateOptions, PublicPage } from './Navbar';

interface FooterProps {
  onNavigatePage: (page: PublicPage, sectionId?: string, options?: NavigateOptions) => void;
  onLaunchGenerator: (prefill?: { subject?: string; docType?: string }) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigatePage, onLaunchGenerator }) => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus('submitting');
    setMsg('');
    try {
      const res = await fetch('/api/public/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setMsg(data.error || 'Subscription failed.');
      } else {
        setStatus('success');
        setMsg(data.message || 'Subscribed.');
        setEmail('');
      }
    } catch {
      setStatus('error');
      setMsg('Network error. Please try again.');
    }
  };

  return (
    <footer className="bg-[#0B1120] text-slate-300 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {/* Newsletter strip */}
        <div className="mb-12 flex flex-col gap-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Stay updated with Refrens documentation guides
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Receive GST quotation templates, invoicing checklists, and platform updates.
            </p>
          </div>
          <form onSubmit={handleSubscribe} className="flex w-full max-w-md flex-col gap-2 sm:flex-row">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your business email"
              aria-label="Business email for newsletter"
              className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#7138D8] focus:outline-none"
            />
            <button
              type="submit"
              disabled={status === 'submitting'}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#7138D8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5E2AB8] disabled:opacity-60"
            >
              {status === 'submitting' ? 'Subscribing...' : 'Subscribe'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
        {msg && (
          <div
            className={`-mt-8 mb-10 flex items-center gap-2 text-sm ${
              status === 'success' ? 'text-emerald-400' : 'text-amber-400'
            }`}
          >
            {status === 'success' && <CheckCircle2 className="h-4 w-4" />}
            <span>{msg}</span>
          </div>
        )}

        {/* 5-Column Footer Grid */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-5">
          {/* Column 1: Brand */}
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => onNavigatePage('home', 'top')}
              className="text-left focus-visible:outline-none"
              aria-label="Refrens Home"
            >
              <RefrensLogo variant="official" />
            </button>
            <p className="text-sm leading-relaxed text-slate-400">
              Smarter Business. Simpler Documentation. Create professional quotations, manage GST
              invoices, and organise customer records in one platform.
            </p>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <button
                type="button"
                onClick={() => onNavigatePage('resources', undefined, { resourceCategory: 'Guides' })}
                className="hover:text-white transition-colors"
              >
                GST Guides
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onNavigatePage('resources', undefined, { resourceCategory: 'Templates' })}
                className="hover:text-white transition-colors"
              >
                Templates
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onNavigatePage('contact')}
                className="hover:text-white transition-colors"
              >
                Support
              </button>
            </div>
          </div>

          {/* Column 2: Company */}
          <div>
            <h4 className="font-display text-sm font-semibold text-white">Company</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <button type="button" onClick={() => onNavigatePage('home', 'about')} className="hover:text-white transition-colors">
                  About Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigatePage('home', 'workflow')} className="hover:text-white transition-colors">
                  How It Works
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigatePage('contact')} className="hover:text-white transition-colors">
                  Contact Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigatePage('pricing')} className="hover:text-white transition-colors">
                  Pricing Plans
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Services */}
          <div>
            <h4 className="font-display text-sm font-semibold text-white">Services</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <button type="button" onClick={() => onLaunchGenerator()} className="hover:text-white transition-colors">
                  Quotation Generator
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigatePage('home', 'documents')} className="hover:text-white transition-colors">
                  Invoice Generator
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigatePage('home', 'services')} className="hover:text-white transition-colors">
                  GST Management
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigatePage('home', 'services')} className="hover:text-white transition-colors">
                  Customer Management
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigatePage('home', 'solutions')} className="hover:text-white transition-colors">
                  Business Solutions
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Support */}
          <div>
            <h4 className="font-display text-sm font-semibold text-white">Support</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <button type="button" onClick={() => onNavigatePage('faq')} className="hover:text-white transition-colors">
                  FAQs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('resources', undefined, { resourceCategory: 'All' })}
                  className="hover:text-white transition-colors"
                >
                  Help Centre & Guides
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('resources', undefined, { resourceCategory: 'Formats' })}
                  className="hover:text-white transition-colors"
                >
                  Document Formats
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigatePage('contact')} className="hover:text-white transition-colors">
                  Support Request
                </button>
              </li>
            </ul>
          </div>

          {/* Column 5: Contact */}
          <div>
            <h4 className="font-display text-sm font-semibold text-white">Contact</h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#9B6EF3]" />
                <span>support@refrens-platform.example</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#9B6EF3]" />
                <span className="tabular-nums">+91 80 4568 2100</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#9B6EF3]" />
                <span>HSR Layout Sector 2, Bengaluru, Karnataka 560102</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 items-center gap-4 border-t border-slate-800 pt-8 text-center text-xs text-slate-400 md:grid-cols-3">
          <p className="md:text-left">
            © {new Date().getFullYear()} Refrens Business Documentation Platform. All rights reserved.
          </p>
          <p className="md:text-center">
            Powered by{' '}
            <a
              href="https://shriprocraft.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-white underline-offset-4 transition-colors hover:text-[#9B6EF3] hover:underline"
            >
              ShriProCraft
            </a>
          </p>
          <div className="flex items-center justify-center gap-6 md:justify-end">
            <button type="button" onClick={() => onNavigatePage('privacy')} className="hover:text-white transition-colors">
              Privacy Policy
            </button>
            <button type="button" onClick={() => onNavigatePage('terms')} className="hover:text-white transition-colors">
              Terms and Conditions
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
