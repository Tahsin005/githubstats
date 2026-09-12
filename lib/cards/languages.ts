import { UserLanguage } from "../github";
import { CardTheme } from "../themes";

export interface LanguagesCardOptions {
  theme: CardTheme;
  hideBorder?: boolean;
  borderRadius?: number;
}

export function renderLanguagesCard(
  languages: UserLanguage[],
  options: LanguagesCardOptions
): string {
  const { theme, hideBorder = false, borderRadius = 12 } = options;
  const title = "Most Used Languages";

  // Build segmented progress bar
  let currentOffset = 0;
  const barWidth = 439;
  const barX = 28;
  const barY = 62;
  const segments = languages.map((lang) => {
    const width = Math.max(2, (lang.percentage / 100) * barWidth);
    const x = barX + currentOffset;
    currentOffset += width;
    return `<rect x="${x}" y="${barY}" width="${width}" height="10" rx="5" fill="${lang.color || theme.ring}" />`;
  });

  // Calculate coordinates for up to 6 languages (2 columns of 3)
  const leftCol = languages.slice(0, 3);
  const rightCol = languages.slice(3, 6);

  const rowYs = [104, 134, 164];

  const leftItemsSvg = leftCol
    .map((l, i) => {
      const y = rowYs[i];
      const cy = y - 4;
      return `<circle cx="34" cy="${cy}" r="5" fill="${l.color || theme.ring}" />
      <text x="48" y="${y}" class="lang-name">${escapeXml(l.name)}</text>
      <text x="225" y="${y}" class="lang-pct">${l.percentage}%</text>`;
    })
    .join("\n    ");

  const rightItemsSvg = rightCol
    .map((l, i) => {
      const y = rowYs[i];
      const cy = y - 4;
      return `<circle cx="270" cy="${cy}" r="5" fill="${l.color || theme.ring}" />
      <text x="284" y="${y}" class="lang-name">${escapeXml(l.name)}</text>
      <text x="465" y="${y}" class="lang-pct">${l.percentage}%</text>`;
    })
    .join("\n    ");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 495 195" width="495" height="195" fill="none" role="img" aria-label="${title}">
  <defs>
    <style>
      .title {
        font: 700 16px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        fill: ${theme.currStreakNum};
      }
      .lang-name {
        font: 500 13px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        fill: ${theme.labels};
      }
      .lang-pct {
        font: 700 13px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        fill: ${theme.sideNums};
        text-anchor: end;
      }
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      .fade-in {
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
  <circle cx="32" cy="29" r="3.5" fill="${theme.fire}" />
  <text x="44" y="34" class="title">${title}</text>

  <!-- Horizontal divider -->
  <line x1="28" y1="48" x2="467" y2="48" stroke="${theme.stroke}" stroke-width="1.2" stroke-linecap="round" />

  <!-- Progress Bar Background & Segments -->
  <rect x="${barX}" y="${barY}" width="${barWidth}" height="10" rx="5" fill="${theme.stroke}" opacity="0.4" />
  ${segments.join("\n  ")}

  <!-- Legend Items (Explicit Absolute Coordinates) -->
  <g class="fade-in">
    ${leftItemsSvg}
    ${rightItemsSvg}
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
