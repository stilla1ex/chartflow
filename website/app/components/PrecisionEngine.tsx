import { CheckCircle2 } from 'lucide-react';

export function PrecisionEngine() {
  const features = [
    'Zero-Guess OHLC Validation',
    'Realistic Sequential Playback',
    'Instant Bulk Candle Generation',
  ];

  const cards = [
    {
      title: 'SMC & ICT Visual Toolkit',
      description: 'Annotate manually. SMC, ICT, and FVG instantly. Create professional-grade technical analyses in one click.',
    },
    {
      title: 'Multi-Track Timeline & Camera Motion',
      description: 'Precise zoom, pan, and timing controls. Create professional animations with audio synchronization.',
    },
  ];

  return (
    <section
      id="showcase"
      className="py-24 px-6"
      style={{ backgroundColor: '#0B0E14' }}
    >
      <div className="max-w-6xl mx-auto">
        {/* Section number and title */}
        <div className="mb-16">
          <p className="text-sm font-medium text-cf-green mb-4" style={{ color: '#10B981' }}>
            01 / PRECISION CHARTING ENGINE
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold mb-8" style={{ color: '#E6E8EB' }}>
            Control Every Single Candle.
            <br />
            From Open to Close.
          </h2>
          <p className="text-lg text-cf-muted max-w-2xl">
            Unlike generic video editors, ChartFlow animates actual financial data. Build candle sequences manually or with presets, adjust exact OHLC values, and switch visibly, body growth, and time formations unified dynamically in real time.
          </p>
        </div>

        {/* Grid layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Left: Features */}
          <div className="space-y-8">
            {/* Live Formation Builder Card */}
            <div className="p-8 rounded-xl border" style={{ backgroundColor: '#1F2833', borderColor: '#2A343F' }}>
              <p className="text-cf-muted text-sm mb-4">Live Formation Builder</p>
              <div className="space-y-4 text-sm">
                <div className="flex items-center gap-2 text-cf-muted">
                  <span>Sequential Builder</span>
                </div>
                <div className="flex items-center gap-2 text-cf-muted">
                  <span>Bulk Import</span>
                </div>
                <div className="flex items-center gap-2 text-cf-muted">
                  <span>MSS Pro Format</span>
                </div>
                <div className="flex items-center gap-2 text-cf-muted">
                  <span>Optimize the formation</span>
                </div>
              </div>
            </div>

            {/* Feature checks */}
            <div className="space-y-3">
              {features.map((feature, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <CheckCircle2 size={20} className="text-cf-green flex-shrink-0 mt-0.5" style={{ color: '#10B981' }} />
                  <span className="text-cf-text" style={{ color: '#E6E8EB' }}>
                    {feature}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Placeholder for chart visualization */}
          <div className="relative rounded-xl border p-8 flex items-center justify-center min-h-80" style={{ backgroundColor: '#1F2833', borderColor: '#2A343F' }}>
            <div className="text-center space-y-2">
              <p className="text-cf-muted text-sm">Chart Visualization</p>
              <p className="text-cf-text/30 text-xs">Interactive candle builder preview</p>
            </div>
          </div>
        </div>

        {/* Bottom cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {cards.map((card, idx) => (
            <div
              key={idx}
              className="p-8 rounded-xl border transition-colors"
              style={{ backgroundColor: '#1F2833', borderColor: '#2A343F' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#10B981';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#2A343F';
              }}
            >
              <h3 className="text-lg font-semibold text-cf-text mb-3" style={{ color: '#E6E8EB' }}>
                {card.title}
              </h3>
              <p className="text-cf-muted text-sm leading-relaxed">{card.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
