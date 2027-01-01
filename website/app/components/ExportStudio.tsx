export function ExportStudio() {
  return (
    <section
      id="export"
      className="py-24 px-6"
      style={{ backgroundColor: '#0B0E14' }}
    >
      <div className="max-w-6xl mx-auto">
        {/* Section number and title */}
        <div className="mb-16">
          <p className="text-sm font-medium text-cf-green mb-4" style={{ color: '#10B981' }}>
            02 / EXPORT STUDIO & FORMATS
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold mb-8" style={{ color: '#E6E8EB' }}>
            Export Viral Trading Content in 1 Click
          </h2>
          <p className="text-lg text-cf-muted max-w-2xl">
            Optimize your animations for any platform. Export to vertical 9:16 for TikTok, Instagram
            Reels, and YouTube Shorts, standard 16:9 for YouTube, Twitter, or 1:1 for custom. Off, or
            Highlights animated, standard 1080 x 1920 4K Off MP4 files.
          </p>
        </div>

        {/* Export Settings Card & Mockups */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left: Export Settings Card */}
          <div className="p-8 rounded-xl border space-y-6" style={{ backgroundColor: '#1F2833', borderColor: '#2A343F' }}>
            <div>
              <label className="text-sm font-medium text-cf-text block mb-2" style={{ color: '#E6E8EB' }}>
                Format
              </label>
              <div className="px-4 py-2 rounded-lg border text-sm text-cf-muted" style={{ backgroundColor: '#0B0E14', borderColor: '#2A343F' }}>
                MP4 (H.264)
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-cf-text block mb-2" style={{ color: '#E6E8EB' }}>
                  Aspect Ratio
                </label>
                <div className="px-4 py-2 rounded-lg border text-sm text-cf-muted" style={{ backgroundColor: '#0B0E14', borderColor: '#2A343F' }}>
                  9:16 (Vertical)
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-cf-text block mb-2" style={{ color: '#E6E8EB' }}>
                  FPS Sequence
                </label>
                <div className="px-4 py-2 rounded-lg border text-sm text-cf-muted" style={{ backgroundColor: '#0B0E14', borderColor: '#2A343F' }}>
                  60 FPS
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium text-cf-text block" style={{ color: '#E6E8EB' }}>
                Audio
              </label>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-cf-green" style={{ color: '#10B981' }}>
                    ✓
                  </span>
                  <span style={{ color: '#E6E8EB' }}>Audio</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-cf-green" style={{ color: '#10B981' }}>
                    ✓
                  </span>
                  <span style={{ color: '#E6E8EB' }}>VDL Exported</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium text-cf-text block" style={{ color: '#E6E8EB' }}>
                Candle Sequence
              </label>
              <div className="space-y-2 text-sm text-cf-muted">
                <p>UOA</p>
                <p>Candles Sequence</p>
              </div>
            </div>

            <div className="pt-4 border-t" style={{ borderColor: '#2A343F' }}>
              <p className="text-xs text-cf-muted mb-3">Ready to export</p>
              <button
                className="w-full px-4 py-3 font-semibold rounded-lg hover:bg-opacity-90 transition-all"
                style={{ backgroundColor: '#10B981', color: '#0B0E14' }}
              >
                80 FPS (Pro)
              </button>
              <p className="text-xs text-cf-muted mt-2">Up to 4K Resolution with improved compression</p>
            </div>

            <div className="text-xs text-cf-muted">Ready to export — 1.2 GB MB</div>
          </div>

          {/* Right: Device Mockups */}
          <div className="relative">
            <svg width="100%" height="auto" viewBox="0 0 400 600" className="w-full">
              {/* Phone mockup */}
              <g>
                {/* Phone frame */}
                <rect x="50" y="30" width="300" height="540" rx="20" fill="#1F2833" stroke="#2A343F" strokeWidth="2" />

                {/* Screen content gradient */}
                <rect x="60" y="50" width="280" height="500" rx="16" fill="url(#phoneGradient)" />

                {/* Notch */}
                <rect x="150" y="50" width="100" height="30" rx="15" fill="#0B0E14" />

                {/* Status bar */}
                <text x="70" y="95" fontSize="10" fill="#9CA3AF">
                  9:41
                </text>

                {/* Chart area placeholder */}
                <rect x="80" y="120" width="240" height="180" fill="rgba(16, 185, 129, 0.1)" rx="8" />

                {/* Candle representation */}
                <rect x="100" y="160" width="8" height="60" fill="#10B981" />
                <rect x="120" y="150" width="8" height="80" fill="#10B981" />
                <rect x="140" y="130" width="8" height="100" fill="#10B981" />
                <rect x="160" y="145" width="8" height="85" fill="#EF4444" />
                <rect x="180" y="155" width="8" height="75" fill="#EF4444" />
                <rect x="200" y="135" width="8" height="95" fill="#10B981" />
                <rect x="220" y="150" width="8" height="80" fill="#10B981" />
                <rect x="240" y="140" width="8" height="90" fill="#10B981" />

                {/* Timeline */}
                <line x1="80" y1="320" x2="320" y2="320" stroke="#2A343F" strokeWidth="1" />
                <circle cx="120" cy="320" r="3" fill="#10B981" />
                <circle cx="200" cy="320" r="3" fill="#10B981" />
                <circle cx="280" cy="320" r="3" fill="#9CA3AF" />

                {/* Controls */}
                <rect x="80" y="360" width="60" height="32" rx="6" fill="#2A343F" />
                <text x="110" y="381" fontSize="12" fill="#9CA3AF" textAnchor="middle">
                  ⏪
                </text>

                <rect x="150" y="360" width="60" height="32" rx="6" fill="#10B981" />
                <text x="180" y="381" fontSize="12" fill="#0B0E14" textAnchor="middle">
                  ▶
                </text>

                <rect x="220" y="360" width="60" height="32" rx="6" fill="#2A343F" />
                <text x="250" y="381" fontSize="12" fill="#9CA3AF" textAnchor="middle">
                  ⏩
                </text>

                {/* Export button */}
                <rect x="80" y="420" width="240" height="40" rx="8" fill="#10B981" />
                <text x="200" y="447" fontSize="14" fill="#0B0E14" textAnchor="middle" fontWeight="bold">
                  Export to TikTok
                </text>

                {/* Format options */}
                <text x="80" y="490" fontSize="10" fill="#9CA3AF">
                  💾 Instagram Reels (9:16)
                </text>
                <text x="80" y="510" fontSize="10" fill="#9CA3AF">
                  💾 YouTube Shorts (9:16)
                </text>
              </g>

              {/* Gradient definitions */}
              <defs>
                <linearGradient id="phoneGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" style={{ stopColor: '#131B24', stopOpacity: 1 }} />
                  <stop offset="100%" style={{ stopColor: '#0B0E14', stopOpacity: 1 }} />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
