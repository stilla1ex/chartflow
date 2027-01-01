'use client';

import { socialProof } from '@/lib/config';

export function Testimonials() {
  if (socialProof.testimonials.hidden) {
    return null;
  }

  return (
    <section
      id="testimonials"
      className="py-24 px-6"
      style={{ backgroundColor: '#0B0E14' }}
    >
      <div className="max-w-6xl mx-auto">
        <h2 className="text-4xl font-bold text-center mb-16" style={{ color: '#E6E8EB' }}>
          Loved by Over 24,000 Trading Educators & Creators
        </h2>

        {/* Testimonial Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {socialProof.testimonials.items.map((testimonial) => (
            <div
              key={testimonial.id}
              className="p-8 rounded-xl border transition-colors"
              style={{ backgroundColor: '#1F2833', borderColor: '#2A343F' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#10B981';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#2A343F';
              }}
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-xl" style={{ backgroundColor: '#2A343F' }}>
                  {testimonial.avatar}
                </div>
                <div>
                  <h3 className="font-semibold text-cf-text" style={{ color: '#E6E8EB' }}>
                    {testimonial.name}
                  </h3>
                  <p className="text-sm text-cf-muted">{testimonial.role}</p>
                </div>
              </div>
              <blockquote className="text-cf-muted mb-4 italic">"{testimonial.quote}"</blockquote>
              <p className="text-sm text-cf-muted/70">{testimonial.description}</p>
            </div>
          ))}
        </div>

        {/* Stats line */}
        {!socialProof.stats.hidden && (
          <div className="flex flex-wrap justify-center gap-8 pt-8 border-t" style={{ borderColor: '#2A343F' }}>
            <div className="text-center">
              <p className="text-cf-green font-bold text-lg" style={{ color: '#10B981' }}>
                {socialProof.stats.views}
              </p>
              <p className="text-xs text-cf-muted">{socialProof.stats.viewsDescription}</p>
            </div>
            <div className="text-center">
              <p className="text-cf-green font-bold text-lg" style={{ color: '#10B981' }}>
                {socialProof.stats.exports}
              </p>
              <p className="text-xs text-cf-muted">{socialProof.stats.exportsDescription}</p>
            </div>
            <div className="text-center">
              <p className="text-cf-green font-bold text-lg" style={{ color: '#10B981' }}>
                {socialProof.stats.satisfaction}
              </p>
              <p className="text-xs text-cf-muted">{socialProof.stats.satisfactionDescription}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
