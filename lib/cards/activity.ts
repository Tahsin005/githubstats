import { DayContribution, UserContributionData } from "../github";
import { CardTheme } from "../themes";
import { formatNumber } from "./streak";

export interface ActivityCardOptions {
  theme: CardTheme;
  hideBorder?: boolean;
  borderRadius?: number;
  days?: number;
}

interface Point {
  x: number;
  y: number;
  date: string;
  count: number;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function formatShortDate(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${months[monthIdx] ?? parts[1]} ${day}`;
}

/**
 * Build a smooth cubic-bezier SVG path through `points`, clamping control points
 * vertically to `[minY, maxY]` so the curve never dips below the baseline.
 */
function buildSmoothPaths(
  points: Point[],
  minY: number,
  maxY: number
): { linePath: string; areaPath: string } {
  if (points.length === 0) {
    return { linePath: "", areaPath: "" };
  }
  if (points.length === 1) {
    const p = points[0];
    return {
      linePath: `M ${p.x.toFixed(2)} ${p.y.toFixed(2)}`,
      areaPath: `M ${p.x.toFixed(2)} ${maxY.toFixed(2)} L ${p.x.toFixed(2)} ${p.y.toFixed(2)} L ${p.x.toFixed(2)} ${maxY.toFixed(2)} Z`,
    };
  }

  const clampY = (val: number) => Math.max(minY, Math.min(maxY, val));
  const tension = 0.2;

  let line = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = clampY(p1.y + (p2.y - p0.y) * tension);
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = clampY(p2.y - (p3.y - p1.y) * tension);

    line += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }

  const first = points[0];
  const last = points[points.length - 1];
  const area = `${line} L ${last.x.toFixed(2)} ${maxY.toFixed(2)} L ${first.x.toFixed(2)} ${maxY.toFixed(2)} Z`;

  return { linePath: line, areaPath: area };
}

export function renderActivityCard(
  userData: UserContributionData,
  options: ActivityCardOptions
): string {
  const { theme, hideBorder = false, borderRadius = 12, days = 30 } = options;
  const clampedDays = Math.max(7, Math.min(90, Number.isFinite(days) ? days : 30));

  const todayIso = new Date().toISOString().slice(0, 10);
  const upToToday = userData.days.filter((d) => d.date <= todayIso);
  const sourceDays: DayContribution[] =
    upToToday.length > 0 ? upToToday : userData.days;
  const windowDays = sourceDays.slice(-clampedDays);

  const displayName = userData.name || userData.username;
  const title = `${displayName}'s Activity`;

  const windowTotal = windowDays.reduce((sum, d) => sum + d.contributionCount, 0);
  let peakDay: DayContribution = windowDays[0] ?? { date: todayIso, contributionCount: 0 };
  for (const d of windowDays) {
    if (d.contributionCount > peakDay.contributionCount) {
      peakDay = d;
    }
  }
  const avgPerDay =
    windowDays.length > 0 ? (windowTotal / windowDays.length).toFixed(1) : "0.0";

  // Chart geometry inside 495x195 card
  const plotLeft = 44;
  const plotRight = 468;
  const plotTop = 58;
  const plotBottom = 154;
  const plotWidth = plotRight - plotLeft;
  const plotHeight = plotBottom - plotTop;

  const rawMax = Math.max(peakDay.contributionCount, 0);
  const maxYVal = rawMax <= 4 ? 4 : Math.ceil(rawMax / 2) * 2;
  const midYVal = Math.round(maxYVal / 2);

  const points: Point[] = windowDays.map((d, idx) => {
    const xRatio = windowDays.length > 1 ? idx / (windowDays.length - 1) : 0.5;
    const yRatio = maxYVal > 0 ? d.contributionCount / maxYVal : 0;
    return {
      x: plotLeft + xRatio * plotWidth,
      y: plotBottom - yRatio * plotHeight,
      date: d.date,
      count: d.contributionCount,
    };
  });

  const { linePath, areaPath } = buildSmoothPaths(points, plotTop, plotBottom);

  const peakPoint =
    points.reduce<Point | null>(
      (best, p) => (!best || p.count > best.count ? p : best),
      null
    ) ?? null;

  // Pick 4 evenly spaced X-axis date labels
  const xTickIndices =
    points.length >= 4
      ? [
          0,
          Math.floor((points.length - 1) / 3),
          Math.floor(((points.length - 1) * 2) / 3),
          points.length - 1,
        ]
      : points.map((_, idx) => idx);

  const xTicksSvg = xTickIndices
    .map((idx, i) => {
      const p = points[idx];
      if (!p) return "";
      const anchor =
        i === 0 ? "start" : i === xTickIndices.length - 1 ? "end" : "middle";
      return `<text x="${p.x.toFixed(1)}" y="174" class="axis-label" text-anchor="${anchor}">${escapeXml(formatShortDate(p.date))}</text>`;
    })
    .join("\n  ");

  const yMid = plotTop + plotHeight / 2;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 495 195" width="495" height="195" fill="none" role="img" aria-label="${escapeXml(title)}">
  <defs>
    <linearGradient id="activityAreaGrad" x1="0" y1="${plotTop}" x2="0" y2="${plotBottom}" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${theme.ring}" stop-opacity="0.38" />
      <stop offset="100%" stop-color="${theme.ring}" stop-opacity="0.02" />
    </linearGradient>
    <style>
      .title {
        font: 700 15px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        fill: ${theme.currStreakNum};
      }
      .meta-label {
        font: 500 11px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        fill: ${theme.labels};
      }
      .meta-value {
        font: 700 11.5px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        fill: ${theme.sideNums};
      }
      .axis-label {
        font: 500 10px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        fill: ${theme.labels};
      }
      .peak-badge {
        font: 700 10px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        fill: ${theme.dates};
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

  <!-- Title & Accent Dot -->
  <g transform="translate(24, 30)">
    <circle cx="5" cy="-5" r="4" fill="${theme.ring}" />
    <text x="16" y="0" class="title">${escapeXml(title)}</text>
  </g>

  <!-- Summary Metrics (Top Right) -->
  <g transform="translate(470, 30)" text-anchor="end">
    <text x="0" y="0" class="meta-label">
      Last ${windowDays.length}d: <tspan class="meta-value">${formatNumber(windowTotal)}</tspan> · Avg: <tspan class="meta-value">${avgPerDay}/d</tspan>
    </text>
  </g>

  <!-- Horizontal Gridlines & Y-Axis Labels -->
  <line x1="${plotLeft}" y1="${plotTop}" x2="${plotRight}" y2="${plotTop}" stroke="${theme.stroke}" stroke-width="1" stroke-dasharray="3 3" opacity="0.6" />
  <text x="${plotLeft - 8}" y="${plotTop + 3}" class="axis-label" text-anchor="end">${maxYVal}</text>

  <line x1="${plotLeft}" y1="${yMid}" x2="${plotRight}" y2="${yMid}" stroke="${theme.stroke}" stroke-width="1" stroke-dasharray="3 3" opacity="0.6" />
  <text x="${plotLeft - 8}" y="${yMid + 3}" class="axis-label" text-anchor="end">${midYVal}</text>

  <line x1="${plotLeft}" y1="${plotBottom}" x2="${plotRight}" y2="${plotBottom}" stroke="${theme.stroke}" stroke-width="1" opacity="0.85" />
  <text x="${plotLeft - 8}" y="${plotBottom + 3}" class="axis-label" text-anchor="end">0</text>

  <!-- Area & Line Path -->
  <g class="fade-item">
    ${areaPath ? `<path d="${areaPath}" fill="url(#activityAreaGrad)" />` : ""}
    ${linePath ? `<path d="${linePath}" stroke="${theme.ring}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none" />` : ""}
  </g>

  <!-- Peak Marker -->
  ${
    peakPoint && peakPoint.count > 0
      ? `<g class="fade-item">
    <circle cx="${peakPoint.x.toFixed(2)}" cy="${peakPoint.y.toFixed(2)}" r="5" fill="${theme.dates}" opacity="0.22" />
    <circle cx="${peakPoint.x.toFixed(2)}" cy="${peakPoint.y.toFixed(2)}" r="2.8" fill="${theme.dates}" stroke="${theme.background}" stroke-width="1.2" />
    <text x="${Math.min(plotRight - 4, Math.max(plotLeft + 24, peakPoint.x)).toFixed(1)}" y="${Math.max(plotTop - 6, peakPoint.y - 8).toFixed(1)}" class="peak-badge" text-anchor="middle">Peak ${peakPoint.count}</text>
  </g>`
      : ""
  }

  <!-- X-Axis Date Labels -->
  ${xTicksSvg}
</svg>`;
}
