interface LogoIconProps {
  size?: number;
  className?: string;
}

export function LogoIcon({ size = 32, className }: LogoIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Neon glow filter */}
      <defs>
        <filter id="neon-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id="neon-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a78bfa" />
          <stop offset="50%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
        <linearGradient id="screen-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#6366f1" stopOpacity="0.15" />
        </linearGradient>
        <linearGradient id="bar-wave" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#7c3aed" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#6366f1" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      {/* Monitor body / Server rack outline */}
      <rect
        x="3"
        y="5"
        width="26"
        height="20"
        rx="2.5"
        stroke="url(#neon-grad)"
        strokeWidth="1.8"
        fill="none"
        filter="url(#neon-glow)"
      />

      {/* Screen interior */}
      <rect
        x="5.5"
        y="7.5"
        width="21"
        height="13"
        rx="1.5"
        fill="url(#screen-grad)"
        stroke="#7c3aed"
        strokeWidth="0.4"
        strokeOpacity="0.3"
      />

      {/* Database cylinder on screen */}
      <ellipse cx="11" cy="11" rx="2.8" ry="1.2" stroke="url(#neon-grad)" strokeWidth="0.9" fill="none" opacity="0.8" />
      <path d="M8.2 11v3.5c0 .66 1.25 1.2 2.8 1.2s2.8-.54 2.8-1.2V11" stroke="url(#neon-grad)" strokeWidth="0.9" fill="none" opacity="0.8" />

      {/* Replication flow arrows */}
      <path
        d="M16 12.5l2.5-1.5-2.5-1.5v1H13v1h3v1z"
        fill="#a78bfa"
        opacity="0.7"
      />
      <path
        d="M20 13a2 2 0 100-4 2 2 0 000 4z"
        stroke="url(#neon-grad)"
        strokeWidth="0.8"
        fill="none"
        opacity="0.6"
      />

      {/* Activity bars (like a waveform) */}
      <rect x="18.5" y="15" width="2" height="2.5" rx="0.4" fill="url(#bar-wave)" opacity="0.7" />
      <rect x="21.5" y="14" width="2" height="3.5" rx="0.4" fill="url(#bar-wave)" opacity="0.85" />
      <rect x="24.5" y="13" width="2" height="4.5" rx="0.4" fill="url(#bar-wave)" opacity="1" />

      {/* Stand */}
      <rect x="14" y="25" width="4" height="1.5" rx="0.4" fill="#7c3aed" opacity="0.6" />
      <rect x="12" y="26.5" width="8" height="1" rx="0.3" fill="#7c3aed" opacity="0.4" />

      {/* Small pulsing dot */}
      <circle cx="27" cy="7" r="0.8" fill="#a78bfa" opacity="0.8">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
      </circle>
    </svg>
  );
}
