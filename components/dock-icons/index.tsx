// Original app-icon drawings for the dock. 64x64 artboards, rendered at ~48px.
// Gradient ids are prefixed per icon so several icons can share one document.

type IconProps = { className?: string };

const TILE = "M14 0h36c8.84 0 14 5.16 14 14v36c0 8.84-5.16 14-14 14H14C5.16 64 0 58.84 0 50V14C0 5.16 5.16 0 14 0Z";

function Sheen({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={TILE} fill={`url(#${id}-sheen)`} />
      <path d={TILE} fill="none" stroke="#000" strokeOpacity="0.08" strokeWidth="1" />
    </>
  );
}

export function FinderIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="fi-l" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5fb8ff" />
          <stop offset="1" stopColor="#1f6fe0" />
        </linearGradient>
        <linearGradient id="fi-r" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2f7ff" />
          <stop offset="1" stopColor="#c9dcf5" />
        </linearGradient>
        <clipPath id="fi-clip"><path d={TILE} /></clipPath>
      </defs>
      <g clipPath="url(#fi-clip)">
        <rect width="64" height="64" fill="url(#fi-r)" />
        {/* Left half with a profile nose along the split. */}
        <path d="M0 0h35c-2 8-4.5 16-6 24-.6 3 .4 4.4 3.4 4.6l2.6.2c-1.4 9-2.6 18-3.2 35.2H0Z" fill="url(#fi-l)" />
      </g>
      {/* Eyes */}
      <rect x="18" y="17" width="4" height="11" rx="2" fill="#0c2a55" />
      <rect x="42" y="17" width="4" height="11" rx="2" fill="#0c2a55" />
      {/* Smile across both halves */}
      <path d="M15 41c9 7 25 7 34 0" fill="none" stroke="#0c2a55" strokeWidth="3.2" strokeLinecap="round" />
      <Sheen id="fi" />
    </svg>
  );
}

export function PhotosIcon({ className }: IconProps) {
  const petals = ["#ff9f0a", "#ffd60a", "#8bd448", "#34c3a0", "#3a9bff", "#7a5cff", "#e64bd4", "#ff4f5e"];
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ph-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#eef0f3" />
        </linearGradient>
      </defs>
      <path d={TILE} fill="url(#ph-bg)" />
      <g transform="translate(32 32)" style={{ mixBlendMode: "multiply" }}>
        {petals.map((c, i) => (
          <rect
            key={c}
            x="-5.5"
            y="-21"
            width="11"
            height="17"
            rx="5.5"
            fill={c}
            fillOpacity="0.82"
            transform={`rotate(${i * 45})`}
          />
        ))}
      </g>
      <Sheen id="ph" />
    </svg>
  );
}

export function MailIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ma-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4fb4ff" />
          <stop offset="1" stopColor="#1366e8" />
        </linearGradient>
        <linearGradient id="ma-env" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e3ecf8" />
        </linearGradient>
      </defs>
      <path d={TILE} fill="url(#ma-bg)" />
      <rect x="11" y="19" width="42" height="28" rx="4" fill="url(#ma-env)" />
      <path d="M12.5 21.5 32 35.5l19.5-14" fill="none" stroke="#8fb3e0" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M12.5 45 26 31.5M51.5 45 38 31.5" fill="none" stroke="#b9cfeb" strokeWidth="1.6" strokeLinecap="round" />
      <Sheen id="ma" />
    </svg>
  );
}

export function SafariIcon({ className }: IconProps) {
  const ticks = Array.from({ length: 36 }, (_, i) => i * 10);
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="sa-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e6e9ee" />
        </linearGradient>
        <radialGradient id="sa-face" cx="0.5" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#5ed0ff" />
          <stop offset="1" stopColor="#1462e6" />
        </radialGradient>
      </defs>
      <path d={TILE} fill="url(#sa-bg)" />
      <circle cx="32" cy="32" r="24" fill="url(#sa-face)" />
      <g stroke="#fff" strokeLinecap="round" transform="translate(32 32)">
        {ticks.map((a) => (
          <line
            key={a}
            x1="0"
            y1={a % 90 === 0 ? -16.5 : -19}
            x2="0"
            y2="-21.5"
            strokeWidth={a % 90 === 0 ? 1.6 : 0.9}
            strokeOpacity={a % 90 === 0 ? 1 : 0.7}
            transform={`rotate(${a})`}
          />
        ))}
      </g>
      <g transform="rotate(40 32 32)">
        <path d="M32 12.5 36.2 32h-8.4Z" fill="#ff3b30" />
        <path d="M32 51.5 27.8 32h8.4Z" fill="#f4f6fa" />
        <circle cx="32" cy="32" r="1.8" fill="#fff" stroke="#c7ccd4" strokeWidth="0.6" />
      </g>
      <Sheen id="sa" />
    </svg>
  );
}
