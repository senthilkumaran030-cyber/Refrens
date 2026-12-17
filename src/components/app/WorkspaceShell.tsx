import React, { useState } from 'react';
import {
  BarChart3,
  FileSpreadsheet,
  FileText,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Settings,
  Shield,
  Users,
  X,
} from 'lucide-react';
import type {
  BusinessDocument,
  BusinessProfile,
  Customer,
  DocumentType,
  Lead,
  ProductItem,
  Quotation,
  QuotationStatus,
  User,
} from '../../types/refrens';
import { createEmptyQuotation } from '../../utils/calculations';
import { RefrensLogo } from '../common/RefrensLogo';
import { QuotationGenerator } from '../quotation/QuotationGenerator';
import { QuotationDashboard } from './QuotationDashboard';
import { CustomersCrmView } from './CustomersCrmView';
import { DocumentsView } from './DocumentsView';
import { AnalyticsAiView } from './AnalyticsAiView';
import { SettingsView } from './SettingsView';
import { AdminDashboard } from './AdminDashboard';

export type WorkspaceTab =
  | 'dashboard'
  | 'generator'
  | 'customers'
  | 'documents'
  | 'analytics'
  | 'settings'
  | 'admin';

interface WorkspaceShellProps {
  user: User;
  businesses: BusinessProfile[];
  activeBusiness: BusinessProfile;
  quotations: Quotation[];
  customers: Customer[];
  leads: Lead[];
  products: ProductItem[];
  documents: BusinessDocument[];
  activeTab: WorkspaceTab;
  editingQuotation: Quotation | null;
  pendingDocType?: DocumentType | null;
  onConsumedPendingDocType?: () => void;
  onChangeTab: (tab: WorkspaceTab) => void;
  onSelectBusiness: (b: BusinessProfile) => void;
  onSetEditingQuotation: (q: Quotation | null) => void;
  onSaveQuotation: (q: Quotation) => Promise<Quotation | null>;
  onBulkCreateQuotations: (base: Quotation, customerIds: number[]) => Promise<number>;
  onStatusChange: (quoteId: number, status: QuotationStatus) => void;
  onConvertQuotation: (quoteId: number, docType: DocumentType) => void;
  onRefreshAll: () => void;
  onExitToMarketing: () => void;
  onLogout: () => void;
  onUserUpdated: (u: User) => void;
}

