'use client';

import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { NAV_ITEMS, appConfig } from '@/lib/constants';
import { ChartFlowLogo } from './Logo';

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSticky, setIsSticky] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsSticky(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isSticky
          ? 'bg-cf-app-chrome/95 backdrop-blur-md border-b border-cf-border'
          : 'bg-transparent'
      }`}
      style={isSticky ? { backgroundColor: 'rgba(19, 27, 36, 0.95)' } : {}}
    >
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo & Tagline */}
        <div className="flex items-center gap-6">
          <ChartFlowLogo />
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full border border-cf-border" style={{ backgroundColor: '#1F2833' }}>
            <span className="text-xs text-cf-muted">Bring market movements to life</span>
          </div>
        </div>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-8 flex-1 justify-center px-lg">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm text-cf-muted hover:text-cf-text transition-colors"
            >
              {item.label}
            </a>
          ))}
        </div>

        {/* Auth Buttons */}
        <div className="hidden sm:flex items-center gap-3">
          <a
            href={`${appConfig.appUrl}/signin`}
            className="px-4 py-2 text-sm text-cf-text hover:text-cf-green transition-colors"
          >
            Log In
          </a>
          <a
            href={`${appConfig.appUrl}/signup`}
            className="px-4 py-2 text-sm bg-cf-green text-cf-bg font-medium rounded-lg hover:bg-opacity-90 transition-all hover:shadow-lg"
            style={{ backgroundColor: '#10B981', color: '#0B0E14' }}
          >
            Start Free
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="lg:hidden p-2 text-cf-text hover:bg-cf-card rounded-lg transition-colors"
          aria-label="Toggle menu"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="lg:hidden border-t border-cf-border" style={{ backgroundColor: '#1F2833' }}>
          <div className="max-w-6xl mx-auto px-6 py-4 space-y-4">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="block text-sm text-cf-muted hover:text-cf-text transition-colors py-2"
                onClick={() => setIsOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <div className="pt-4 border-t border-cf-border space-y-3">
              <a
                href={`${appConfig.appUrl}/signin`}
                className="block text-center px-4 py-2 text-sm text-cf-text hover:text-cf-green transition-colors"
              >
                Log In
              </a>
              <a
                href={`${appConfig.appUrl}/signup`}
                className="block text-center px-4 py-2 text-sm bg-cf-green text-cf-bg font-medium rounded-lg hover:bg-opacity-90 transition-all"
                style={{ backgroundColor: '#10B981', color: '#0B0E14' }}
              >
                Start Free
              </a>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
