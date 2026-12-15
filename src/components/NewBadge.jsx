import React from "react";

/**
 * Reusable brush-stroke "NEW" badge wrapper.
 * Wraps any text, link, or card element and positions an angled SVG brush stroke
 * over its top-left (or top-right) corner.
 *
 * @param {React.ReactNode} children - The element to wrap (e.g., "Rewards", a <Link>, etc.)
 * @param {boolean} show - Toggle visibility easily via state or config
 * @param {string} label - Badge text (defaults to "NEW")
 * @param {"brand" | "crimson" | "gold"} variant - Color theme matching Novel Angel
 * @param {"top-left" | "top-right"} position - Corner placement
 * @param {string} className - Optional extra classes for the wrapper
 */
function NewBadge({
  children,
  show = false,
  label = "NEW",
  variant = "brand",
  position = "top-left",
  className = "",
}) {
	
  // Unique gradient ID per instance so multiple badges on the same page don't collide
  const gradientId = React.useId();

  if (!show) return <>{children}</>;

  const gradients = {
    // Matches Novel Angel's signature Gold -> Cyan theme
    brand: {
      start: "#E4883E", // Gold
      end: "#06b6d4",   // Cyan-500
      textColor: "#050b18",
    },
    // High-contrast anime/manga style crimson -> warm amber
    crimson: {
      start: "#ef4444", // Red-500
      end: "#f97316",   // Orange-500
      textColor: "#ffffff",
    },
    // Pure luxury gold
    gold: {
      start: "#fbbf24",
      end: "#d97706",
      textColor: "#0a0c14",
    },
  };

  const activeTheme = gradients[variant] || gradients.brand;

  const positionClasses =
    position === "top-right"
      ? "-top-3.5 -right-4 rotate-[10deg] group-hover:rotate-[16deg]"
      : "-top-3.5 -left-3 -rotate-[12deg] group-hover:-rotate-[6deg]";

  return (
    <span className={`relative inline-flex items-center group select-none ${className}`}>
      {/* Angled SVG Brush-Stroke Tag */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute z-10 w-[44px] h-[20px] transition-transform duration-300 ease-out drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] ${positionClasses}`}
      >
        <svg
          viewBox="0 0 120 52"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full overflow-visible"
        >
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="15%">
              <stop offset="0%" stopColor={activeTheme.start} />
              <stop offset="100%" stopColor={activeTheme.end} />
            </linearGradient>
          </defs>

          {/* Organic curved paint-brush stroke path */}
          <path
            d="M8 22C28 9 76 5 112 12C107 15 115 17 118 19C111 22 115 26 110 29C113 32 106 36 102 38C72 34 32 38 11 46C14 42 5 41 2 38C9 35 3 31 7 28C2 26 6 23 8 22Z"
            fill={`url(#${gradientId})`}
          />

          {/* Bold angled label */}
          <text
            x="58"
            y="29"
            textAnchor="middle"
            fill={activeTheme.textColor}
            fontFamily="system-ui, -apple-system, sans-serif"
            fontWeight="900"
            fontStyle="italic"
            fontSize="21"
            letterSpacing="1.5"
          >
            {label}
          </text>
        </svg>
      </span>

      {/* Wrapped content */}
      {children}
    </span>
  );
}

export default NewBadge;