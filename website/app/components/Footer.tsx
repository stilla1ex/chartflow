'use client';

import { Mail, Share2, Code2 } from 'lucide-react';
import { appConfig, FOOTER_LINKS } from '@/lib/constants';
import { ChartFlowLogoDark } from './Logo';

export function Footer() {
  const currentYear = appConfig.currentYear;

  return (
    <footer className="border-t border-cf-border" style={{ backgroundColor: '#0B0E14' }}>
      <div className="max-w-6xl mx-auto px-6 py-16">
        {/* Main footer content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
          {/* Logo and tagline */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <ChartFlowLogoDark />
              <span className="font-semibold" style={{ color: '#E6E8EB' }}>
                ChartFlow
              </span>
            </div>
            <p className="text-sm text-cf-muted">Bring market movements to life.</p>
          </div>

          {/* Product */}
          <div>
            <h3 className="font-semibold text-cf-text mb-4" style={{ color: '#E6E8EB' }}>
              Product
            </h3>
            <ul className="space-y-2">
              {FOOTER_LINKS.product.map((link: typeof FOOTER_LINKS.product[number]) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    className="text-sm text-cf-muted hover:text-cf-text transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="font-semibold text-cf-text mb-4" style={{ color: '#E6E8EB' }}>
              Resources
            </h3>
            <ul className="space-y-2">
              {FOOTER_LINKS.resources.map((link: typeof FOOTER_LINKS.resources[number]) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    className="text-sm text-cf-muted hover:text-cf-text transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-semibold text-cf-text mb-4" style={{ color: '#E6E8EB' }}>
              Company
            </h3>
            <ul className="space-y-2">
              {FOOTER_LINKS.company.map((link: typeof FOOTER_LINKS.company[number]) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    className="text-sm text-cf-muted hover:text-cf-text transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Trust */}
          <div>
            <h3 className="font-semibold text-cf-text mb-4" style={{ color: '#E6E8EB' }}>
              Legal & Trust
            </h3>
            <ul className="space-y-2">
              {FOOTER_LINKS.legal.map((link: typeof FOOTER_LINKS.legal[number]) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    className="text-sm text-cf-muted hover:text-cf-text transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom section */}
        <div className="border-t border-cf-border pt-8 flex flex-col sm:flex-row items-center justify-between gap-6" style={{ borderColor: '#2A343F' }}>
          {/* Copyright and disclaimer */}
          <div className="text-sm text-cf-muted space-y-2">
            <p>&copy; {currentYear} ChartFlow. All rights reserved.</p>
            <p className="text-xs text-cf-muted/60 leading-relaxed">
              Disclaimer: ChartFlow is an educational animation software platform. Past performance of chart
              movements, market data does not guarantee future financial results.
            </p>
          </div>

          {/* Social icons */}
          <div className="flex items-center gap-4">
            <a
              href="https://twitter.com"
              aria-label="Twitter"
              className="p-2 text-cf-muted hover:text-cf-green rounded-lg transition-colors"
              style={{ backgroundColor: 'transparent' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#1F2833';
                e.currentTarget.style.color = '#10B981';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#9CA3AF';
              }}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Share2 size={20} />
            </a>
            <a
              href="https://linkedin.com"
              aria-label="LinkedIn"
              className="p-2 text-cf-muted hover:text-cf-green rounded-lg transition-colors"
              style={{ backgroundColor: 'transparent' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#1F2833';
                e.currentTarget.style.color = '#10B981';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#9CA3AF';
              }}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Share2 size={20} />
            </a>
            <a
              href="https://github.com"
              aria-label="GitHub"
              className="p-2 text-cf-muted hover:text-cf-green rounded-lg transition-colors"
              style={{ backgroundColor: 'transparent' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#1F2833';
                e.currentTarget.style.color = '#10B981';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#9CA3AF';
              }}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Code2 size={20} />
            </a>
            <a
              href="mailto:support@chartflow.app"
              aria-label="Email"
              className="p-2 text-cf-muted hover:text-cf-green rounded-lg transition-colors"
              style={{ backgroundColor: 'transparent' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#1F2833';
                e.currentTarget.style.color = '#10B981';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#9CA3AF';
              }}
            >
              <Mail size={20} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
