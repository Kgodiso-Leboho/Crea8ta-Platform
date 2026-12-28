import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useCre8ta } from '../../context/Cre8taContext';
import type { RoutePage } from '../../types/cre8ta';

interface TopNavProps {
  currentPage: RoutePage;
  onNavigate: (page: RoutePage) => void;
}

export function TopNav({ currentPage, onNavigate }: TopNavProps) {
  const { user } = useCre8ta();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: RoutePage, hash?: string) => {
    setMobileOpen(false);
    if (hash && currentPage === 'landing') {
      const target = document.getElementById(hash);
      target?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    onNavigate(page);
    if (hash) {
      window.setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  const primaryAction = () => {
    setMobileOpen(false);
    if (user) {
      onNavigate(user.role === 'brand' ? 'brand-dashboard' : 'creator-dashboard');
    } else {
      onNavigate('register');
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
        <button
          type="button"
          onClick={() => handleNav('landing')}
          className="cursor-pointer whitespace-nowrap shrink-0 font-display text-2xl font-extrabold tracking-tight text-[#0C0D10] transition-opacity duration-150 hover:opacity-80 sm:text-[26px]"
        >
          Cre<span className="text-[#EA580C]">8</span>ta<span className="text-[#EA580C]">.</span>
        </button>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 text-sm font-medium text-[#525866] md:flex"
        >
          <button
            type="button"
            onClick={() => handleNav('landing', 'showcase')}
            className="cursor-pointer whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#0C0D10]"
          >
            Creators
          </button>
          <button
            type="button"
            onClick={() => handleNav('marketplace')}
            className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors duration-150 ${
              currentPage === 'marketplace'
                ? 'text-[#0C0D10] underline decoration-[#EA580C] decoration-2 underline-offset-8'
                : 'hover:text-[#0C0D10]'
            }`}
          >
            Marketplace
          </button>
          <button
            type="button"
            onClick={() => handleNav('ai-tools')}
            className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors duration-150 ${
              currentPage === 'ai-tools'
                ? 'text-[#0C0D10] underline decoration-[#EA580C] decoration-2 underline-offset-8'
                : 'hover:text-[#0C0D10]'
            }`}
          >
            AI Studio
          </button>
          <button
            type="button"
            onClick={() => handleNav('landing', 'stories')}
            className="cursor-pointer whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#0C0D10]"
          >
            Stories
          </button>
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={primaryAction}
            className="hidden cursor-pointer whitespace-nowrap shrink-0 rounded-lg bg-[#EA580C] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#C2410C] md:inline-flex"
          >
            {user ? 'Open Workspace' : 'Get Started'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 text-[#0C0D10] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-neutral-200 bg-white px-4 py-4 sm:px-6 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium text-[#0C0D10]">
            <button
              type="button"
              onClick={() => handleNav('landing', 'showcase')}
              className="py-2 text-left"
            >
              Creators
            </button>
            <button
              type="button"
              onClick={() => handleNav('marketplace')}
              className="py-2 text-left"
            >
              Marketplace
            </button>
            <button
              type="button"
              onClick={() => handleNav('ai-tools')}
              className="py-2 text-left"
            >
              AI Studio
            </button>
            <button
              type="button"
              onClick={() => handleNav('landing', 'stories')}
              className="py-2 text-left"
            >
              Stories
            </button>
            <button
              type="button"
              onClick={primaryAction}
              className="mt-2 rounded-lg bg-[#EA580C] px-4 py-2.5 text-center text-sm font-semibold text-white"
            >
              {user ? 'Open Workspace' : 'Get Started'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
