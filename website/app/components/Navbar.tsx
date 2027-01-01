'use client';

export function Navbar() {
  return (
    <header 
      className="sticky top-0 z-50 h-16 border-b"
      style={{
        background: 'rgba(11, 14, 19, 0.92)',
        backdropFilter: 'blur(10px)',
        borderColor: 'rgba(255, 255, 255, 0.08)'
      }}
    >
      <div className="max-w-7xl mx-auto h-full px-6 flex items-center justify-between gap-5">
        {/* Logo Section */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <a href="/" className="flex items-center gap-2 font-bold text-base" style={{ letterSpacing: '-0.01em', color: '#eef2f6' }}>
            <svg width="24" height="24" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Tile background */}
              <rect width="32" height="32" rx="7" fill="#12302F" />
              
              {/* Left bullish candle */}
              {/* Wick */}
              <line x1="9" y1="7" x2="9" y2="25" stroke="#2DD4BF" strokeWidth="1.5" strokeLinecap="round" />
              {/* Body */}
              <rect x="6.5" y="12" width="5" height="8" rx="1" fill="#2DD4BF" />
              
              {/* Right bearish candle */}
              {/* Wick */}
              <line x1="21" y1="6" x2="21" y2="26" stroke="#2DD4BF" strokeWidth="1.5" strokeLinecap="round" />
              {/* Body (open higher than close = bearish, body goes down) */}
              <rect x="18.5" y="10" width="5" height="9" rx="1" fill="#12302F" stroke="#2DD4BF" strokeWidth="1.5" />
              
              {/* Center micro candle / connecting bar */}
              <line x1="15" y1="10" x2="15" y2="22" stroke="#2DD4BF" strokeWidth="1.5" strokeLinecap="round" />
              <rect x="13" y="13" width="4" height="6" rx="0.8" fill="#2DD4BF" opacity="0.7" />
            </svg>
            ChartFlow
          </a>
          <span 
            className="hidden sm:block text-xs pl-3 border-l whitespace-nowrap"
            style={{
              color: '#6e7887',
              borderColor: 'rgba(255, 255, 255, 0.08)',
              fontSize: '12px'
            }}
          >
            Bring market movements to life
          </span>
        </div>

        {/* Nav Links - Desktop Only */}
        <nav 
          className="hidden lg:flex items-center gap-6 flex-1 justify-center"
          style={{ fontSize: '14px' }}
        >
          <a 
            href="#features" 
            className="transition-colors"
            style={{ color: '#eef2f6' }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#9aa5b4'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#eef2f6'}
          >
            Features
          </a>
          <a 
            href="#engine"
            style={{ color: '#9aa5b4' }}
            className="transition-colors"
            onMouseEnter={(e) => e.currentTarget.style.color = '#eef2f6'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#9aa5b4'}
          >
            SMC & ICT Tools
          </a>
          <a 
            href="#templates"
            style={{ color: '#9aa5b4' }}
            className="transition-colors"
            onMouseEnter={(e) => e.currentTarget.style.color = '#eef2f6'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#9aa5b4'}
          >
            Templates
          </a>
          <a 
            href="#showcase"
            style={{ color: '#9aa5b4' }}
            className="transition-colors"
            onMouseEnter={(e) => e.currentTarget.style.color = '#eef2f6'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#9aa5b4'}
          >
            Showcase
          </a>
          <a 
            href="#pricing"
            style={{ color: '#9aa5b4' }}
            className="transition-colors"
            onMouseEnter={(e) => e.currentTarget.style.color = '#eef2f6'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#9aa5b4'}
          >
            Pricing
          </a>
          <a 
            href="#docs"
            style={{ color: '#9aa5b4' }}
            className="transition-colors"
            onMouseEnter={(e) => e.currentTarget.style.color = '#eef2f6'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#9aa5b4'}
          >
            Docs
          </a>
        </nav>

        {/* Auth Buttons */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <button 
            className="px-4 py-2 rounded-md text-sm border transition-all"
            style={{
              background: '#161b22',
              borderColor: 'rgba(255, 255, 255, 0.08)',
              color: '#eef2f6',
              height: '36px'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.18)';
              e.currentTarget.style.background = '#1b222c';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
              e.currentTarget.style.background = '#161b22';
            }}
          >
            Log In
          </button>
          <button 
            className="px-4 py-2 rounded-md text-sm font-semibold transition-all"
            style={{
              background: '#2DD4BF',
              color: '#052e2d',
              height: '36px',
              border: '1px solid #2DD4BF'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.filter = 'brightness(1.06)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.filter = 'brightness(1)';
            }}
          >
            Start Free
          </button>
        </div>
      </div>
    </header>
  );
}
