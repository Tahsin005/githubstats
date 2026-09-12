import { UserContributionData } from "./github";

export interface StreakStats {
  totalContributions: number;
  totalRange: {
    start: string;
    end: string;
    formatted: string;
  };
  currentStreak: {
    count: number;
    start: string | null;
    end: string | null;
    formatted: string;
  };
  longestStreak: {
    count: number;
    start: string | null;
    end: string | null;
    formatted: string;
  };
}

const MONTHS = [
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

export function formatDate(dateStr: string, includeYear = true): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  const monthName = MONTHS[month - 1] || "";
  return includeYear ? `${monthName} ${day}, ${year}` : `${monthName} ${day}`;
}

export function formatDateRange(
  startStr: string | null,
  endStr: string | null,
  isOngoing = false
): string {
  if (!startStr || !endStr) {
    return isOngoing ? "Present" : "None";
  }

  const [startYear] = startStr.split("-").map(Number);
  const [endYear] = endStr.split("-").map(Number);

  const formattedStart = formatDate(startStr, true);

  if (isOngoing) {
    return `${formattedStart} - Present`;
  }

  // If same year, omit year from second date
  if (startYear === endYear) {
    const formattedEnd = formatDate(endStr, false);
    return `${formattedStart} - ${formattedEnd}`;
  }

  const formattedEnd = formatDate(endStr, true);
  return `${formattedStart} - ${formattedEnd}`;
}

export function getTodayInTimezone(timezone?: string): string {
  try {
    const now = new Date();
    if (timezone) {
      const formatter = new Intl.DateTimeFormat("en-CA", {
        timeZone: timezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      });
      return formatter.format(now); // returns YYYY-MM-DD
    }
  } catch {
    // If timezone is invalid, fallback to UTC
  }
  return new Date().toISOString().split("T")[0];
}

export function calculateStreaks(
  userData: UserContributionData,
  timezone?: string
): StreakStats {
  const todayStr = getTodayInTimezone(timezone);

  // Filter only days up to today
  const sortedDays = userData.days
    .filter((d) => d.date <= todayStr)
    .sort((a, b) => a.date.localeCompare(b.date));

  // 1. Longest Streak
  let longestCount = 0;
  let longestStart: string | null = null;
  let longestEnd: string | null = null;

  let currentRunCount = 0;
  let currentRunStart: string | null = null;

  for (let i = 0; i < sortedDays.length; i++) {
    const day = sortedDays[i];
    if (day.contributionCount > 0) {
      if (currentRunCount === 0) {
        currentRunStart = day.date;
      }
      currentRunCount++;
      if (currentRunCount > longestCount) {
        longestCount = currentRunCount;
        longestStart = currentRunStart;
        longestEnd = day.date;
      }
    } else {
      currentRunCount = 0;
      currentRunStart = null;
    }
  }

  // 2. Current Streak
  let currentStreakCount = 0;
  let currentStreakStart: string | null = null;
  let currentStreakEnd: string | null = null;

  const lastIndex = sortedDays.length - 1;
  let startIndex = -1;

  if (lastIndex >= 0) {
    const lastDay = sortedDays[lastIndex];
    if (lastDay.contributionCount > 0) {
      // User committed today
      startIndex = lastIndex;
    } else if (lastIndex > 0 && sortedDays[lastIndex - 1].contributionCount > 0) {
      // User hasn't committed today yet, but committed yesterday (streak still active)
      startIndex = lastIndex - 1;
    }
  }

  if (startIndex >= 0) {
    currentStreakEnd = sortedDays[startIndex].date;
    for (let i = startIndex; i >= 0; i--) {
      if (sortedDays[i].contributionCount > 0) {
        currentStreakCount++;
        currentStreakStart = sortedDays[i].date;
      } else {
        break;
      }
    }
  }

  // Date range for Total Contributions (from join date or first day recorded to today)
  const firstContributionDate =
    userData.days.find((d) => d.contributionCount > 0)?.date ||
    userData.createdAt.split("T")[0];

  return {
    totalContributions: userData.totalContributions,
    totalRange: {
      start: firstContributionDate,
      end: todayStr,
      formatted: formatDateRange(firstContributionDate, todayStr, true),
    },
    currentStreak: {
      count: currentStreakCount,
      start: currentStreakStart,
      end: currentStreakEnd,
      formatted: currentStreakCount > 0
        ? formatDateRange(currentStreakStart, currentStreakEnd)
        : "None",
    },
    longestStreak: {
      count: longestCount,
      start: longestStart,
      end: longestEnd,
      formatted: longestCount > 0
        ? formatDateRange(longestStart, longestEnd)
        : "None",
    },
  };
}
