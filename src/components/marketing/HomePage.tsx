import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Building2,
  Calculator,
  Check,
  ClipboardList,
  Eye,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Layers,
  Package,
  Receipt,
  ShieldCheck,
  Star,
  Users,
  X,
} from 'lucide-react';
import {
  DOCUMENT_SHOWCASE,
  INDUSTRY_SOLUTIONS,
  SAMPLE_TESTIMONIALS,
  SERVICES,
  WORKFLOW_STEPS,
  type DocumentShowcaseItem,
  type IndustrySolution,
  type ServiceItem,
} from '../../data/marketingContent';
import type { PublicPage } from './Navbar';

interface LiveStats {
  quotationsCreated: number;
  invoicesGenerated: number;
  businessesRegistered: number;
  customersSupported: number;
}

interface HomePageProps {
  liveStats: LiveStats;
  isAuthenticated: boolean;
  onLaunchGenerator: (prefill?: { subject?: string; itemName?: string; hsnSac?: string; docType?: string }) => void;
  onOpenServiceModule: (
    targetView: 'generator' | 'documents' | 'customers' | 'analytics' | 'settings',
    prefill?: { subject?: string; docType?: string }
  ) => void;
  onNavigatePage: (page: PublicPage, sectionId?: string) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenResourceSlug: (slug: string) => void;
}

const SERVICE_ICONS: Record<string, React.ReactNode> = {
  'quotation-generator': <FileText className="h-5 w-5 text-[#7138D8]" />,
  'invoice-generator': <Receipt className="h-5 w-5 text-[#2563EB]" />,
  'gst-tax-management': <Calculator className="h-5 w-5 text-[#7138D8]" />,
  'customer-management': <Users className="h-5 w-5 text-[#2563EB]" />,
  'product-service-management': <Package className="h-5 w-5 text-[#7138D8]" />,
  'quotation-tracking': <Eye className="h-5 w-5 text-[#2563EB]" />,
  'purchase-order-management': <ClipboardList className="h-5 w-5 text-[#7138D8]" />,
  'expense-management': <FileSpreadsheet className="h-5 w-5 text-[#2563EB]" />,
  'reports-analytics': <BarChart3 className="h-5 w-5 text-[#7138D8]" />,
  'team-collaboration': <Building2 className="h-5 w-5 text-[#2563EB]" />,
};

