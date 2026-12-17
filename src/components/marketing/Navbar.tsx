import React, { useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { RefrensLogo } from '../common/RefrensLogo';
import type { User } from '../../types/refrens';

export type PublicPage = 'home' | 'pricing' | 'resources' | 'faq' | 'contact' | 'privacy' | 'terms';

export interface NavigateOptions {
  resourceCategory?: 'All' | 'Formats' | 'Templates' | 'Guides';
}

interface NavbarProps {
  currentPage: PublicPage;
  user: User | null;
  onNavigatePage: (page: PublicPage, sectionId?: string, options?: NavigateOptions) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onLaunchGenerator: () => void;
  onEnterWorkspace: (tab?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  user,
  onNavigatePage,
  onOpenAuth,
  onLaunchGenerator,
  onEnterWorkspace,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'features' | 'solutions' | null>(null);

  const handleNav = (page: PublicPage, sectionId?: string, options?: NavigateOptions) => {
    setMobileOpen(false);
    setOpenDropdown(null);
    onNavigatePage(page, sectionId, options);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home', 'top')}
          className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7138D8] rounded-md shrink-0"
          aria-label="Refrens Home"
        >
          <RefrensLogo variant="light" />
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#64748B]" aria-label="Primary">
          <button
            type="button"
            onClick={() => handleNav('home', 'top')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#111827] ${
              currentPage === 'home' ? 'text-[#111827] font-semibold' : ''
            }`}
          >
            Home
          </button>

          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('features')}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              type="button"
              onClick={() => handleNav('home', 'services')}
              aria-expanded={openDropdown === 'features'}
              className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#111827]"
            >
              Features <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {openDropdown === 'features' && (
              <div className="absolute left-0 top-full pt-2 w-60 z-50">
                <div className="rounded-xl border border-[#E5E7EB] bg-white p-2 shadow-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenDropdown(null);
                      onLaunchGenerator();
                    }}
                    className="w-full rounded-lg px-3 py-2 text-left text-sm text-[#111827] hover:bg-[#F8FAFC]"
                  >
                    Quotation Generator
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('home', 'services')}
                    className="w-full rounded-lg px-3 py-2 text-left text-sm text-[#111827] hover:bg-[#F8FAFC]"
                  >
                    Invoice & GST Management
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('home', 'documents')}
                    className="w-full rounded-lg px-3 py-2 text-left text-sm text-[#111827] hover:bg-[#F8FAFC]"
                  >
                    Business Document Suite
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('home', 'workflow')}
                    className="w-full rounded-lg px-3 py-2 text-left text-sm text-[#111827] hover:bg-[#F8FAFC]"
                  >
                    How Refrens Works
                  </button>
                </div>
              </div>
            )}
          </div>

          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('solutions')}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              type="button"
              onClick={() => handleNav('home', 'solutions')}
              aria-expanded={openDropdown === 'solutions'}
              className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#111827]"
            >
              Solutions <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {openDropdown === 'solutions' && (
              <div className="absolute left-0 top-full pt-2 w-60 z-50">
                <div className="rounded-xl border border-[#E5E7EB] bg-white p-2 shadow-lg">
                  <button
                    type="button"
                    onClick={() => handleNav('home', 'solutions')}
                    className="w-full rounded-lg px-3 py-2 text-left text-sm text-[#111827] hover:bg-[#F8FAFC]"
                  >
                    By Industry & Business Type
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('faq')}
                    className="w-full rounded-lg px-3 py-2 text-left text-sm text-[#111827] hover:bg-[#F8FAFC]"
                  >
                    Frequently Asked Questions
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('contact')}
                    className="w-full rounded-lg px-3 py-2 text-left text-sm text-[#111827] hover:bg-[#F8FAFC]"
                  >
                    Contact & Support
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleNav('resources', undefined, { resourceCategory: 'All' })}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#111827] ${
              currentPage === 'resources' ? 'text-[#7138D8] font-semibold' : ''
            }`}
          >
            Resources
          </button>

          <button
            type="button"
            onClick={() => handleNav('pricing')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#111827] ${
              currentPage === 'pricing' ? 'text-[#7138D8] font-semibold' : ''
            }`}
          >
            Pricing
          </button>

          <button
            type="button"
            onClick={() => handleNav('home', 'about')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#111827]"
          >
            About Us
          </button>
        </nav>

        {/* Zone 3: Primary action + Login */}
        <div className="hidden lg:flex items-center gap-4 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => onEnterWorkspace('dashboard')}
              className="whitespace-nowrap shrink-0 rounded-lg bg-[#7138D8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#5E2AB8]"
            >
              Open Workspace
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="whitespace-nowrap shrink-0 text-sm font-semibold text-[#111827] transition-colors hover:text-[#7138D8]"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="whitespace-nowrap shrink-0 rounded-lg bg-[#7138D8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#5E2AB8]"
              >
                Sign Up Free
              </button>
            </>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#111827]"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E5E7EB] bg-white px-4 py-4 space-y-1.5">
          <button type="button" onClick={() => handleNav('home', 'top')} className="block w-full py-2 text-left text-sm font-medium text-[#111827]">
            Home
          </button>
          <button type="button" onClick={() => handleNav('home', 'services')} className="block w-full py-2 text-left text-sm font-medium text-[#111827]">
            Features & Services
          </button>
          <button type="button" onClick={() => handleNav('home', 'solutions')} className="block w-full py-2 text-left text-sm font-medium text-[#111827]">
            Business Solutions
          </button>
          <button type="button" onClick={() => handleNav('home', 'documents')} className="block w-full py-2 text-left text-sm font-medium text-[#111827]">
            Document Templates
          </button>
          <button type="button" onClick={() => handleNav('resources', undefined, { resourceCategory: 'All' })} className="block w-full py-2 text-left text-sm font-medium text-[#111827]">
            Resources & Guides
          </button>
          <button type="button" onClick={() => handleNav('pricing')} className="block w-full py-2 text-left text-sm font-medium text-[#111827]">
            Pricing
          </button>
          <button type="button" onClick={() => handleNav('home', 'about')} className="block w-full py-2 text-left text-sm font-medium text-[#111827]">
            About Us
          </button>
          <button type="button" onClick={() => handleNav('faq')} className="block w-full py-2 text-left text-sm font-medium text-[#111827]">
            FAQ
          </button>
          <button type="button" onClick={() => handleNav('contact')} className="block w-full py-2 text-left text-sm font-medium text-[#111827]">
            Contact Support
          </button>
          <div className="pt-3 border-t border-[#E5E7EB] flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onLaunchGenerator();
              }}
              className="w-full rounded-lg border border-[#7138D8]/40 bg-[#F8FAFC] py-2.5 text-sm font-semibold text-[#7138D8]"
            >
              Create Free Quotation
            </button>
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onEnterWorkspace('dashboard');
                }}
                className="w-full rounded-lg bg-[#7138D8] py-2.5 text-sm font-semibold text-white"
              >
                Open Workspace
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth('login');
                  }}
                  className="w-full rounded-lg border border-[#E5E7EB] py-2.5 text-sm font-semibold text-[#111827]"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth('register');
                  }}
                  className="w-full rounded-lg bg-[#7138D8] py-2.5 text-sm font-semibold text-white"
                >
                  Sign Up Free
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
