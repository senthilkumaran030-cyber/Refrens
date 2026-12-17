import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  Download,
  Mail,
  Search,
  Send,
} from 'lucide-react';
import { FAQ_ITEMS, RESOURCE_ARTICLES, type ResourceArticle } from '../../data/marketingContent';
import type { PlatformSettings } from '../../types/refrens';
import { createEmptyQuotation } from '../../utils/calculations';
import { generateQuotationPdf } from '../../utils/pdfGenerator';

interface SecondaryPagesProps {
  page: 'pricing' | 'resources' | 'faq' | 'contact' | 'privacy' | 'terms';
  settings: PlatformSettings | null;
  initialResourceSlug?: string | null;
  initialResourceCategory?: 'All' | 'Formats' | 'Templates' | 'Guides';
  onBackHome: () => void;
  onNavigateContact: () => void;
  onLaunchGenerator: (prefill?: { subject?: string; docType?: string }) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export const SecondaryPages: React.FC<SecondaryPagesProps> = ({
  page,
  settings,
  initialResourceSlug,
  initialResourceCategory = 'All',
  onBackHome,
  onNavigateContact,
  onLaunchGenerator,
  onOpenAuth,
}) => {
  // Resources state
  const [resourceQuery, setResourceQuery] = useState('');
  const [resourceCategory, setResourceCategory] = useState<'All' | 'Formats' | 'Templates' | 'Guides'>(
    initialResourceCategory
  );
  const [activeArticle, setActiveArticle] = useState<ResourceArticle | null>(
    () => (initialResourceSlug ? RESOURCE_ARTICLES.find((r) => r.slug === initialResourceSlug) || null : null)
  );

  // Sync article/category when props change while SecondaryPages remains mounted
  useEffect(() => {
    if (initialResourceSlug) {
      const found = RESOURCE_ARTICLES.find((r) => r.slug === initialResourceSlug) || null;
      setActiveArticle(found);
    } else {
      setActiveArticle(null);
    }
  }, [initialResourceSlug, page]);

  useEffect(() => {
    if (page === 'resources') {
      setResourceCategory(initialResourceCategory || 'All');
    }
  }, [initialResourceCategory, page]);

  // FAQ state
  const [faqQuery, setFaqQuery] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Contact form state
  const [contactForm, setContactForm] = useState({ name: '', email: '', company: '', subject: '', message: '' });
  const [contactStatus, setContactStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [contactMsg, setContactMsg] = useState('');

  if (page === 'pricing') {
    const freeQuotes = settings?.freePlanQuoteLimit ?? 15;
    const freeTeam = settings?.freePlanTeamLimit ?? 1;
    const freeBiz = settings?.freePlanBusinessLimit ?? 1;
    const premQuotes = settings?.premiumPlanQuoteLimit ?? 10000;
    const premTeam = settings?.premiumPlanTeamLimit ?? 25;

    const comparisonRows = [
      { feature: 'Quotation Creation & Live Preview', free: `Up to ${freeQuotes} saved quotes`, premium: `Up to ${premQuotes.toLocaleString()} quotes` },
      { feature: 'Quotation Templates & Color Themes', free: 'Classic & Modern layouts', premium: 'All 4 templates + custom branding' },
      { feature: 'Customer & Product Catalog', free: 'Included', premium: 'Included + Bulk CSV Import/Export' },
      { feature: 'PDF Downloads & Print Export', free: 'Unlimited A4 PDFs', premium: 'Unlimited A4 PDFs' },
      { feature: 'GST Calculations (CGST/SGST/IGST)', free: 'Included', premium: 'Included + GSTIN Format Verification' },
      { feature: 'Quotation Tracking & Online Approval', free: 'Basic share link', premium: 'Full view tracking & audit trail' },
      { feature: 'Automated Follow-up & Recurring Quotes', free: 'Not included', premium: 'Included' },
      { feature: 'Team Members & Role Permissions', free: `${freeTeam} user`, premium: `Up to ${premTeam} team members` },
      { feature: 'Business Profiles', free: `${freeBiz} business`, premium: 'Multi-business support' },
      { feature: 'Reports, Analytics & AI Insights', free: 'Summary KPIs', premium: 'Full charts + Gemini AI Insights' },
    ];

    return (
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#7138D8] uppercase">
              Plans & Entitlements
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold text-[#111827] sm:text-4xl">
              Simple Plans Configurable for Every Stage
            </h1>
            <p className="mt-3 text-base text-[#64748B]">
              Plan limits below reflect the live configuration managed in the platform Admin
              Dashboard. Custom commercial pricing is configured by your workspace administrator.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* Free Plan */}
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-8 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-[#64748B] uppercase">For Freelancers & Solo Founders</p>
                <h2 className="mt-2 font-display text-2xl font-bold text-[#111827]">Free Plan</h2>
                <p className="mt-2 text-sm text-[#64748B]">
                  Essential quotation creation, customer details, GST math, and instant PDF exports.
                </p>
                <p className="mt-5 font-display text-3xl font-bold text-[#111827]">₹0 <span className="text-sm font-normal text-[#64748B]">/ forever free tier</span></p>
                <ul className="mt-6 space-y-3 border-t border-[#E5E7EB] pt-6 text-sm text-[#111827]">
                  {[
                    'Basic quotation creation & numbering',
                    'Standard professional templates',
                    'Customer directory & billing details',
                    'Instant print-ready PDF downloads',
                    `Up to ${freeQuotes} saved quotations (${freeBiz} business, ${freeTeam} user)`,
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 text-[#7138D8]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="mt-8 w-full rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] py-3 text-sm font-semibold text-[#111827] hover:bg-slate-100"
              >
                Start Free Account
              </button>
            </div>

            {/* Premium Plan */}
            <div className="rounded-2xl border-2 border-[#7138D8] bg-white p-8 flex flex-col justify-between shadow-sm">
              <div>
                <p className="text-xs font-semibold text-[#7138D8] uppercase">For Scaling Teams & Businesses</p>
                <h2 className="mt-2 font-display text-2xl font-bold text-[#111827]">Premium Plan</h2>
                <p className="mt-2 text-sm text-[#64748B]">
                  Full-scale business documentation, multi-business collaboration, recurring quotes, and analytics.
                </p>
                <p className="mt-5 font-display text-2xl font-bold text-[#111827]">
                  Custom / Admin-Managed
                </p>
                <ul className="mt-6 space-y-3 border-t border-[#E5E7EB] pt-6 text-sm text-[#111827]">
                  {[
                    'All 4 customisable templates & brand colors',
                    'Live view tracking, revisions & audit logs',
                    'Recurring quotations & bulk generation',
                    `Up to ${premTeam} team members & multi-business`,
                    'Full revenue analytics & Gemini AI insights',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 text-[#7138D8]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="mt-8 w-full rounded-lg bg-[#7138D8] py-3 text-sm font-semibold text-white hover:bg-[#5E2AB8]"
              >
                Create Account & Request Upgrade
              </button>
            </div>
          </div>

          {/* Feature Comparison Matrix */}
          <div className="mt-14 overflow-x-auto rounded-2xl border border-[#E5E7EB]">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8FAFC] border-b border-[#E5E7EB]">
                <tr>
                  <th className="px-6 py-4 font-display font-semibold text-[#111827]">Capability</th>
                  <th className="px-6 py-4 font-display font-semibold text-[#111827]">Free Plan</th>
                  <th className="px-6 py-4 font-display font-semibold text-[#7138D8]">Premium Plan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {comparisonRows.map((row) => (
                  <tr key={row.feature} className="hover:bg-[#F8FAFC]/60">
                    <td className="px-6 py-3.5 font-medium text-[#111827]">{row.feature}</td>
                    <td className="px-6 py-3.5 text-[#64748B]">{row.free}</td>
                    <td className="px-6 py-3.5 font-medium text-[#111827]">{row.premium}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    );
  }

  if (page === 'resources') {
    const filtered = RESOURCE_ARTICLES.filter((a) => {
      const catOk = resourceCategory === 'All' || a.category === resourceCategory;
      const q = resourceQuery.trim().toLowerCase();
      const qOk = !q || a.title.toLowerCase().includes(q) || a.summary.toLowerCase().includes(q);
      return catOk && qOk;
    });

    const handleDownloadTemplatePdf = (article: ResourceArticle) => {
      const sample = createEmptyQuotation({
        quoteNumber: 'SAMPLE-2026-001',
        subject: article.title,
        notes: `Sample reference document generated from Refrens Resource Guide: ${article.title}`,
      });
      generateQuotationPdf(sample, article.title.toUpperCase().slice(0, 22));
    };

    return (
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#7138D8] uppercase">
                Resources & Documentation Library
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold text-[#111827] sm:text-4xl">
                Formats, Templates & GST Guides
              </h1>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  value={resourceQuery}
                  onChange={(e) => {
                    setResourceQuery(e.target.value);
                    setActiveArticle(null);
                  }}
                  placeholder="Search formats or GST guides..."
                  className="w-full rounded-lg border border-[#E5E7EB] bg-white pl-9 pr-4 py-2 text-sm focus:border-[#7138D8] focus:outline-none sm:w-64"
                />
              </div>
              <div className="flex items-center gap-1 rounded-lg bg-[#F8FAFC] p-1 border border-[#E5E7EB]">
                {(['All', 'Formats', 'Templates', 'Guides'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setResourceCategory(cat);
                      setActiveArticle(null);
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      resourceCategory === cat
                        ? 'bg-white text-[#111827] shadow-sm'
                        : 'text-[#64748B] hover:text-[#111827]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {activeArticle ? (
            <div className="mt-10 rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-8">
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="text-sm font-semibold text-[#7138D8] hover:underline"
              >
                ← Back to all resources
              </button>
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                <span>{activeArticle.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activeArticle.readTime}</span>
              </div>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#111827]">
                {activeArticle.title}
              </h2>
              <p className="mt-3 text-base text-[#64748B]">{activeArticle.summary}</p>

              <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="lg:col-span-8 space-y-6">
                  <div className="aspect-[16/9] w-full overflow-hidden rounded-xl border border-[#E5E7EB] bg-slate-100">
                    <img
                      src={activeArticle.image}
                      alt={activeArticle.imageAlt}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  {activeArticle.sections.map((s) => (
                    <div key={s.heading} className="rounded-xl border border-[#E5E7EB] bg-white p-6">
                      <h3 className="font-display text-lg font-bold text-[#111827]">{s.heading}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{s.body}</p>
                    </div>
                  ))}
                </div>
                <div className="lg:col-span-4 space-y-4">
                  <div className="rounded-xl border border-[#E5E7EB] bg-white p-6">
                    <h3 className="font-display text-sm font-bold text-[#111827] uppercase">
                      Essential Checklist
                    </h3>
                    <ul className="mt-3 space-y-2 text-sm text-[#111827]">
                      {activeArticle.checklist.map((c) => (
                        <li key={c} className="flex items-center gap-2">
                          <Check className="h-4 w-4 text-[#7138D8]" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-6 space-y-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          onLaunchGenerator({
                            subject: activeArticle.title,
                            docType: activeArticle.launchDocType,
                          })
                        }
                        className="w-full rounded-lg bg-[#7138D8] py-2.5 text-sm font-semibold text-white hover:bg-[#5E2AB8]"
                      >
                        Use Format in Generator
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadTemplatePdf(activeArticle)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#E5E7EB] bg-white py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#F8FAFC]"
                      >
                        <Download className="h-4 w-4" />
                        Download Sample PDF
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-12 text-center">
              <p className="font-display text-lg font-bold text-[#111827]">
                No guides match &ldquo;{resourceQuery}&rdquo;
              </p>
              <p className="mt-1 text-sm text-[#64748B]">
                Try clearing your search or switching back to all resource categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setResourceQuery('');
                  setResourceCategory('All');
                }}
                className="mt-5 rounded-lg bg-[#7138D8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5E2AB8]"
              >
                Reset Search & Filters
              </button>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((art) => (
                <div
                  key={art.slug}
                  className="flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-white p-5 hover:border-[#7138D8]/40 hover:shadow-sm transition-all"
                >
                  <div>
                    <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-[#E5E7EB] bg-slate-100">
                      <img
                        src={art.image}
                        alt={art.imageAlt}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="mt-4 flex items-center gap-2 text-xs text-[#64748B]">
                      <span>{art.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{art.readTime}</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-[#111827]">
                      {art.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#64748B]">{art.summary}</p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-[#E5E7EB] pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveArticle(art);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7138D8] hover:underline"
                    >
                      <BookOpen className="h-4 w-4" />
                      Read Guide
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadTemplatePdf(art)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                    >
                      <Download className="h-3.5 w-3.5" /> Sample PDF
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  if (page === 'faq') {
    const filteredFaqs = FAQ_ITEMS.filter(
      (f) =>
        !faqQuery.trim() ||
        f.q.toLowerCase().includes(faqQuery.toLowerCase()) ||
        f.a.toLowerCase().includes(faqQuery.toLowerCase())
    );

    return (
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-wider text-[#7138D8] uppercase">
            Frequently Asked Questions
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#111827] sm:text-4xl">
            Everything You Need to Know About Refrens
          </h1>

          <div className="mt-6 relative">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={faqQuery}
              onChange={(e) => setFaqQuery(e.target.value)}
              placeholder="Search 15 quotation & invoicing questions..."
              className="w-full rounded-lg border border-[#E5E7EB] pl-10 pr-4 py-2.5 text-sm focus:border-[#7138D8] focus:outline-none"
            />
          </div>

          {filteredFaqs.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-10 text-center">
              <p className="font-display text-base font-bold text-[#111827]">
                No questions match &ldquo;{faqQuery}&rdquo;
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setFaqQuery('')}
                  className="rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-slate-50"
                >
                  Show All FAQs
                </button>
                <button
                  type="button"
                  onClick={onNavigateContact}
                  className="rounded-lg bg-[#7138D8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5E2AB8]"
                >
                  Ask Support Team
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-8 divide-y divide-[#E5E7EB] rounded-2xl border border-[#E5E7EB] bg-white">
              {filteredFaqs.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={item.q} className="p-5">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 text-left"
                    >
                      <span className="font-display text-base font-semibold text-[#111827]">
                        {idx + 1}. {item.q}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-sm leading-relaxed text-[#64748B]">{item.a}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    );
  }

  if (page === 'privacy') {
    return (
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7138D8] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Homepage
          </button>
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#7138D8] uppercase">Legal & Privacy</p>
            <h1 className="mt-2 font-display text-3xl font-bold text-[#111827]">Privacy Policy</h1>
            <p className="mt-2 text-sm text-[#64748B]">
              Effective 2026 · Refrens Business Documentation Platform
            </p>
          </div>
          <div className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-6 sm:p-8 text-sm leading-relaxed text-[#111827]">
            <div>
              <h2 className="font-display text-base font-bold">1. Business & Quotation Information</h2>
              <p className="mt-1 text-[#64748B]">
                Information entered into your business profile, customer directory, quotations, and invoices—including company names, GSTINs, billing addresses, and line items—is stored strictly to generate, persist, and share your business documents.
              </p>
            </div>
            <div>
              <h2 className="font-display text-base font-bold">2. Shared Quotation Links</h2>
              <p className="mt-1 text-[#64748B]">
                Only documents explicitly shared via a generated quotation link are accessible externally via their unique token URL. You may archive or update quotation status at any time from your workspace dashboard.
              </p>
            </div>
            <div>
              <h2 className="font-display text-base font-bold">3. Account Security & Support</h2>
              <p className="mt-1 text-[#64748B]">
                Passwords are stored using salted cryptographic hashing, and active sessions use HTTP-only cookies. For data deletion or workspace questions, reach out via our Support page.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onNavigateContact}
              className="rounded-lg bg-[#7138D8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5E2AB8]"
            >
              Contact Support
            </button>
            <button
              type="button"
              onClick={() => onLaunchGenerator()}
              className="rounded-lg border border-[#E5E7EB] px-5 py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#F8FAFC]"
            >
              Open Quotation Generator
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (page === 'terms') {
    return (
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7138D8] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Homepage
          </button>
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#7138D8] uppercase">Legal & Compliance</p>
            <h1 className="mt-2 font-display text-3xl font-bold text-[#111827]">Terms and Conditions</h1>
            <p className="mt-2 text-sm text-[#64748B]">
              Effective 2026 · Refrens Business Documentation Platform
            </p>
          </div>
          <div className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-6 sm:p-8 text-sm leading-relaxed text-[#111827]">
            <div>
              <h2 className="font-display text-base font-bold">1. Platform Usage</h2>
              <p className="mt-1 text-[#64748B]">
                Refrens provides tools for generating quotations, estimates, proforma invoices, tax invoices, purchase orders, and customer records. Users are responsible for verifying applicable GST rates, HSN/SAC classifications, and commercial terms prior to issuing final documents.
              </p>
            </div>
            <div>
              <h2 className="font-display text-base font-bold">2. Workspace Plans & Limits</h2>
              <p className="mt-1 text-[#64748B]">
                Free and Premium workspace quotas (saved quotations, team seats, and business profiles) apply as configured in platform settings and displayed on the Pricing page.
              </p>
            </div>
            <div>
              <h2 className="font-display text-base font-bold">3. Document Ownership</h2>
              <p className="mt-1 text-[#64748B]">
                You retain full ownership of all PDFs, customer directories, product catalogs, and quotation records created inside your Refrens account and may export your records at any time.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onNavigateContact}
              className="rounded-lg bg-[#7138D8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5E2AB8]"
            >
              Contact Support
            </button>
            <button
              type="button"
              onClick={() => onLaunchGenerator()}
              className="rounded-lg border border-[#E5E7EB] px-5 py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#F8FAFC]"
            >
              Open Quotation Generator
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Contact / Support Page
  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactStatus('sending');
    setContactMsg('');
    try {
      const res = await fetch('/api/public/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setContactStatus('error');
        setContactMsg(data.error || 'Failed to submit request.');
      } else {
        setContactStatus('sent');
        setContactMsg(data.message || 'Support request submitted.');
        setContactForm({ name: '', email: '', company: '', subject: '', message: '' });
      }
    } catch {
      setContactStatus('error');
      setContactMsg('Network error. Please try again.');
    }
  };

  return (
    <section className="py-16 bg-white">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold tracking-wider text-[#7138D8] uppercase">
              Contact & Support
            </p>
            <h1 className="font-display text-3xl font-bold text-[#111827]">
              Talk With Our Business Support Team
            </h1>
            <p className="text-sm leading-relaxed text-[#64748B]">
              Have questions about GST quotation formatting, team seat plans, or custom business
              onboarding? Send a message directly to our team.
            </p>
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-5 space-y-3 text-sm">
              <div className="flex items-center gap-2.5 text-[#111827]">
                <Mail className="h-4 w-4 text-[#7138D8]" />
                <span>support@refrens-platform.example</span>
              </div>
              <p className="text-xs text-[#64748B]">
                All submissions are logged in the platform Admin Support Inbox for prompt review.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleContactSubmit}
            className="lg:col-span-7 rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-8 space-y-4"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#111827]">Your Name</label>
                <input
                  type="text"
                  required
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2.5 text-sm focus:border-[#7138D8] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111827]">Business Email</label>
                <input
                  type="email"
                  required
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2.5 text-sm focus:border-[#7138D8] focus:outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#111827]">Company Name</label>
                <input
                  type="text"
                  value={contactForm.company}
                  onChange={(e) => setContactForm({ ...contactForm, company: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2.5 text-sm focus:border-[#7138D8] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111827]">Subject</label>
                <input
                  type="text"
                  required
                  value={contactForm.subject}
                  onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2.5 text-sm focus:border-[#7138D8] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111827]">Message</label>
              <textarea
                rows={4}
                required
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2.5 text-sm focus:border-[#7138D8] focus:outline-none"
              />
            </div>

            {contactMsg && (
              <p
                className={`text-sm font-medium ${
                  contactStatus === 'sent' ? 'text-emerald-700' : 'text-red-600'
                }`}
              >
                {contactMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={contactStatus === 'sending'}
              className="inline-flex items-center gap-2 rounded-lg bg-[#7138D8] px-6 py-3 text-sm font-semibold text-white hover:bg-[#5E2AB8] disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {contactStatus === 'sending' ? 'Submitting...' : 'Submit Support Request'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
