// components/HeroGraphic.tsx

/**
 * On-brand illustration for the hero frame: a calculator with a small upward
 * trend on its screen, in the app's blue palette. Pure SVG, so it scales
 * crisply at any size and ships no extra image asset.
 */
export function HeroGraphic({
  className = "h-full w-full",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      role="img"
      aria-label="Ilustrație: calculator pentru estimarea caloriilor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="hero-graphic-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#eff6ff" />
          <stop offset="1" stopColor="#dbeafe" />
        </linearGradient>
      </defs>

      <rect width="200" height="200" fill="url(#hero-graphic-bg)" />

      {/* Soft accent ring behind the calculator */}
      <circle
        cx="142"
        cy="58"
        r="30"
        fill="none"
        stroke="#bfdbfe"
        strokeWidth="4"
      />

      {/* Calculator body */}
      <rect
        x="54"
        y="40"
        width="92"
        height="120"
        rx="18"
        fill="#ffffff"
        stroke="#1d4ed8"
        strokeWidth="4"
      />

      {/* Screen */}
      <rect
        x="68"
        y="54"
        width="64"
        height="34"
        rx="9"
        fill="#eff6ff"
        stroke="#3b82f6"
        strokeWidth="3"
      />

      {/* Upward trend inside the screen */}
      <path
        d="M75 78 l11 -10 l9 7 l16 -15"
        fill="none"
        stroke="#1d4ed8"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M105 60 h7 v7"
        fill="none"
        stroke="#1d4ed8"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Button grid */}
      <g>
        <circle cx="76" cy="108" r="5.5" fill="#1d4ed8" />
        <circle cx="100" cy="108" r="5.5" fill="#93c5fd" />
        <circle cx="124" cy="108" r="5.5" fill="#93c5fd" />

        <circle cx="76" cy="130" r="5.5" fill="#93c5fd" />
        <circle cx="100" cy="130" r="5.5" fill="#1d4ed8" />
        <circle cx="124" cy="130" r="5.5" fill="#93c5fd" />
      </g>

      {/* Wide action button */}
      <rect x="70" y="144" width="60" height="9" rx="4.5" fill="#3b82f6" />
    </svg>
  );
}
