import { NextRequest, NextResponse } from "next/server";
import { fetchUserContributions } from "./github";
import { calculateStreaks } from "./streak";
import { renderStreakCard, renderErrorCard } from "./card";
import { resolveTheme } from "./themes";

export async function handleStreakRequest(
  req: NextRequest,
  usernameParam?: string
): Promise<NextResponse> {
  const { searchParams } = new URL(req.url);
  const username = usernameParam || searchParams.get("user") || searchParams.get("username");

  const themeName = searchParams.get("theme") || "default";
  const customOverrides = {
    background: searchParams.get("bg_color") ? `#${searchParams.get("bg_color")}` : undefined,
    border: searchParams.get("border_color") ? `#${searchParams.get("border_color")}` : undefined,
    stroke: searchParams.get("stroke_color") ? `#${searchParams.get("stroke_color")}` : undefined,
    ring: searchParams.get("ring_color") ? `#${searchParams.get("ring_color")}` : undefined,
    fire: searchParams.get("fire_color") ? `#${searchParams.get("fire_color")}` : undefined,
    currStreakNum: searchParams.get("curr_streak_num") ? `#${searchParams.get("curr_streak_num")}` : undefined,
    currStreakLabel: searchParams.get("curr_streak_label") ? `#${searchParams.get("curr_streak_label")}` : undefined,
    sideNums: searchParams.get("side_nums") ? `#${searchParams.get("side_nums")}` : undefined,
    labels: searchParams.get("labels") ? `#${searchParams.get("labels")}` : undefined,
    dates: searchParams.get("dates") ? `#${searchParams.get("dates")}` : undefined,
  };

  const theme = resolveTheme(themeName, customOverrides);
  const hideBorder = searchParams.get("hide_border") === "true";
  const borderRadius = searchParams.get("border_radius")
    ? parseInt(searchParams.get("border_radius")!, 10)
    : 10;
  const timezone = searchParams.get("timezone") || undefined;

  const forceRefresh =
    searchParams.get("refresh") === "true" ||
    searchParams.has("_v") ||
    searchParams.get("cache") === "false";

  const headers = {
    "Content-Type": "image/svg+xml; charset=utf-8",
    "Cache-Control": forceRefresh
      ? "no-cache, no-store, must-revalidate, max-age=0"
      : "public, max-age=14400, s-maxage=14400, stale-while-revalidate=86400",
    "Access-Control-Allow-Origin": "*",
  };

  if (!username) {
    const errorSvg = renderErrorCard(
      'Missing "user" parameter (e.g. ?user=username)',
      theme
    );
    return new NextResponse(errorSvg, { status: 200, headers });
  }

  try {
    const userData = await fetchUserContributions(username, forceRefresh);
    const stats = calculateStreaks(userData, timezone);

    const svg = renderStreakCard(stats, {
      theme,
      hideBorder,
      borderRadius,
    });

    return new NextResponse(svg, { status: 200, headers });
  } catch (error: unknown) {
    console.error(`Streak error for "${username}":`, error);
    const message =
      error instanceof Error ? error.message : "Failed to fetch streak data";
    const errorSvg = renderErrorCard(message, theme);
    return new NextResponse(errorSvg, { status: 200, headers });
  }
}

export async function handleOverviewStatsRequest(
  req: NextRequest,
  usernameParam?: string
): Promise<NextResponse> {
  const { searchParams } = new URL(req.url);
  const username = usernameParam || searchParams.get("user") || searchParams.get("username");

  const themeName = searchParams.get("theme") || "liquid_glass";
  const theme = resolveTheme(themeName);
  const hideBorder = searchParams.get("hide_border") === "true";
  const borderRadius = searchParams.get("border_radius")
    ? parseInt(searchParams.get("border_radius")!, 10)
    : 12;

  const forceRefresh =
    searchParams.get("refresh") === "true" ||
    searchParams.has("_v") ||
    searchParams.get("cache") === "false";

  const headers = {
    "Content-Type": "image/svg+xml; charset=utf-8",
    "Cache-Control": forceRefresh
      ? "no-cache, no-store, must-revalidate, max-age=0"
      : "public, max-age=14400, s-maxage=14400, stale-while-revalidate=86400",
    "Access-Control-Allow-Origin": "*",
  };

  if (!username) {
    const errorSvg = renderErrorCard('Missing "user" parameter', theme);
    return new NextResponse(errorSvg, { status: 200, headers });
  }

  try {
    const { fetchUserOverviewStats } = await import("./github");
    const { renderOverviewCard } = await import("./cards/overview");
    const stats = await fetchUserOverviewStats(username, forceRefresh);
    const svg = renderOverviewCard(stats, { theme, hideBorder, borderRadius });
    return new NextResponse(svg, { status: 200, headers });
  } catch (error: unknown) {
    console.error(`Overview stats error for "${username}":`, error);
    const message = error instanceof Error ? error.message : "Failed to fetch stats";
    const errorSvg = renderErrorCard(message, theme);
    return new NextResponse(errorSvg, { status: 200, headers });
  }
}

