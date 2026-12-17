import React, { useCallback, useEffect, useRef, useState } from 'react';
import type {
  BusinessDocument,
  BusinessProfile,
  Customer,
  DocumentType,
  Lead,
  PlatformSettings,
  ProductItem,
  Quotation,
  QuotationStatus,
  User,
} from './types/refrens';
import { createEmptyQuotation } from './utils/calculations';
import { Navbar, type NavigateOptions, type PublicPage } from './components/marketing/Navbar';
import { HomePage } from './components/marketing/HomePage';
import { SecondaryPages } from './components/marketing/SecondaryPages';
import { Footer } from './components/marketing/Footer';
import { AuthModal } from './components/auth/AuthModal';
import { QuotationGenerator } from './components/quotation/QuotationGenerator';
import { PublicQuotePortal } from './components/quotation/PublicQuotePortal';
import { WorkspaceShell, type WorkspaceTab } from './components/app/WorkspaceShell';

const DOC_TYPE_SUBJECTS: Record<string, string> = {
  quotation: 'Business Quotation Proposal',
  gst_invoice: 'GST Tax Invoice',
  non_gst_invoice: 'Non-GST Invoice',
  proforma_invoice: 'Proforma Invoice',
  purchase_order: 'Purchase Order',
  estimate: 'Project Estimate',
  delivery_challan: 'Delivery Challan',
  credit_note: 'Credit Note Adjustment',
  debit_note: 'Debit Note Adjustment',
  sales_order: 'Sales Order Confirmation',
  payment_receipt: 'Payment Settlement Receipt',
};