export const WorkspaceShell: React.FC<WorkspaceShellProps> = ({
  user,
  businesses,
  activeBusiness,
  quotations,
  customers,
  leads,
  products,
  documents,
  activeTab,
  editingQuotation,
  pendingDocType,
  onConsumedPendingDocType,
  onChangeTab,
  onSelectBusiness,
  onSetEditingQuotation,
  onSaveQuotation,
  onBulkCreateQuotations,
  onStatusChange,
  onConvertQuotation,
  onRefreshAll,
  onExitToMarketing,
  onLogout,
  onUserUpdated,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems: { id: WorkspaceTab; label: string; icon: React.ReactNode; adminOnly?: boolean }[] = [
    { id: 'dashboard', label: 'Quotations', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'generator', label: 'Create Quotation', icon: <FileText className="h-4 w-4" /> },
    { id: 'customers', label: 'Customers & CRM', icon: <Users className="h-4 w-4" /> },
    { id: 'documents', label: 'Invoices & Docs', icon: <FileSpreadsheet className="h-4 w-4" /> },
    { id: 'analytics', label: 'Reports & AI', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'settings', label: 'Settings & Team', icon: <Settings className="h-4 w-4" /> },
    { id: 'admin', label: 'Admin Console', icon: <Shield className="h-4 w-4" />, adminOnly: true },
  ];

  const handleNewQuote = () => {
    onSetEditingQuotation(null);
    onChangeTab('generator');
    setSidebarOpen(false);
  };

  const handleDuplicate = (q: Quotation) => {
    const clone: Quotation = {
      ...q,
      id: undefined,
      shareToken: undefined,
      quoteNumber: `${q.quoteNumber}-COPY`,
      status: 'draft',
    };
    onSetEditingQuotation(clone);
    onChangeTab('generator');
  };

  const handleCreateQuoteForCustomer = (cust: Customer) => {
    const q = createEmptyQuotation({
      customerId: cust.id,
      customerSnapshot: {
        name: cust.name,
        companyName: cust.companyName,
        gstin: cust.gstin,
        billingAddress: cust.billingAddress,
        shippingAddress: cust.shippingAddress,
        contactPerson: cust.contactPerson,
        email: cust.email,
        phone: cust.phone,
      },
    });
    onSetEditingQuotation(q);
    onChangeTab('generator');
  };

  const handleCreateQuoteFromLead = (lead: Lead) => {
    const q = createEmptyQuotation({
      subject: `Proposal for ${lead.company || lead.name}`,
      customerSnapshot: {
        name: lead.name,
        companyName: lead.company,
        gstin: '',
        billingAddress: '',
        shippingAddress: '',
        contactPerson: lead.name,
        email: lead.email,
        phone: lead.phone,
      },
      items: [
        {
          id: 'lead-1',
          itemName: `${lead.company || lead.name} Engagement`,
          description: lead.notes || 'Converted from Sales CRM Lead',
          itemType: 'service',
          sku: '',
          hsnSac: '998314',
          qty: 1,
          unit: 'Project',
          rate: Number(lead.value || 0),
          discountType: 'percent',
          discountValue: 0,
          taxRate: 18,
          taxAmount: 0,
          lineTotal: 0,
        },
      ],
    });
    onSetEditingQuotation(q);
    onChangeTab('generator');
  };

  const tabTitles: Record<WorkspaceTab, string> = {
    dashboard: 'Quotation Dashboard',
    generator: 'Quotation Generator',
    customers: 'Customers, CRM & Catalog',
    documents: 'Invoices & Business Documents',
    analytics: 'Reports & AI Insights',
    settings: 'Business Settings & Team',
    admin: 'Platform Administration',
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#111827]">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#E5E7EB] bg-white transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#E5E7EB] px-5">
          <button
            type="button"
            onClick={() => {
              onChangeTab('dashboard');
              setSidebarOpen(false);
            }}
            className="cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7138D8]"
            aria-label="Quotation Dashboard"
          >
            <RefrensLogo variant="light" />
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-[#64748B] lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Active Business Selector */}
        <div className="border-b border-[#E5E7EB] p-4">
          <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
            Active Business
          </label>
          <select
            value={activeBusiness.id}
            onChange={(e) => {
              const found = businesses.find((b) => b.id === Number(e.target.value));
              if (found) onSelectBusiness(found);
            }}
            className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-2 text-xs font-semibold text-[#111827]"
          >
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 p-3">
          {navItems
            .filter((item) => !item.adminOnly || user.role === 'admin')
            .map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'generator' && !editingQuotation) {
                      onSetEditingQuotation(null);
                    }
                    onChangeTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#7138D8] text-white'
                      : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#111827]'
                  }`}
                >
                  {item.icon}
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
        </nav>

        {/* Bottom Workspace Actions */}
        <div className="border-t border-[#E5E7EB] p-3 space-y-1">
          <button
            type="button"
            onClick={onExitToMarketing}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#111827]"
          >
            <Globe className="h-4 w-4" /> Public Website
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Workspace Header */}
        <header className="no-print flex h-16 items-center justify-between gap-4 border-b border-[#E5E7EB] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-[#E5E7EB] p-2 text-[#111827] lg:hidden"
              aria-label="Open workspace menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="text-xs text-[#64748B]">
              <span className="hidden sm:inline">Workspace / </span>
              <span className="font-semibold text-[#111827]">{tabTitles[activeTab]}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline text-xs text-[#64748B]">
              {user.name} <span className="capitalize">({user.role})</span>
            </span>
            <button
              type="button"
              onClick={handleNewQuote}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#7138D8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#5E2AB8]"
            >
              <Plus className="h-3.5 w-3.5" /> New Quotation
            </button>
          </div>
        </header>

        {/* Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activeTab === 'dashboard' && (
            <QuotationDashboard
              quotations={quotations}
              onCreateNew={handleNewQuote}
              onEdit={(q) => {
                onSetEditingQuotation(q);
                onChangeTab('generator');
              }}
              onDuplicate={handleDuplicate}
              onStatusChange={onStatusChange}
              onConvert={onConvertQuotation}
            />
          )}

          {activeTab === 'generator' && (
            <QuotationGenerator
              initialQuotation={editingQuotation}
              business={activeBusiness}
              customers={customers}
              products={products}
              isAuthenticated={true}
              onSaveQuotation={onSaveQuotation}
              onBulkCreateQuotations={onBulkCreateQuotations}
              onRequestAuth={() => {}}
              onBackToDashboard={() => onChangeTab('dashboard')}
            />
          )}

          {activeTab === 'customers' && (
            <CustomersCrmView
              businessId={activeBusiness.id}
              customers={customers}
              leads={leads}
              products={products}
              quotations={quotations}
              documents={documents}
              onRefresh={onRefreshAll}
              onCreateQuoteForCustomer={handleCreateQuoteForCustomer}
              onCreateQuoteFromLead={handleCreateQuoteFromLead}
            />
          )}

          {activeTab === 'documents' && (
            <DocumentsView
              business={activeBusiness}
              documents={documents}
              customers={customers}
              initialDocType={pendingDocType}
              onConsumedInitialDocType={onConsumedPendingDocType}
              onRefresh={onRefreshAll}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsAiView
              businessId={activeBusiness.id}
              quotations={quotations}
              documents={documents}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              user={user}
              businesses={businesses}
              activeBusiness={activeBusiness}
              onSelectBusiness={onSelectBusiness}
              onRefreshBusinesses={onRefreshAll}
              onUserUpdated={onUserUpdated}
            />
          )}

          {activeTab === 'admin' &&
            (user.role === 'admin' ? (
              <AdminDashboard />
            ) : (
              <div className="rounded-xl border border-[#E5E7EB] bg-white p-8 text-center space-y-3">
                <h2 className="font-display text-lg font-bold text-[#111827]">
                  Administrator Access Required
                </h2>
                <p className="text-sm text-[#64748B]">
                  The Platform Administration Console is restricted to administrator accounts.
                </p>
                <button
                  type="button"
                  onClick={() => onChangeTab('dashboard')}
                  className="rounded-lg bg-[#7138D8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5E2AB8]"
                >
                  Return to Quotation Dashboard
                </button>
              </div>
            ))}
        </main>
      </div>
    </div>
  );
};
