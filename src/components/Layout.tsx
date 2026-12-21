import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PageId } from '../types/ledger';

interface LayoutProps {
  currentPage: PageId;
  editionMonth: string;
  onNavigate: (page: PageId) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'planner', label: 'Budget Planner' },
  { id: 'expenses', label: 'Expense Tracker' },
  { id: 'savings', label: 'Savings Goals' },
  { id: 'skills', label: 'Money Skills' },
];

export function Layout({ currentPage, editionMonth, onNavigate, children }: LayoutProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleNavClick = (page: PageId) => {
    onNavigate(page);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface font-body antialiased flex flex-col">
      {/* Shared Editorial Masthead & Nav */}
      <header className="border-b-2 border-light-primary bg-light-surface">
        <div className="max-w-[1240px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant">
          <div className="flex flex-wrap items-baseline gap-gutter-md">
            <span className="font-mono text-label-md uppercase text-light-on-surface-variant">
              Vol. 10 • {editionMonth} Edition
            </span>
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className="font-headline text-headline-lg text-light-on-surface text-left cursor-pointer hover:opacity-80 transition-opacity duration-120 whitespace-nowrap"
            >
              The PocketPilot Ledger
            </button>
          </div>
          <div className="flex items-center gap-gutter-md">
            <span className="hidden sm:inline-block px-gutter-sm py-gutter-xs border border-light-primary bg-light-surface-container-low font-mono text-label-md uppercase whitespace-nowrap">
              Local Browser Copy
            </span>
            <button
              type="button"
              aria-expanded={mobileNavOpen}
              aria-controls="mobile-nav"
              aria-label="Toggle menu"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 border border-light-primary bg-light-surface-container-low cursor-pointer hover:bg-light-surface-container-high transition-colors"
            >
              {mobileNavOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <nav aria-label="Primary" className="hidden md:block max-w-[1240px] mx-auto px-gutter-lg">
          <ul className="flex items-center gap-gutter-lg py-gutter-sm font-mono text-label-lg uppercase">
            {NAV_ITEMS.map((item) => {
              const active = currentPage === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => handleNavClick(item.id)}
                    className={`inline-block cursor-pointer transition-colors duration-120 whitespace-nowrap shrink-0 ${
                      active
                        ? 'px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary'
                        : 'px-gutter-sm py-gutter-xs text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {mobileNavOpen && (
          <div
            id="mobile-nav"
            className="md:hidden border-t border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm"
          >
            <ul className="flex flex-col gap-gutter-xs font-mono text-label-lg uppercase">
              {NAV_ITEMS.map((item) => {
                const active = currentPage === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-current={active ? 'page' : undefined}
                      onClick={() => handleNavClick(item.id)}
                      className={`w-full text-left block px-gutter-sm py-gutter-xs min-h-[44px] cursor-pointer ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'text-light-on-surface hover:bg-light-surface-container-high'
                      }`}
                    >
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </header>

      <main className="flex-1 max-w-[1240px] w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        {children}
      </main>

      <footer className="border-t-2 border-light-primary bg-light-surface-container-low mt-gutter-xl">
        <div className="max-w-[1240px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
          <p className="font-body text-body-md text-light-on-surface-variant">
            Stored locally in your browser. No bank connection, no external servers—your numbers stay on this device.
          </p>
          <span className="font-mono text-label-md uppercase text-light-on-surface-variant whitespace-nowrap">
            PocketPilot Ledger • INR (₹)
          </span>
        </div>
      </footer>
    </div>
  );
}
