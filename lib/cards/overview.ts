import { UserOverviewStats } from "../github";
import { CardTheme } from "../themes";
import { formatNumber } from "./streak";

export interface OverviewCardOptions {
  theme: CardTheme;
  hideBorder?: boolean;
  borderRadius?: number;
}

export function renderOverviewCard(
  stats: UserOverviewStats,
  options: OverviewCardOptions
): string {
  const { theme, hideBorder = false, borderRadius = 12 } = options;
  const displayName = stats.name || stats.username;
  const title = `${displayName}'s GitHub Stats`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 495 195" width="495" height="195" fill="none" role="img" aria-label="${escapeXml(title)}">
  <defs>
    <style>
      .title {
        font: 700 15px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        fill: ${theme.currStreakNum};
      }
      .stat-label {
        font: 500 12.5px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        fill: ${theme.labels};
      }
      .stat-value {
        font: 700 13px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        fill: ${theme.sideNums};
        text-anchor: end;
      }
      .icon {
        fill: ${theme.ring};
      }
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      .fade-item {
        animation: fadeIn 0.5s ease-out forwards;
      }
    </style>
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

  <!-- Title & Dot -->
  <circle cx="32" cy="27" r="3.5" fill="${theme.fire}" />
  <text x="44" y="32" class="title">${escapeXml(title)}</text>

  <!-- Horizontal divider -->
  <line x1="28" y1="44" x2="467" y2="44" stroke="${theme.stroke}" stroke-width="1.2" stroke-linecap="round" />

  <!-- Row 1: Total Stars -->
  <g class="fade-item">
    <g transform="translate(28, 56)">
      <path class="icon" d="M7 0L8.8 4.6L14 5.3L10.5 8.7L11.4 13.6L7 11.2L2.6 13.6L3.5 8.7L0 5.3L5.2 4.6L7 0Z" />
    </g>
    <text x="52" y="68" class="stat-label">Total Stars Earned</text>
    <text x="465" y="68" class="stat-value">${formatNumber(stats.totalStars)}</text>
  </g>

  <!-- Row 2: Total Commits (All-Time) -->
  <g class="fade-item">
    <g transform="translate(28, 81)">
      <path class="icon" d="M7 2a5 5 0 00-4.9 4.1H0V7.9h2.1A5 5 0 007 12a5 5 0 004.9-4.1H14V6.1h-2.1A5 5 0 007 2zm0 8.3a3.3 3.3 0 110-6.6 3.3 3.3 0 010 6.6z" />
    </g>
    <text x="52" y="93" class="stat-label">Total Commits</text>
    <text x="465" y="93" class="stat-value">${formatNumber(stats.totalCommits)}</text>
  </g>

  <!-- Row 3: Total Contributions (All-Time) -->
  <g class="fade-item">
    <g transform="translate(28, 106)">
      <path class="icon" d="M0 2a2 2 0 012-2h10a2 2 0 012 2v10a2 2 0 01-2 2H2a2 2 0 01-2-2V2zm2.5 1.5v7h9v-7h-9z" />
    </g>
    <text x="52" y="118" class="stat-label">Total Contributions</text>
    <text x="465" y="118" class="stat-value">${formatNumber(stats.totalContributions)}</text>
  </g>

  <!-- Row 4: Pull Requests -->
  <g class="fade-item">
    <g transform="translate(28, 131)">
      <path class="icon" d="M4 1.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3zM1.5 10a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm9-7a1.5 1.5 0 100 3 1.5 1.5 0 000-3zM3 5.2v4.6a2 2 0 001.5 1.9v-.8a1 1 0 011-1h1.5a2 2 0 001.5-1.9V5.2a2 2 0 00-1.5-1.9V2.5a1 1 0 01-1-1H4.5a2 2 0 00-1.5 1.9v1.9z" />
    </g>
    <text x="52" y="143" class="stat-label">Total Pull Requests</text>
    <text x="465" y="143" class="stat-value">${formatNumber(stats.totalPRs)}</text>
  </g>

  <!-- Row 5: Contributed to -->
  <g class="fade-item">
    <g transform="translate(28, 156)">
      <path class="icon" d="M1 2.5A1.5 1.5 0 012.5 1h9A1.5 1.5 0 0113 2.5v9a1.5 1.5 0 01-1.5 1.5h-9A1.5 1.5 0 011 11.5v-9zm2.5 1.5v6h7v-6h-7z" />
    </g>
    <text x="52" y="168" class="stat-label">Contributed to (Repos)</text>
    <text x="465" y="168" class="stat-value">${formatNumber(stats.contributedTo)}</text>
  </g>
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