export const HomePage: React.FC<HomePageProps> = ({
  liveStats,
  isAuthenticated,
  onLaunchGenerator,
  onOpenServiceModule,
  onNavigatePage,
  onOpenAuth,
  onOpenResourceSlug,
}) => {
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [selectedIndustry, setSelectedIndustry] = useState<IndustrySolution>(INDUSTRY_SOLUTIONS[0]);
  const [selectedDocPreview, setSelectedDocPreview] = useState<DocumentShowcaseItem | null>(null);

  const primaryServices = SERVICES.filter((s) => s.category === 'primary');
  const extendedServices = SERVICES.filter((s) => s.category === 'extended');
  const featuredDocs = DOCUMENT_SHOWCASE.filter((d) => d.featured);
  const secondaryDocs = DOCUMENT_SHOWCASE.filter((d) => !d.featured);

  const industrySectors = [
    'Creative & Digital Agencies',
    'IT & Software Firms',
    'Interior & Architecture Studios',
    'Construction Contractors',
    'Manufacturing Units',
    'B2B Wholesale Suppliers',
  ];

  return (
    <div id="top" className="scroll-mt-20 bg-white text-[#111827]">
      {/* SECTION 2: HERO */}
      <section className="relative overflow-hidden border-b border-[#E5E7EB] bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-semibold tracking-wider text-[#7138D8] uppercase">
                Welcome to Refrens
              </p>
              <h1
                className="font-display text-4xl font-extrabold tracking-tight text-[#111827] sm:text-5xl lg:text-[52px] lg:leading-[1.1]"
                style={{ textWrap: 'balance' }}
              >
                Create Professional Quotations. Grow Your Business.
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-[#64748B] sm:text-lg">
                Simplify your business documentation with Refrens. Create professional quotations,
                manage customer information, calculate taxes, and convert approved quotations into
                invoices with an easy-to-use business platform.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onLaunchGenerator()}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#7138D8] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#5E2AB8]"
                >
                  Create Free Quotation
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigatePage('home', 'services')}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#E5E7EB] bg-white px-6 py-3.5 text-sm font-semibold text-[#111827] transition-colors hover:bg-[#F8FAFC]"
                >
                  Explore Features
                </button>
              </div>

              {/* Trust Indicators (clean unboxed text with separators) */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 text-sm text-[#64748B]">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-[#7138D8]" /> Easy Document Creation
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-[#7138D8]" /> Smart Business Management
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-[#7138D8]" /> Professional Quotation Templates
                </span>
              </div>
            </div>

            {/* Right Visual Composition */}
            <div className="lg:col-span-6">
              <div className="relative rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-3 shadow-sm">
                <div className="grid grid-cols-12 gap-3">
                  <div className="col-span-12 sm:col-span-8 relative aspect-[16/11] w-full overflow-hidden rounded-xl bg-slate-100">
                    <img
                      src="/src/assets/images/hero_quotation_workspace_1797411422218.jpg"
                      alt="Business owner desk with laptop displaying Refrens quotation dashboard and printed quotation sheet"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="col-span-12 sm:col-span-4 grid grid-cols-2 sm:grid-cols-1 gap-3">
                    <div className="relative aspect-[4/3] sm:aspect-auto sm:h-full overflow-hidden rounded-xl bg-slate-100 border border-[#E5E7EB]">
                      <img
                        src="/assets/aistudio/pexels-kindelmedia-7688189_d4e33a74.jpg"
                        alt="Team reviewing printed company invoice sheet with unit prices and tax totals"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="relative aspect-[4/3] sm:aspect-auto sm:h-full overflow-hidden rounded-xl bg-slate-100 border border-[#E5E7EB]">
                      <img
                        src="/assets/aistudio/pexels-towfiqu-barbhuiya-3440682-14647295_2b926f7c.jpg"
                        alt="Close-up of printed GST tax percentage and payment summary"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                {/* Floating Quotation Summary Card */}
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
                    <div className="flex items-center justify-between text-xs text-[#64748B]">
                      <span>Quotation Preview</span>
                      <span className="font-mono font-medium text-[#7138D8]">QT-2026-001</span>
                    </div>
                    <p className="mt-1 font-display text-sm font-semibold text-[#111827]">
                      Studio Veda Interiors
                    </p>
                    <div className="mt-2 flex items-baseline justify-between border-t border-[#E5E7EB] pt-2">
                      <span className="text-xs text-[#64748B]">Incl. 18% GST</span>
                      <span className="font-mono text-base font-bold tabular-nums text-[#111827]">
                        ₹1,21,540.00
                      </span>
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-xs text-[#64748B]">
                      <span>Tax & Conversion</span>
                      <span className="font-medium text-emerald-700">GST Ready</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                      Auto-calculates CGST, SGST, IGST & converts to invoice in 1 click.
                    </p>
                    <button
                      type="button"
                      onClick={() => onLaunchGenerator()}
                      className="mt-2 text-left text-xs font-semibold text-[#2563EB] hover:underline"
                    >
                      Try live editor →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: TRUSTED BY BUSINESSES */}
      <section className="border-b border-[#E5E7EB] bg-[#F8FAFC] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-md">
              <p className="text-xs font-semibold tracking-wider text-[#7138D8] uppercase">
                Trusted by Businesses
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#111827]">
                Helping Businesses Work Smarter
              </h2>
              <p className="mt-1 text-sm text-[#64748B]">
                A smarter way to create business documents, organise customer information, and manage
                daily operations.
              </p>
            </div>
            <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3 lg:w-auto">
              {industrySectors.map((sector) => (
                <div
                  key={sector}
                  className="flex items-center justify-center rounded-lg border border-[#E5E7EB] bg-white px-4 py-3 text-center text-xs font-medium text-[#64748B]"
                >
                  {sector}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: OUR SERVICES */}
      <section id="services" className="scroll-mt-20 py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#7138D8] uppercase">
              Our Services
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl">
              Smart Solutions for Every Business Need
            </h2>
            <p className="mt-3 text-base text-[#64748B]">
              Explore powerful business tools designed to simplify quotation creation, invoicing,
              customer management, and financial documentation.
            </p>
          </div>

          {/* Primary 4-Card Row */}
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {primaryServices.map((srv) => (
              <div
                key={srv.id}
                className="flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#7138D8]/40 hover:shadow-md"
              >
                <div>
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-[#E5E7EB] bg-slate-100">
                    <img
                      src={srv.image}
                      alt={srv.imageAlt}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F8FAFC] border border-[#E5E7EB]">
                      {SERVICE_ICONS[srv.id]}
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#111827]">{srv.title}</h3>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#64748B]">{srv.summary}</p>
                  <ul className="mt-4 space-y-1.5 border-t border-[#E5E7EB] pt-4 text-xs text-[#64748B]">
                    {srv.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#7138D8]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedService(srv)}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#7138D8] hover:text-[#5E2AB8]"
                >
                  Learn More <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Additional 6 Services */}
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {extendedServices.map((srv) => (
              <div
                key={srv.id}
                className="flex items-start gap-4 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-5 transition-colors hover:bg-white hover:border-[#7138D8]/40"
              >
                <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-[#E5E7EB] bg-slate-100">
                  <img
                    src={srv.image}
                    alt={srv.imageAlt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="shrink-0">{SERVICE_ICONS[srv.id]}</span>
                    <h3 className="font-display text-base font-bold text-[#111827] truncate">{srv.title}</h3>
                  </div>
                  <p className="mt-1 text-sm text-[#64748B]">{srv.summary}</p>
                  <button
                    type="button"
                    onClick={() => setSelectedService(srv)}
                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    Learn More <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5 & 6: ABOUT US + PLATFORM ACHIEVEMENTS */}
      <section id="about" className="scroll-mt-20 border-y border-[#E5E7EB] bg-[#F8FAFC] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
            {/* Image Side */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="flex-1 overflow-hidden rounded-2xl border border-[#E5E7EB] bg-slate-100">
                <img
                  src="/assets/aistudio/pexels-fauxels-3184311_0106e195.jpg"
                  alt="Cross-functional team collaborating around profitability, retention, and customer service charts"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover min-h-[220px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="aspect-[16/10] overflow-hidden rounded-xl border border-[#E5E7EB] bg-slate-100">
                  <img
                    src="/src/assets/images/about_business_meeting_1797411422749.jpg"
                    alt="Refrens team and business founders reviewing financial proposals together"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="aspect-[16/10] overflow-hidden rounded-xl border border-[#E5E7EB] bg-slate-100">
                  <img
                    src="/assets/aistudio/pexels-rdne-7948058_a70ee8ba.jpg"
                    alt="Financial quarterly sales charts and business analytics documents"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Copy + Vision/Mission/Values */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#7138D8] uppercase">
                  About Refrens
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111827]">
                  More Than Just a Quotation Generator
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#64748B]">
                  Refrens is a business management platform designed to simplify the way businesses
                  create documents, manage customers, and handle financial operations. From creating
                  professional quotations to managing invoices and tracking business activity,
                  Refrens helps teams reduce repetitive work and improve operational clarity.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
                  <h3 className="font-display text-sm font-bold text-[#111827]">Our Vision</h3>
                  <p className="mt-1.5 text-sm text-[#64748B]">
                    To make business management simpler and more accessible for businesses of every
                    size.
                  </p>
                </div>
                <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
                  <h3 className="font-display text-sm font-bold text-[#111827]">Our Mission</h3>
                  <p className="mt-1.5 text-sm text-[#64748B]">
                    To provide reliable, intelligent, and easy-to-use business tools that simplify
                    documentation and support growth.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
                <h3 className="font-display text-sm font-bold text-[#111827]">Our Core Values</h3>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#64748B]">
                  <span>Innovation</span>
                  <span aria-hidden="true">·</span>
                  <span>Simplicity</span>
                  <span aria-hidden="true">·</span>
                  <span>Reliability</span>
                  <span aria-hidden="true">·</span>
                  <span>Transparency</span>
                  <span aria-hidden="true">·</span>
                  <span>Customer success</span>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 6: PLATFORM ACHIEVEMENTS (Database-Driven Metrics) */}
          <div className="mt-14 rounded-2xl border border-[#E5E7EB] bg-white p-8">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end border-b border-[#E5E7EB] pb-5">
              <div>
                <h3 className="font-display text-xl font-bold text-[#111827]">
                  Live Platform Activity
                </h3>
                <p className="text-sm text-[#64748B]">
                  Real-time document counts stored in the active Refrens database.
                </p>
              </div>
              <span className="text-xs text-[#64748B]">Database-driven metrics</span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-6 lg:grid-cols-4">
              <div>
                <p className="font-mono text-3xl font-bold tabular-nums text-[#7138D8]">
                  {liveStats.quotationsCreated}
                </p>
                <p className="mt-1 text-sm font-medium text-[#111827]">Quotations Created</p>
                <p className="text-xs text-[#64748B]">Active quotes in database</p>
              </div>
              <div>
                <p className="font-mono text-3xl font-bold tabular-nums text-[#2563EB]">
                  {liveStats.invoicesGenerated}
                </p>
                <p className="mt-1 text-sm font-medium text-[#111827]">Invoices & Docs Generated</p>
                <p className="text-xs text-[#64748B]">Converted & standalone records</p>
              </div>
              <div>
                <p className="font-mono text-3xl font-bold tabular-nums text-[#111827]">
                  {liveStats.businessesRegistered}
                </p>
                <p className="mt-1 text-sm font-medium text-[#111827]">Businesses Registered</p>
                <p className="text-xs text-[#64748B]">Active workspaces</p>
              </div>
              <div>
                <p className="font-mono text-3xl font-bold tabular-nums text-[#111827]">
                  {liveStats.customersSupported}
                </p>
                <p className="mt-1 text-sm font-medium text-[#111827]">Customers Supported</p>
                <p className="text-xs text-[#64748B]">Stored client profiles</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: HOW REFRENS WORKS */}
      <section id="workflow" className="scroll-mt-20 py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#7138D8] uppercase">
              Simple Workflow
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl">
              Create and Manage Quotations in Simple Steps
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-[#E5E7EB] bg-white p-5 transition-colors hover:border-[#7138D8]/40"
              >
                <span className="font-mono text-sm font-bold text-[#7138D8]">{item.step}.</span>
                <h3 className="mt-2 font-display text-base font-bold text-[#111827]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: BUSINESS SOLUTIONS (10 Industries) */}
      <section id="solutions" className="scroll-mt-20 border-y border-[#E5E7EB] bg-[#F8FAFC] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#7138D8] uppercase">
                Business Solutions
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111827]">
                Designed for Every Type of Business
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#64748B]">
              Select your industry to see how teams structure quotations, HSN/SAC codes, and client
              conversions in Refrens.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Industry Selector List */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-2.5">
              {INDUSTRY_SOLUTIONS.map((ind) => {
                const active = selectedIndustry.id === ind.id;
                return (
                  <button
                    key={ind.id}
                    type="button"
                    onClick={() => setSelectedIndustry(ind)}
                    className={`rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors ${
                      active
                        ? 'border-[#7138D8] bg-[#7138D8] text-white'
                        : 'border-[#E5E7EB] bg-white text-[#111827] hover:border-[#7138D8]/40'
                    }`}
                  >
                    {ind.industry}
                  </button>
                );
              })}
            </div>

            {/* Active Industry Detail Panel */}
            <div className="lg:col-span-7 rounded-2xl border border-[#E5E7EB] bg-white p-8 flex flex-col justify-between">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-12 sm:items-start">
                <div className="sm:col-span-7">
                  <p className="text-xs font-semibold text-[#2563EB] uppercase">
                    {selectedIndustry.industry}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-bold text-[#111827]">
                    {selectedIndustry.headline}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
                    {selectedIndustry.benefit}
                  </p>
                </div>
                <div className="sm:col-span-5 aspect-[4/3] overflow-hidden rounded-xl border border-[#E5E7EB] bg-slate-100">
                  <img
                    src={selectedIndustry.image}
                    alt={selectedIndustry.imageAlt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-[#64748B]">Typical Quotation Line Item</p>
                  <p className="mt-1 text-sm font-semibold text-[#111827]">
                    {selectedIndustry.sampleItem}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B]">Suggested HSN / SAC Code</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#7138D8]">
                    {selectedIndustry.hsnSac}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() =>
                    onLaunchGenerator({
                      subject: `${selectedIndustry.industry} Proposal`,
                      itemName: selectedIndustry.sampleItem,
                      hsnSac: selectedIndustry.hsnSac,
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-lg bg-[#7138D8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5E2AB8]"
                >
                  Create {selectedIndustry.industry} Quotation
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9: DOCUMENT SHOWCASE */}
      <section id="documents" className="scroll-mt-20 py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#7138D8] uppercase">
              Our Documents
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl">
              Professional Documents for Every Business Need
            </h2>
            <p className="mt-3 text-base text-[#64748B]">
              Create standalone business documents or convert accepted quotations directly into tax
              invoices, proforma bills, and fulfillment orders.
            </p>
          </div>

          {/* 4 Featured Document Cards with Real Business Imagery & Mini-Document Previews */}
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {featuredDocs.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-white p-5 transition-all hover:border-[#7138D8]/40 hover:shadow-md"
              >
                <div>
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-[#E5E7EB] bg-slate-100">
                    <img
                      src={doc.image}
                      alt={doc.imageAlt}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  {/* Realistic Mini Document Preview */}
                  <div className="mt-3 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-3">
                    <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-2">
                      <span className="font-display text-[11px] font-bold text-[#7138D8] uppercase">
                        {doc.title}
                      </span>
                      <span className="font-mono text-[10px] text-[#64748B]">{doc.code}</span>
                    </div>
                    <div className="mt-2 space-y-1 text-[10px] text-[#64748B]">
                      {doc.keyFields.map((kf) => (
                        <div key={kf} className="flex items-center justify-between">
                          <span>{kf}</span>
                          <span className="h-1.5 w-10 rounded bg-slate-200" />
                        </div>
                      ))}
                    </div>
                  </div>

                  <h3 className="mt-4 font-display text-lg font-bold text-[#111827]">
                    {doc.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#64748B]">{doc.summary}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedDocPreview(doc)}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline"
                >
                  Explore Format <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {/* 6 Additional Document Types */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {secondaryDocs.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-5 py-4"
              >
                <div>
                  <h4 className="font-display text-sm font-bold text-[#111827]">{doc.title}</h4>
                  <p className="mt-0.5 text-xs text-[#64748B]">{doc.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDocPreview(doc)}
                  className="ml-4 shrink-0 text-xs font-semibold text-[#7138D8] hover:underline whitespace-nowrap"
                >
                  Explore Format
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 10: TESTIMONIALS */}
      <section className="border-y border-[#E5E7EB] bg-[#F8FAFC] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#7138D8] uppercase">
                Testimonials
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111827]">
                What Our Customers Say
              </h2>
            </div>
            <p className="text-xs text-[#64748B]">
              Sample customer stories representing target business workflows
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {SAMPLE_TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-white p-6"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-500" aria-label={`${t.rating} out of 5 stars`}>
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#111827]">"{t.quote}"</p>
                </div>

                <div className="mt-6 flex items-center gap-3 border-t border-[#E5E7EB] pt-4">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    referrerPolicy="no-referrer"
                    className="h-11 w-11 rounded-full object-cover border border-[#E5E7EB]"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold text-[#111827]">{t.name}</p>
                    <p className="truncate text-xs text-[#64748B]">
                      {t.designation} · {t.company}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 11: DARK NAVY CALL TO ACTION */}
      <section className="bg-[#111827] py-20 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Ready to Simplify Your Business?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-300">
            Start creating professional quotations, manage your documents, and grow your business
            with smarter tools.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#7138D8] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#5E2AB8]"
            >
              Create Your Free Account
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage('contact')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-transparent px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Contact Us
            </button>
          </div>
        </div>
      </section>

      {/* SERVICE LEARN MORE MODAL */}
      {selectedService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F8FAFC]">
                  {SERVICE_ICONS[selectedService.id]}
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#111827]">
                    {selectedService.title}
                  </h3>
                  <p className="text-xs text-[#64748B]">Refrens Business Module</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8FAFC]"
                aria-label="Close service details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 aspect-[16/9] w-full overflow-hidden rounded-xl border border-[#E5E7EB] bg-slate-100">
              <img
                src={selectedService.image}
                alt={selectedService.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#64748B]">{selectedService.summary}</p>
            <div className="mt-5 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4">
              <p className="text-xs font-semibold text-[#111827] uppercase">Included Capabilities</p>
              <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {selectedService.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-[#111827]">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#7138D8]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="rounded-lg border border-[#E5E7EB] px-4 py-2 text-sm font-medium text-[#111827]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = selectedService.targetView;
                  const title = selectedService.title;
                  setSelectedService(null);
                  onOpenServiceModule(target, {
                    subject: title,
                    docType: target === 'documents' ? 'gst_invoice' : undefined,
                  });
                }}
                className="rounded-lg bg-[#7138D8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5E2AB8]"
              >
                {isAuthenticated ? `Open ${selectedService.title}` : 'Open in Generator'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DOCUMENT FORMAT EXPLORE MODAL */}
      {selectedDocPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-xs text-[#7138D8]">{selectedDocPreview.code}</p>
                <h3 className="mt-1 font-display text-xl font-bold text-[#111827]">
                  {selectedDocPreview.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDocPreview(null)}
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8FAFC]"
                aria-label="Close format preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 aspect-[16/9] w-full overflow-hidden rounded-xl border border-[#E5E7EB] bg-slate-100">
              <img
                src={selectedDocPreview.image}
                alt={selectedDocPreview.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <p className="mt-3 text-sm text-[#64748B]">{selectedDocPreview.summary}</p>
            <div className="mt-4 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 space-y-2">
              <p className="text-xs font-semibold text-[#111827] uppercase">Format Highlights</p>
              {selectedDocPreview.keyFields.map((kf) => (
                <div key={kf} className="flex items-center gap-2 text-sm text-[#111827]">
                  <FileCheck2 className="h-4 w-4 text-[#2563EB]" />
                  <span>{kf}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  const slugMap: Record<string, string> = {
                    quotation: 'quotation-format',
                    'gst-invoice': 'invoice-format',
                    'proforma-invoice': 'proforma-invoice-format',
                    'purchase-order': 'purchase-order-format',
                    estimate: 'estimate-format',
                    'delivery-challan': 'delivery-challan-format',
                    'credit-note': 'gst-guides',
                    'debit-note': 'gst-guides',
                    'sales-order': 'business-documentation-guide',
                    'payment-receipt': 'business-documentation-guide',
                  };
                  const slug = slugMap[selectedDocPreview.id] || 'business-documentation-guide';
                  setSelectedDocPreview(null);
                  onOpenResourceSlug(slug);
                }}
                className="rounded-lg border border-[#E5E7EB] px-4 py-2 text-sm font-medium text-[#111827] hover:bg-[#F8FAFC]"
              >
                Read Format Guide
              </button>
              <button
                type="button"
                onClick={() => {
                  const dt = selectedDocPreview.docType;
                  const title = selectedDocPreview.title;
                  setSelectedDocPreview(null);
                  onLaunchGenerator({ docType: dt, subject: title });
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#7138D8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5E2AB8]"
              >
                <Layers className="h-4 w-4" />
                Create {selectedDocPreview.title}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
