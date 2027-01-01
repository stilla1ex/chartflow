'use client';

import { appConfig } from '@/lib/constants';

export function CTABanner() {
  return (
    <section className="relative py-24 px-6 overflow-hidden" style={{ backgroundColor: '#0B0E14' }}>
      {/* Soft green glow background */}
      <div className="absolute inset-0 glow-green pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border mb-12" style={{ backgroundColor: '#1F2833', borderColor: '#2A343F' }}>
            <span className="text-xs font-medium text-cf-green" style={{ color: '#10B981' }}>
              START CREATING TODAY
            </span>
          </div>

          <h2 className="text-4xl sm:text-5xl font-bold" style={{ color: '#E6E8EB' }}>
            Bring Your Market Analysis to Life
          </h2>

          <p className="text-lg text-cf-muted max-w-2xl mx-auto">
            Stop spending hours in complex video editors. Join over 24,000 trading educators,
            academies, and content creators building professional chart animations in minutes.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <a
              href={`${appConfig.appUrl}/signup`}
              className="inline-flex items-center justify-center px-8 py-3 text-cf-bg font-semibold rounded-lg hover:bg-opacity-90 transition-all active:scale-95"
              style={{ backgroundColor: '#10B981', color: '#0B0E14' }}
            >
              Create Your First Animation — Free
            </a>
            <button
              className="inline-flex items-center justify-center px-8 py-3 border rounded-lg transition-colors"
              style={{ borderColor: '#2A343F', color: '#E6E8EB' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1F2833'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              See Pro Features
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
