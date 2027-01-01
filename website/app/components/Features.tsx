import { Zap, Layers, Video } from 'lucide-react';

export function Features() {
  const features = [
    {
      icon: Zap,
      title: 'Precision Candle Engine',
      description:
        'Candle by candle control with zero-guess OHLC validation. Realistic sequential playback and instant bulk candle generation.',
    },
    {
      icon: Layers,
      title: 'Native SMC & ICT Overlays',
      description:
        'Annotate manually. SMC, ICT, and FVG instantly. Create professional-grade technical analyses in one click. Finally, enabling easier SMC.',
    },
    {
      icon: Video,
      title: 'Engineered for 9:16 & 16:9 Video',
      description:
        'Export to TikTok, YouTube Shorts, Instagram Reels, and more. All formats optimized. Fast, 1080×1920 MP4 exports.',
    },
  ];

  return (
    <section
      id="tools"
      className="py-24 px-6"
      style={{ backgroundColor: '#0B0E14' }}
    >
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-bold text-center mb-16" style={{ color: '#E6E8EB' }}>
          Built specifically for financial education, not generic video editing.
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="p-8 rounded-xl border transition-colors group hover:border-opacity-100"
              style={{ backgroundColor: '#1F2833', borderColor: '#2A343F' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#10B981';
                e.currentTarget.style.borderOpacity = '0.5';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#2A343F';
              }}
            >
              <feature.icon
                size={32}
                style={{ color: '#10B981' }}
                className="mb-6 group-hover:scale-110 transition-transform"
              />
              <h3 className="text-lg font-semibold text-cf-text mb-4" style={{ color: '#E6E8EB' }}>
                {feature.title}
              </h3>
              <p className="text-cf-muted leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* CTA Banner */}
        <div className="text-center p-8 rounded-xl border" style={{ backgroundColor: '#1F2833', borderColor: '#2A343F' }}>
          <p className="text-cf-muted mb-4">Start animating today — no credit card required</p>
        </div>
      </div>
    </section>
  );
}
