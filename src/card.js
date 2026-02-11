/**
 * Streak Stats — SVG Card Generator
 * Generates a clean, animated SVG card with:
 *   - Total Contributions
 *   - Current Streak (with flame icon)
 *   - Longest Streak
 *
 * Default theme: #a500fd (purple) + white on dark background.
 */

function escapeXml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDateRange(start, end) {
  if (!start) return "";
  const fmt = (d) => {
    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];
    const date = new Date(d + "T00:00:00Z");
    return `${months[date.getUTCMonth()]} ${date.getUTCDate()}`;
  };
  if (!end || start === end) return fmt(start);
  return `${fmt(start)} - ${fmt(end)}`;
}

function numberWithCommas(n) {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function generateCard(data, options = {}) {
  const {
    hideBorder = false,
    borderRadius = 6,
    background = null,
    accent = null,
  } = options;

  // Theme colors
  const PURPLE = accent || "#a500fd";
  const WHITE = "#ffffff";
  const GRAY = "#8b949e";
  const LIGHT_GRAY = "#c9d1d9";
  const BG_DARK = background || "#0d1117";
  const BG_LIGHT = "#161b22";

  // Card dimensions
  const W = 495;
  const H = 195;
  const COL = W / 3;
  const cx1 = COL / 2;
  const cx2 = COL + COL / 2;
  const cx3 = COL * 2 + COL / 2;

  const border = hideBorder
    ? ""
    : `stroke="${PURPLE}" stroke-width="1" stroke-opacity="0.6"`;

  // Date range strings
  const totalRange = data.firstDate
    ? `${formatDateRange(data.firstDate, null)} - Present`
    : "";

  const currentRange =
    data.currentStreak > 0
      ? formatDateRange(data.currentStreakStart, data.currentStreakEnd)
      : "";

  const longestRange =
    data.longestStreak > 0
      ? formatDateRange(data.longestStreakStart, data.longestStreakEnd)
      : "";

  // Flame visibility
  const showFlame = data.currentStreak > 0;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <style>
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes flicker {
      0%, 100% { opacity: 0.7; transform: scale(1); }
      50% { opacity: 1; transform: scale(1.06); }
    }
    @keyframes glowPulse {
      0%, 100% { filter: url(#glow); }
      50% { filter: url(#glow-strong); }
    }
    .num {
      font: 700 28px 'Segoe UI', Ubuntu, Roboto, sans-serif;
      fill: ${WHITE};
    }
    .num-accent {
      font: 700 28px 'Segoe UI', Ubuntu, Roboto, sans-serif;
      fill: ${PURPLE};
      animation: glowPulse 3s ease-in-out infinite;
    }
    .label {
      font: 600 11px 'Segoe UI', Ubuntu, Roboto, sans-serif;
      fill: ${GRAY};
      text-transform: uppercase;
      letter-spacing: 0.6px;
    }
    .range {
      font: 400 10px 'Segoe UI', Ubuntu, Roboto, sans-serif;
      fill: ${LIGHT_GRAY};
      opacity: 0.75;
    }
    .c1 { animation: fadeIn 0.6s 0.1s both; }
    .c2 { animation: fadeIn 0.6s 0.3s both; }
    .c3 { animation: fadeIn 0.6s 0.5s both; }
    .flame { animation: flicker 2s ease-in-out infinite; transform-origin: center; }
  </style>

  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${BG_LIGHT}"/>
      <stop offset="100%" stop-color="${BG_DARK}"/>
    </linearGradient>
    <linearGradient id="flame-outer" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${PURPLE}" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="${PURPLE}" stop-opacity="0.9"/>
    </linearGradient>
    <linearGradient id="flame-inner" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${WHITE}"/>
      <stop offset="100%" stop-color="${PURPLE}"/>
    </linearGradient>
    <filter id="glow">
      <feGaussianBlur stdDeviation="2" result="b"/>
      <feMerge>
        <feMergeNode in="b"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <filter id="glow-strong">
      <feGaussianBlur stdDeviation="3.5" result="b"/>
      <feMerge>
        <feMergeNode in="b"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <filter id="flame-glow">
      <feGaussianBlur stdDeviation="4" result="b"/>
      <feMerge>
        <feMergeNode in="b"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="${W}" height="${H}" rx="${borderRadius}" fill="url(#bg)" ${border}/>

  <!-- Top accent line -->
  <rect x="${borderRadius}" y="1" width="${W - borderRadius * 2}" height="1.5" rx="0.75" fill="${PURPLE}" opacity="0.25"/>

  <!-- Column dividers -->
  <line x1="${COL}" y1="30" x2="${COL}" y2="${H - 30}" stroke="${PURPLE}" stroke-opacity="0.15" stroke-width="1"/>
  <line x1="${COL * 2}" y1="30" x2="${COL * 2}" y2="${H - 30}" stroke="${PURPLE}" stroke-opacity="0.15" stroke-width="1"/>

  <!-- ═══ Column 1: Total Contributions ═══ -->
  <g class="c1">
    <text x="${cx1}" y="82" text-anchor="middle" class="num">${numberWithCommas(data.totalContributions)}</text>
    <text x="${cx1}" y="108" text-anchor="middle" class="label">Total Contributions</text>
    <text x="${cx1}" y="128" text-anchor="middle" class="range">${escapeXml(totalRange)}</text>
  </g>

  <!-- ═══ Column 2: Current Streak ═══ -->
  <g class="c2">
    ${
      showFlame
        ? `<!-- Flame icon -->
    <g class="flame" filter="url(#flame-glow)" transform="translate(${cx2}, 40)">
      <path d="M0,-18 Q8,-8 8,2 Q8,10 0,14 Q-8,10 -8,2 Q-8,-8 0,-18Z" fill="url(#flame-outer)"/>
      <path d="M0,-12 Q5.5,-4 5.5,1.5 Q5.5,7 0,9.5 Q-5.5,7 -5.5,1.5 Q-5.5,-4 0,-12Z" fill="${PURPLE}"/>
      <path d="M0,-6 Q3,-1 3,2 Q3,4.5 0,5.5 Q-3,4.5 -3,2 Q-3,-1 0,-6Z" fill="${WHITE}" opacity="0.9"/>
    </g>`
        : `<!-- No streak — dimmed indicator -->
    <g transform="translate(${cx2}, 40)" opacity="0.25">
      <path d="M0,-18 Q8,-8 8,2 Q8,10 0,14 Q-8,10 -8,2 Q-8,-8 0,-18Z" fill="${GRAY}"/>
    </g>`
    }
    <text x="${cx2}" y="82" text-anchor="middle" class="${showFlame ? "num-accent" : "num"}">${data.currentStreak}</text>
    <text x="${cx2}" y="108" text-anchor="middle" class="label">Current Streak</text>
    <text x="${cx2}" y="128" text-anchor="middle" class="range">${
      data.currentStreak > 0 ? escapeXml(currentRange) : "No active streak"
    }</text>
  </g>

  <!-- ═══ Column 3: Longest Streak ═══ -->
  <g class="c3">
    <text x="${cx3}" y="82" text-anchor="middle" class="num">${data.longestStreak}</text>
    <text x="${cx3}" y="108" text-anchor="middle" class="label">Longest Streak</text>
    <text x="${cx3}" y="128" text-anchor="middle" class="range">${
      data.longestStreak > 0
        ? escapeXml(longestRange)
        : "Build your streak!"
    }</text>
  </g>

  <!-- Bottom accent line -->
  <rect x="${borderRadius}" y="${H - 3}" width="${W - borderRadius * 2}" height="2" rx="1" fill="${PURPLE}" opacity="0.35"/>
</svg>`.trim();
}

module.exports = { generateCard };
