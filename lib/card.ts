import { StreakStats } from "./streak";
import { CardTheme } from "./themes";

export interface CardOptions {
  theme: CardTheme;
  hideBorder?: boolean;
  borderRadius?: number;
  dateRangeOverride?: string;
}

export function formatNumber(num: number): string {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function renderStreakCard(
  stats: StreakStats,
  options: CardOptions
): string {
  const { theme, hideBorder = false, borderRadius = 10 } = options;

  const totalFormatted = formatNumber(stats.totalContributions);
  const currentFormatted = formatNumber(stats.currentStreak.count);
  const longestFormatted = formatNumber(stats.longestStreak.count);

  const totalRange = options.dateRangeOverride || stats.totalRange.formatted;
  const currentRange = stats.currentStreak.formatted;
  const longestRange = stats.longestStreak.formatted;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 495 195" width="495" height="195" fill="none" role="img" aria-label="GitHub Streak Stats">
  <defs>
    <style>
      .header {
        font: 700 28px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        text-anchor: middle;
      }
      .label {
        font: 500 14px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        text-anchor: middle;
      }
      .streak-label {
        font: 700 14px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        text-anchor: middle;
      }
      .date {
        font: 400 12px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        text-anchor: middle;
      }
      .ring-arc {
        transform-origin: 247.5px 72px;
        transform: rotate(-108deg);
      }
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes scaleIn {
        from { transform: scale(0.8); opacity: 0; }
        to { transform: scale(1); opacity: 1; }
      }
      .animate-fade {
        animation: fadeIn 0.8s ease-in-out forwards;
      }
      .animate-scale {
        animation: scaleIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        transform-origin: 247.5px 72px;
      }
    </style>
    <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${theme.ring}" />
      <stop offset="100%" stop-color="${theme.currStreakNum}" />
    </linearGradient>
  </defs>

  <!-- Card Background -->
  <rect
    x="0.5"
    y="0.5"
    width="494"
    height="194"
    rx="${borderRadius}"
    fill="${theme.background}"
    stroke="${hideBorder ? "none" : theme.border}"
    stroke-width="${hideBorder ? 0 : 1}"
  />

  <!-- Divider 1 -->
  <line x1="165" y1="28" x2="165" y2="167" stroke="${theme.stroke}" stroke-width="1.2" stroke-linecap="round" />

  <!-- Divider 2 -->
  <line x1="330" y1="28" x2="330" y2="167" stroke="${theme.stroke}" stroke-width="1.2" stroke-linecap="round" />

  <!-- Left Column: Total Contributions -->
  <g class="animate-fade">
    <text x="82.5" y="78" fill="${theme.sideNums}" class="header">${totalFormatted}</text>
    <text x="82.5" y="112" fill="${theme.labels}" class="label">Total Contributions</text>
    <text x="82.5" y="142" fill="${theme.dates}" class="date">${totalRange}</text>
  </g>

  <!-- Center Column: Current Streak with Ring & Flame -->
  <g class="animate-scale">
    <!-- Outer Circular Ring with Gap for Flame -->
    <circle
      cx="247.5"
      cy="72"
      r="38"
      stroke="${theme.ring}"
      stroke-width="4.5"
      stroke-linecap="round"
      stroke-dasharray="205 35"
      class="ring-arc"
      fill="none"
    />

    <!-- Flame Icon atop ring -->
    <g transform="translate(239.5, 23)">
      <path
        d="M7.8 0C6.7 2.4 5.3 4.1 3.2 5.8C1.2 7.5 0 10.1 0 12.8C0 17.3 3.6 21 8 21C12.4 21 16 17.3 16 12.8C16 9.5 13.9 6.8 11.7 5.1C11.1 6.8 10 7.9 8.9 8.5C8.4 6.2 8.3 3.4 7.8 0Z"
        fill="${theme.fire}"
      />
      <!-- Inner flame glow/lick -->
      <path
        d="M8 8.5C7.2 9.8 6.4 10.9 5.3 11.9C4.3 12.9 3.7 14.3 3.7 15.8C3.7 18.2 5.6 20.1 8 20.1C10.4 20.1 12.3 18.2 12.3 15.8C12.3 14 11.2 12.5 10 11.5C9.7 12.4 9.1 13.1 8.5 13.5C8.2 12.3 8.2 10.5 8 8.5Z"
        fill="${theme.background}"
        opacity="0.85"
      />
    </g>

    <!-- Current Streak Number -->
    <text x="247.5" y="82" fill="${theme.currStreakNum}" class="header">${currentFormatted}</text>

    <!-- Current Streak Label -->
    <text x="247.5" y="132" fill="${theme.currStreakLabel}" class="streak-label">Current Streak</text>

    <!-- Current Streak Date Range -->
    <text x="247.5" y="156" fill="${theme.dates}" class="date">${currentRange}</text>
  </g>

  <!-- Right Column: Longest Streak -->
  <g class="animate-fade">
    <text x="412.5" y="78" fill="${theme.sideNums}" class="header">${longestFormatted}</text>
    <text x="412.5" y="112" fill="${theme.labels}" class="label">Longest Streak</text>
    <text x="412.5" y="142" fill="${theme.dates}" class="date">${longestRange}</text>
  </g>
</svg>`;
}

export function renderErrorCard(message: string, theme: CardTheme): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 495 195" width="495" height="195" fill="none" role="img" aria-label="GitHub Streak Stats Error">
  <defs>
    <style>
      .error-title {
        font: 700 18px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        text-anchor: middle;
        fill: #f87171;
      }
      .error-desc {
        font: 400 13px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        text-anchor: middle;
        fill: ${theme.labels};
      }
    </style>
  </defs>
  <rect
    x="0.5"
    y="0.5"
    width="494"
    height="194"
    rx="10"
    fill="${theme.background}"
    stroke="#ef4444"
    stroke-width="1"
  />
  <g transform="translate(247.5, 65)">
    <circle cx="0" cy="0" r="22" fill="#ef4444" fill-opacity="0.15" />
    <path d="M-6 -6 L6 6 M6 -6 L-6 6" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round" />
  </g>
  <text x="247.5" y="115" class="error-title">Unable to Load Streak</text>
  <text x="247.5" y="142" class="error-desc">${escapeXml(message)}</text>
</svg>`;
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
