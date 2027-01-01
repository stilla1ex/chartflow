export function ChartFlowLogo() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="flex-shrink-0"
    >
      {/* Background circle */}
      <circle cx="16" cy="16" r="14" fill="#18A57A" opacity="0.1" />

      {/* Chart bars forming uptrend */}
      <rect x="6" y="18" width="3" height="8" fill="#18A57A" />
      <rect x="11" y="14" width="3" height="12" fill="#18A57A" />
      <rect x="16" y="10" width="3" height="16" fill="#18A57A" />
      <rect x="21" y="8" width="3" height="18" fill="#18A57A" />
      <rect x="26" y="6" width="3" height="20" fill="#18A57A" />

      {/* Accent line showing motion */}
      <path d="M 6 20 Q 11 15 16 12 T 26 8" stroke="#18A57A" strokeWidth="1.5" fill="none" opacity="0.5" />
    </svg>
  );
}

export function ChartFlowLogoDark() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="flex-shrink-0"
    >
      <circle cx="16" cy="16" r="14" fill="#18A57A" opacity="0.15" />
      <rect x="6" y="18" width="3" height="8" fill="#18A57A" />
      <rect x="11" y="14" width="3" height="12" fill="#18A57A" />
      <rect x="16" y="10" width="3" height="16" fill="#18A57A" />
      <rect x="21" y="8" width="3" height="18" fill="#18A57A" />
      <rect x="26" y="6" width="3" height="20" fill="#18A57A" />
      <path d="M 6 20 Q 11 15 16 12 T 26 8" stroke="#18A57A" strokeWidth="1.5" fill="none" opacity="0.5" />
    </svg>
  );
}
