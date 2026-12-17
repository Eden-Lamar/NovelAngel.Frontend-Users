import React from "react";

/**
 * Reusable brush-stroke "NEW" badge wrapper.
 *
 * @param {React.ReactNode} children - The element to wrap
 * @param {boolean} show - Toggle visibility
 * @param {string} label - Badge text (defaults to "NEW")
 * @param {"brand" | "crimson" | "gold"} variant - Color theme
 * @param {"top-left" | "top-right"} position - Corner placement
 * @param {string} className - Extra classes for the wrapper
 */

const THEMES = {
  brand: { start: "#E4883E", end: "#06b6d4", text: "#050b18" },
  crimson: { start: "#ef4444", end: "#f97316", text: "#ffffff" },
  gold: { start: "#fbbf24", end: "#d97706", text: "#0a0c14" },
};

// Loaded, blunt start on the left; torn, drying tail on the right
const BODY =
  "M10 17C14 12 22 13 30 11C48 7 66 10 84 8C93 7 101 10 108 9L99 13L116 14L103 18L112 21L101 23L119 27L104 29L110 33L97 34L106 38C94 37 88 41 74 40C56 39 42 43 27 42C20 42 13 45 9 41L15 38C7 38 4 34 9 31L3 28C9 26 5 22 10 21Z";

// Stray hairs: [path, thickness]
const BRISTLES = [
  ["M2 19Q12 17 26 16", 1.4],
  ["M1 35Q10 37 22 36", 1],
  ["M13 46Q30 43 52 42", 1.3],
  ["M58 7Q84 4 110 5", 1.1],
  ["M92 12Q108 10 120 11", 1.8],
  ["M90 32Q106 32 120 34", 1.2],
  ["M80 42Q98 42 114 40", 1.6],
  ["M22 10Q32 8 46 8", 0.8],
];

// Gaps where the brush ran dry
const DRY_STREAKS = [
  ["M80 13Q100 13 120 16", 1.3],
  ["M88 20Q104 19 120 21", 0.8],
  ["M86 27Q102 27 120 25", 1.1],
  ["M74 36Q96 34 118 37", 1.4],
  ["M2 25Q10 24 24 24", 0.9],
];

function NewBadge({
  children,
  show = false,
  label = "NEW",
  variant = "brand",
  position = "top-right",
  className = "",
}) {
  // Unique IDs per instance (colons stripped so url(#…) is safe everywhere)
  const id = React.useId().replace(/:/g, "");

  if (!show) return <>{children}</>;

  const theme = THEMES[variant] || THEMES.brand;
  const positionClasses =
    position === "top-right"
      ? "-top-2 -right-3 rotate-[10deg] group-hover:rotate-[15deg]"
      : "-top-2 -left-2 -rotate-[11deg] group-hover:-rotate-[6deg]";

  return (
    <span className={`relative inline-flex items-center group select-none ${className}`}>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute z-10 w-[48px] h-[21px] transition-transform duration-300 ease-out drop-shadow-[0_1px_3px_rgba(0,0,0,0.35)] ${positionClasses}`}
      >
        <svg viewBox="0 0 120 52" className="w-full h-full overflow-visible">
          <defs>
            {/* userSpaceOnUse so thin bristles get the same gradient as the body */}
            <linearGradient id={`g${id}`} gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="120" y2="32">
              <stop offset="0%" stopColor={theme.start} />
              <stop offset="100%" stopColor={theme.end} />
            </linearGradient>

            {/* Stretched noise roughens the edges along the stroke direction */}
            <filter id={`f${id}`} x="-20%" y="-40%" width="140%" height="180%">
              <feTurbulence type="fractalNoise" baseFrequency="0.035 0.3" numOctaves="3" seed="7" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="7" xChannelSelector="R" yChannelSelector="G" />
            </filter>

            <mask id={`m${id}`} maskUnits="userSpaceOnUse" x="-10" y="-10" width="140" height="72">
              <rect x="-10" y="-10" width="140" height="72" fill="white" />
              {DRY_STREAKS.map(([d, w]) => (
                <path key={d} d={d} stroke="black" strokeWidth={w} strokeLinecap="round" fill="none" />
              ))}
            </mask>
          </defs>

          <g filter={`url(#f${id})`}>
            <g mask={`url(#m${id})`}>
              <path d={BODY} fill={`url(#g${id})`} />
              {BRISTLES.map(([d, w]) => (
                <path key={d} d={d} stroke={`url(#g${id})`} strokeWidth={w} strokeLinecap="round" fill="none" />
              ))}
            </g>
            {/* Paint flecks */}
            <circle cx="115" cy="45" r="1.6" fill={theme.end} />
            <circle cx="108" cy="47" r="0.9" fill={theme.end} />
            <circle cx="3" cy="42" r="1.1" fill={theme.start} />
          </g>

          {/* Label sits outside the filter so it stays crisp */}
          <text
            x="56"
            y="33"
            textAnchor="middle"
            fill={theme.text}
            fontFamily="system-ui, -apple-system, sans-serif"
            fontWeight="900"
            fontStyle="italic"
            fontSize="22"
            letterSpacing="1.5"
          >
            {label}
          </text>
        </svg>
      </span>

      {children}
    </span>
  );
}

export default NewBadge;