export async function handleLanguagesRequest(
  req: NextRequest,
  usernameParam?: string
): Promise<NextResponse> {
  const { searchParams } = new URL(req.url);
  const username = usernameParam || searchParams.get("user") || searchParams.get("username");

  const themeName = searchParams.get("theme") || "liquid_glass";
  const theme = resolveTheme(themeName);
  const hideBorder = searchParams.get("hide_border") === "true";
  const borderRadius = searchParams.get("border_radius")
    ? parseInt(searchParams.get("border_radius")!, 10)
    : 12;

  const forceRefresh =
    searchParams.get("refresh") === "true" ||
    searchParams.has("_v") ||
    searchParams.get("cache") === "false";

  const headers = {
    "Content-Type": "image/svg+xml; charset=utf-8",
    "Cache-Control": forceRefresh
      ? "no-cache, no-store, must-revalidate, max-age=0"
      : "public, max-age=14400, s-maxage=14400, stale-while-revalidate=86400",
    "Access-Control-Allow-Origin": "*",
  };

  if (!username) {
    const errorSvg = renderErrorCard('Missing "user" parameter', theme);
    return new NextResponse(errorSvg, { status: 200, headers });
  }

  try {
    const { fetchUserLanguages } = await import("./github");
    const { renderLanguagesCard } = await import("./cards/languages");
    const languages = await fetchUserLanguages(username, forceRefresh);
    const svg = renderLanguagesCard(languages, { theme, hideBorder, borderRadius });
    return new NextResponse(svg, { status: 200, headers });
  } catch (error: unknown) {
    console.error(`Languages error for "${username}":`, error);
    const message = error instanceof Error ? error.message : "Failed to fetch languages";
    const errorSvg = renderErrorCard(message, theme);
    return new NextResponse(errorSvg, { status: 200, headers });
  }
}

export async function handleActivityRequest(
  req: NextRequest,
  usernameParam?: string
): Promise<NextResponse> {
  const { searchParams } = new URL(req.url);
  const username = usernameParam || searchParams.get("user") || searchParams.get("username");

  const themeName = searchParams.get("theme") || "liquid_glass";
  const theme = resolveTheme(themeName);
  const hideBorder = searchParams.get("hide_border") === "true";
  const borderRadius = searchParams.get("border_radius")
    ? parseInt(searchParams.get("border_radius")!, 10)
    : 12;
  const days = searchParams.get("days")
    ? parseInt(searchParams.get("days")!, 10)
    : 30;

  const forceRefresh =
    searchParams.get("refresh") === "true" ||
    searchParams.has("_v") ||
    searchParams.get("cache") === "false";

  const headers = {
    "Content-Type": "image/svg+xml; charset=utf-8",
    "Cache-Control": forceRefresh
      ? "no-cache, no-store, must-revalidate, max-age=0"
      : "public, max-age=14400, s-maxage=14400, stale-while-revalidate=86400",
    "Access-Control-Allow-Origin": "*",
  };

  if (!username) {
    const errorSvg = renderErrorCard('Missing "user" parameter', theme);
    return new NextResponse(errorSvg, { status: 200, headers });
  }

  try {
    const { renderActivityCard } = await import("./cards/activity");
    const userData = await fetchUserContributions(username, forceRefresh);
    const svg = renderActivityCard(userData, { theme, hideBorder, borderRadius, days });
    return new NextResponse(svg, { status: 200, headers });
  } catch (error: unknown) {
    console.error(`Activity graph error for "${username}":`, error);
    const message = error instanceof Error ? error.message : "Failed to fetch activity data";
    const errorSvg = renderErrorCard(message, theme);
    return new NextResponse(errorSvg, { status: 200, headers });
  }
}