export default function App() {
  // Check URL query for public shared quotation link (?quote=...)
  const [sharedQuoteToken, setSharedQuoteToken] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('quote');
  });

  // Marketing vs Workspace vs Standalone Guest Generator
  const [appMode, setAppMode] = useState<'marketing' | 'guest_generator' | 'workspace'>('marketing');
  const [publicPage, setPublicPage] = useState<PublicPage>('home');
  const [resourceSlug, setResourceSlug] = useState<string | null>(null);
  const [resourceCategory, setResourceCategory] = useState<'All' | 'Formats' | 'Templates' | 'Guides'>('All');
  const [pendingScroll, setPendingScroll] = useState<{ sectionId: string; seq: number } | null>(null);
  const [authModal, setAuthModal] = useState<'login' | 'register' | null>(null);

  // Public stats & settings
  const [liveStats, setLiveStats] = useState({
    quotationsCreated: 0,
    invoicesGenerated: 0,
    businessesRegistered: 0,
    customersSupported: 0,
  });
  const [platformSettings, setPlatformSettings] = useState<PlatformSettings | null>(null);

  // Authenticated state
  const [user, setUser] = useState<User | null>(null);
  const [businesses, setBusinesses] = useState<BusinessProfile[]>([]);
  const [businessesLoaded, setBusinessesLoaded] = useState(false);
  const [activeBusiness, setActiveBusiness] = useState<BusinessProfile | null>(null);
  const activeBusinessIdRef = useRef<number | null>(null);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [documents, setDocuments] = useState<BusinessDocument[]>([]);

  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('dashboard');
  const [editingQuotation, setEditingQuotation] = useState<Quotation | null>(null);
  const [pendingDocType, setPendingDocType] = useState<DocumentType | null>(null);
  const [guestDraft, setGuestDraft] = useState<Quotation | null>(null);
  const [newBizFallbackName, setNewBizFallbackName] = useState('');
  const [toast, setToast] = useState<string>('');

  useEffect(() => {
    activeBusinessIdRef.current = activeBusiness?.id ?? null;
  }, [activeBusiness]);

  const loadPublicStats = useCallback(() => {
    fetch('/api/public/stats')
      .then((r) => r.json())
      .then((d) => {
        if (d.liveCounts) setLiveStats(d.liveCounts);
        if (d.settings) setPlatformSettings(d.settings);
      })
      .catch(() => {});
  }, []);

  const loadBusinessData = useCallback(async (bizId: number) => {
    try {
      const [qRes, cRes, lRes, pRes, dRes] = await Promise.all([
        fetch(`/api/businesses/${bizId}/quotations`).then((r) => r.json()),
        fetch(`/api/businesses/${bizId}/customers`).then((r) => r.json()),
        fetch(`/api/businesses/${bizId}/leads`).then((r) => r.json()),
        fetch(`/api/businesses/${bizId}/products`).then((r) => r.json()),
        fetch(`/api/businesses/${bizId}/documents`).then((r) => r.json()),
      ]);
      setQuotations(qRes.quotations || []);
      setCustomers(cRes.customers || []);
      setLeads(lRes.leads || []);
      setProducts(pRes.products || []);
      setDocuments(dRes.documents || []);
    } catch (err) {
      console.error('Failed loading business data:', err);
    }
  }, []);

  const loadBusinesses = useCallback(
    async (preferredId?: number) => {
      try {
        const res = await fetch('/api/businesses');
        if (!res.ok) {
          setBusinessesLoaded(true);
          return;
        }
        const data = await res.json();
        const list: BusinessProfile[] = data.businesses || [];
        setBusinesses(list);
        const currentId = activeBusinessIdRef.current;
        const next =
          (preferredId && list.find((b) => b.id === preferredId)) ||
          (currentId && list.find((b) => b.id === currentId)) ||
          list[0] ||
          null;
        setActiveBusiness(next);
        setBusinessesLoaded(true);
        if (next) {
          await loadBusinessData(next.id);
        }
      } catch {
        setBusinessesLoaded(true);
      }
    },
    [loadBusinessData]
  );

  // Check session on boot
  useEffect(() => {
    loadPublicStats();
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          setUser(d.user);
          loadBusinesses();
        }
      })
      .catch(() => {});
  }, [loadPublicStats, loadBusinesses]);

  // Reliable post-render scroll for homepage section anchors across page transitions
  useEffect(() => {
    if (!pendingScroll) return;
    if (appMode !== 'marketing' || publicPage !== 'home') return;

    const { sectionId } = pendingScroll;
    const raf = window.requestAnimationFrame(() => {
      if (sectionId === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
      setPendingScroll(null);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [pendingScroll, appMode, publicPage]);

  const handleAuthSuccess = async (authedUser: User) => {
    setUser(authedUser);
    setAuthModal(null);
    setBusinessesLoaded(false);
    await loadBusinesses();
    if (guestDraft) {
      setEditingQuotation(guestDraft);
      setGuestDraft(null);
      setWorkspaceTab('generator');
    } else {
      setWorkspaceTab('dashboard');
    }
    setAppMode('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setBusinesses([]);
    setBusinessesLoaded(false);
    setActiveBusiness(null);
    setQuotations([]);
    setCustomers([]);
    setLeads([]);
    setProducts([]);
    setDocuments([]);
    setAppMode('marketing');
    setPublicPage('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigatePublic = (page: PublicPage, sectionId?: string, options?: NavigateOptions) => {
    setAppMode('marketing');
    setPublicPage(page);
    setResourceSlug(null);
    setResourceCategory(options?.resourceCategory || 'All');

    if (page === 'home' && sectionId) {
      setPendingScroll({ sectionId, seq: Date.now() });
    } else {
      setPendingScroll(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenAuth = (mode: 'login' | 'register') => {
    if (user) {
      setWorkspaceTab('dashboard');
      setAppMode('workspace');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setAuthModal(mode);
  };

  const buildDraftFromPrefill = (prefill?: {
    subject?: string;
    itemName?: string;
    hsnSac?: string;
    docType?: string;
  }): Quotation => {
    const defaultSubject =
      prefill?.subject ||
      (prefill?.docType && DOC_TYPE_SUBJECTS[prefill.docType]) ||
      'Business Proposal & Service Quotation';

    const draftPayload: Partial<Quotation> = {
      subject: defaultSubject,
    };
    if (prefill?.itemName) {
      draftPayload.items = [
        {
          id: 'item-1',
          itemName: prefill.itemName,
          description: '',
          itemType: 'service',
          sku: 'SRV-01',
          hsnSac: prefill.hsnSac || '998314',
          qty: 1,
          unit: 'Project',
          rate: 45000,
          discountType: 'percent',
          discountValue: 0,
          taxRate: 18,
          taxAmount: 8100,
          lineTotal: 53100,
        },
      ];
    }

    const draft = createEmptyQuotation(draftPayload);

    if (activeBusiness) {
      draft.businessSnapshot = {
        name: activeBusiness.name,
        logoUrl: activeBusiness.logoUrl,
        gstin: activeBusiness.gstin,
        pan: activeBusiness.pan,
        address: activeBusiness.address,
        city: activeBusiness.city,
        state: activeBusiness.state,
        country: activeBusiness.country,
        postalCode: activeBusiness.postalCode,
        email: activeBusiness.email,
        phone: activeBusiness.phone,
        website: activeBusiness.website,
        bankName: activeBusiness.bankName,
        bankAccount: activeBusiness.bankAccount,
        bankIfsc: activeBusiness.bankIfsc,
        bankUpi: activeBusiness.bankUpi,
        signatureText: activeBusiness.signatureText,
      };
      draft.currency = activeBusiness.defaultCurrency || 'INR';
      draft.templateId = activeBusiness.defaultTemplate || 'modern';
      draft.accentColor = activeBusiness.defaultAccent || '#7138D8';
    }

    return draft;
  };

  const handleLaunchGenerator = (prefill?: {
    subject?: string;
    itemName?: string;
    hsnSac?: string;
    docType?: string;
  }) => {
    if (user && activeBusiness) {
      if (prefill?.docType && prefill.docType !== 'quotation') {
        setPendingDocType(prefill.docType as DocumentType);
        setWorkspaceTab('documents');
        setAppMode('workspace');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const draft = buildDraftFromPrefill(prefill);
      setEditingQuotation(draft);
      setWorkspaceTab('generator');
      setAppMode('workspace');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const draft = buildDraftFromPrefill(prefill);
      setGuestDraft(draft);
      setAppMode('guest_generator');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenServiceModule = (
    targetView: 'generator' | 'documents' | 'customers' | 'analytics' | 'settings',
    prefill?: { subject?: string; docType?: string }
  ) => {
    if (user && activeBusiness) {
      if (targetView === 'generator') {
        setEditingQuotation(buildDraftFromPrefill(prefill));
      } else if (targetView === 'documents' && prefill?.docType) {
        setPendingDocType(prefill.docType as DocumentType);
      }
      setWorkspaceTab(targetView);
      setAppMode('workspace');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    handleLaunchGenerator(prefill);
  };

  const handleSaveQuotation = async (q: Quotation): Promise<Quotation | null> => {
    if (!activeBusiness) return null;
    const isEdit = Boolean(q.id);
    const url = isEdit
      ? `/api/businesses/${activeBusiness.id}/quotations/${q.id}`
      : `/api/businesses/${activeBusiness.id}/quotations`;

    const res = await fetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(q),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to save quotation');
    await loadBusinessData(activeBusiness.id);
    loadPublicStats();
    return data.quotation;
  };

  const handleBulkCreateQuotations = async (base: Quotation, customerIds: number[]): Promise<number> => {
    if (!activeBusiness) return 0;
    let created = 0;
    for (const cid of customerIds) {
      const cust = customers.find((c) => c.id === cid);
      if (!cust) continue;
      const payload: Quotation = {
        ...base,
        id: undefined,
        quoteNumber: '',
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
      };
      const res = await fetch(`/api/businesses/${activeBusiness.id}/quotations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) created++;
    }
    await loadBusinessData(activeBusiness.id);
    loadPublicStats();
    return created;
  };

  const handleStatusChange = async (quoteId: number, status: QuotationStatus) => {
    if (!activeBusiness) return;
    await fetch(`/api/businesses/${activeBusiness.id}/quotations/${quoteId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    await loadBusinessData(activeBusiness.id);
  };

  const handleConvertQuotation = async (quoteId: number, docType: DocumentType) => {
    if (!activeBusiness) return;
    const res = await fetch(`/api/businesses/${activeBusiness.id}/quotations/${quoteId}/convert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ docType }),
    });
    const data = await res.json();
    if (res.ok) {
      await loadBusinessData(activeBusiness.id);
      loadPublicStats();
      setToast(`Converted quotation into ${data.docNumber}. View it under Invoices & Docs.`);
      setWorkspaceTab('documents');
      setTimeout(() => setToast(''), 5000);
    }
  };

  const handleCreateFirstBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newBizFallbackName.trim()) return;
    const res = await fetch('/api/businesses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newBizFallbackName.trim(), email: user.email }),
    });
    const data = await res.json();
    if (res.ok && data.business) {
      setNewBizFallbackName('');
      await loadBusinesses(data.business.id);
    }
  };

  // Public Shared Quotation View (?quote=<token>)
  if (sharedQuoteToken) {
    return (
      <PublicQuotePortal
        shareToken={sharedQuoteToken}
        onExit={() => {
          window.history.replaceState({}, '', '/');
          setSharedQuoteToken(null);
        }}
      />
    );
  }

  // Logged-In Workspace Experience
  if (appMode === 'workspace' && user) {
    if (!activeBusiness) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#E5E7EB] bg-white p-8 shadow-sm space-y-4 text-center">
            {!businessesLoaded ? (
              <>
                <h1 className="font-display text-lg font-bold text-[#111827]">
                  Loading Your Workspace...
                </h1>
                <p className="text-sm text-[#64748B]">
                  Retrieving your business profile, quotations, and customer records.
                </p>
              </>
            ) : (
              <form onSubmit={handleCreateFirstBusiness} className="space-y-4 text-left">
                <h1 className="font-display text-xl font-bold text-[#111827]">
                  Set Up Your Business Profile
                </h1>
                <p className="text-sm text-[#64748B]">
                  Enter your business or studio name to activate your quotation workspace.
                </p>
                <input
                  required
                  value={newBizFallbackName}
                  onChange={(e) => setNewBizFallbackName(e.target.value)}
                  placeholder="e.g. Horizon Studios Pvt. Ltd."
                  className="w-full rounded-lg border border-[#E5E7EB] px-3.5 py-2.5 text-sm focus:border-[#7138D8] focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#7138D8] py-2.5 text-sm font-semibold text-white hover:bg-[#5E2AB8]"
                >
                  Create Workspace
                </button>
              </form>
            )}
            <button
              type="button"
              onClick={() => handleNavigatePublic('home', 'top')}
              className="text-xs font-semibold text-[#64748B] hover:text-[#111827]"
            >
              ← Return to Refrens Website
            </button>
          </div>
        </div>
      );
    }

    return (
      <>
        {toast && (
          <div className="fixed bottom-4 right-4 z-50 rounded-xl bg-[#111827] px-4 py-3 text-xs font-semibold text-white shadow-lg">
            {toast}
          </div>
        )}
        <WorkspaceShell
          user={user}
          businesses={businesses}
          activeBusiness={activeBusiness}
          quotations={quotations}
          customers={customers}
          leads={leads}
          products={products}
          documents={documents}
          activeTab={workspaceTab}
          editingQuotation={editingQuotation}
          pendingDocType={pendingDocType}
          onConsumedPendingDocType={() => setPendingDocType(null)}
          onChangeTab={setWorkspaceTab}
          onSelectBusiness={(b) => {
            setActiveBusiness(b);
            loadBusinessData(b.id);
          }}
          onSetEditingQuotation={setEditingQuotation}
          onSaveQuotation={handleSaveQuotation}
          onBulkCreateQuotations={handleBulkCreateQuotations}
          onStatusChange={handleStatusChange}
          onConvertQuotation={handleConvertQuotation}
          onRefreshAll={() => {
            loadBusinesses(activeBusiness.id);
            loadPublicStats();
          }}
          onExitToMarketing={() => handleNavigatePublic('home', 'top')}
          onLogout={handleLogout}
          onUserUpdated={setUser}
        />
      </>
    );
  }

  // Public Marketing Website + Guest Quotation Generator
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111827]">
      <div className="no-print">
        <Navbar
          currentPage={publicPage}
          user={user}
          onNavigatePage={handleNavigatePublic}
          onOpenAuth={handleOpenAuth}
          onLaunchGenerator={() => handleLaunchGenerator()}
          onEnterWorkspace={(tab) => {
            if (tab === 'dashboard') setWorkspaceTab('dashboard');
            setAppMode('workspace');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </div>

      <main className="flex-1">
        {appMode === 'guest_generator' ? (
          <div className="bg-[#F8FAFC] py-8 px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-[1440px] space-y-4">
              <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-white px-4 py-3">
                <p className="text-xs text-[#64748B]">
                  You are using the free online quotation generator. Download PDFs immediately or{' '}
                  <button
                    type="button"
                    onClick={() => handleOpenAuth('register')}
                    className="font-semibold text-[#7138D8] hover:underline"
                  >
                    sign up free
                  </button>{' '}
                  to save quotations, share live links, and convert to invoices.
                </p>
                <button
                  type="button"
                  onClick={() => handleNavigatePublic('home', 'top')}
                  className="text-xs font-semibold text-[#111827] hover:text-[#7138D8]"
                >
                  ← Back to Refrens Homepage
                </button>
              </div>
              <QuotationGenerator
                initialQuotation={guestDraft}
                business={null}
                customers={[]}
                products={[]}
                isAuthenticated={false}
                onSaveQuotation={async () => null}
                onBulkCreateQuotations={async () => 0}
                onRequestAuth={() => handleOpenAuth('register')}
              />
            </div>
          </div>
        ) : publicPage === 'home' ? (
          <HomePage
            liveStats={liveStats}
            isAuthenticated={Boolean(user)}
            onLaunchGenerator={handleLaunchGenerator}
            onOpenServiceModule={handleOpenServiceModule}
            onNavigatePage={handleNavigatePublic}
            onOpenAuth={handleOpenAuth}
            onOpenResourceSlug={(slug) => {
              setAppMode('marketing');
              setResourceCategory('All');
              setResourceSlug(slug);
              setPublicPage('resources');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : (
          <SecondaryPages
            page={publicPage}
            settings={platformSettings}
            initialResourceSlug={resourceSlug}
            initialResourceCategory={resourceCategory}
            onBackHome={() => handleNavigatePublic('home', 'top')}
            onNavigateContact={() => handleNavigatePublic('contact')}
            onLaunchGenerator={handleLaunchGenerator}
            onOpenAuth={handleOpenAuth}
          />
        )}
      </main>

      <div className="no-print">
        <Footer
          onNavigatePage={handleNavigatePublic}
          onLaunchGenerator={handleLaunchGenerator}
        />
      </div>

      {authModal && (
        <AuthModal
          initialMode={authModal}
          onClose={() => setAuthModal(null)}
          onSuccess={handleAuthSuccess}
        />
      )}
    </div>
  );
}
