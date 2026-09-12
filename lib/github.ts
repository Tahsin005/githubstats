export interface DayContribution {
  date: string;
  contributionCount: number;
}

export interface UserContributionData {
  username: string;
  name: string | null;
  createdAt: string;
  totalContributions: number;
  totalCommits: number;
  days: DayContribution[];
}

interface CacheEntry {
  data: UserContributionData;
  expiresAt: number;
}

// In-memory cache: 1 hour default TTL for fresh streak stats
const cache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

// Token rotator
let tokenIndex = 0;

export function getTokens(): string[] {
  const envTokens = process.env.GITHUB_TOKENS || process.env.GITHUB_TOKEN || "";
  return envTokens
    .split(",")
    .map((t) => t.trim().replace(/^['"]|['"]$/g, ""))
    .filter(Boolean);
}

function getNextToken(tokens: string[]): string {
  if (tokens.length === 0) {
    throw new Error(
      "No GitHub tokens provided. Please set GITHUB_TOKENS or GITHUB_TOKEN in your environment variables."
    );
  }
  const token = tokens[tokenIndex % tokens.length];
  tokenIndex = (tokenIndex + 1) % tokens.length;
  return token;
}

interface GraphQLErrorItem {
  message: string;
  type?: string;
}

interface GraphQLRawResponse {
  data?: Record<string, unknown>;
  errors?: GraphQLErrorItem[];
}

async function executeGraphQL(
  query: string,
  variables: Record<string, unknown> = {},
  retryCount = 0
): Promise<Record<string, unknown>> {
  const tokens = getTokens();
  if (tokens.length === 0) {
    throw new Error("Missing GITHUB_TOKENS in environment variables");
  }

  const token = getNextToken(tokens);

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "github-streak-stats",
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    if ((res.status === 401 || res.status === 403) && retryCount < tokens.length) {
      console.warn(`Token rate-limited or unauthorized (${res.status}), trying next token...`);
      return executeGraphQL(query, variables, retryCount + 1);
    }
    const errorText = await res.text();
    throw new Error(`GitHub API error (${res.status}): ${errorText}`);
  }

  const json = (await res.json()) as GraphQLRawResponse;
  if (json.errors && json.errors.length > 0) {
    const errorMsg = json.errors.map((e) => e.message).join(", ");
    if (json.errors.some((e) => e.type === "NOT_FOUND")) {
      throw new Error(`User not found`);
    }
    throw new Error(`GitHub GraphQL error: ${errorMsg}`);
  }

  return json.data || {};
}

interface InitialUserResult {
  user?: {
    name: string | null;
    login: string;
    createdAt: string;
    contributionsCollection?: {
      contributionYears?: number[];
    };
  };
}

interface YearCalendar {
  totalContributions: number;
  weeks: Array<{
    contributionDays: Array<{
      contributionCount: number;
      date: string;
    }>;
  }>;
}

export async function fetchUserContributions(
  username: string,
  forceRefresh: boolean = false
): Promise<UserContributionData> {
  const normalizedUser = username.toLowerCase().trim();

  // Check cache
  if (!forceRefresh) {
    const cached = cache.get(normalizedUser);
    if (cached && Date.now() < cached.expiresAt) {
      return cached.data;
    }
  }

  // 1. Initial query: get user creation date and available contribution years
  const initialQuery = `
    query ($login: String!) {
      user(login: $login) {
        name
        login
        createdAt
        contributionsCollection {
          contributionYears
        }
      }
    }
  `;

  const initialData = (await executeGraphQL(initialQuery, {
    login: username,
  })) as unknown as InitialUserResult;
  const user = initialData?.user;
  if (!user) {
    throw new Error(`User "${username}" not found on GitHub`);
  }

  const years: number[] =
    user.contributionsCollection?.contributionYears || [new Date().getFullYear()];

  // Sort ascending
  years.sort((a, b) => a - b);

  // 2. Fetch all years in one aliased GraphQL query
  const subqueries = years
    .map(
      (y) => `
      y${y}: contributionsCollection(from: "${y}-01-01T00:00:00Z", to: "${y}-12-31T23:59:59Z") {
        totalCommitContributions
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              contributionCount
              date
            }
          }
        }
      }
    `
    )
    .join("\n");

  const multiYearQuery = `
    query ($login: String!) {
      user(login: $login) {
        ${subqueries}
      }
    }
  `;

  const multiYearData = (await executeGraphQL(multiYearQuery, {
    login: username,
  })) as unknown as {
    user?: Record<string, { totalCommitContributions?: number; contributionCalendar?: YearCalendar }>;
  };
  const yearCollections = multiYearData?.user || {};

  let totalContributions = 0;
  let totalCommits = 0;
  const dayMap = new Map<string, number>();

  for (const y of years) {
    const collection = yearCollections[`y${y}`];
    if (collection) {
      totalCommits += collection.totalCommitContributions || 0;
      const calendar = collection.contributionCalendar;
      if (calendar) {
        totalContributions += calendar.totalContributions || 0;
        for (const week of calendar.weeks || []) {
          for (const day of week.contributionDays || []) {
            dayMap.set(day.date, day.contributionCount);
          }
        }
      }
    }
  }

  // Sort all days chronologically
  const days: DayContribution[] = Array.from(dayMap.entries())
    .map(([date, contributionCount]) => ({ date, contributionCount }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const result: UserContributionData = {
    username: user.login,
    name: user.name,
    createdAt: user.createdAt,
    totalContributions,
    totalCommits,
    days,
  };

  // Cache result
  cache.set(normalizedUser, {
    data: result,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });

  return result;
}

export interface UserOverviewStats {
  username: string;
  name: string | null;
  totalStars: number;
  totalPRs: number;
  totalIssues: number;
  contributedTo: number;
  totalCommits: number;
  totalContributions: number;
}

const overviewCache = new Map<string, { data: UserOverviewStats; expiresAt: number }>();

export async function fetchUserOverviewStats(
  username: string,
  forceRefresh: boolean = false
): Promise<UserOverviewStats> {
  const normalizedUser = username.toLowerCase().trim();
  if (!forceRefresh) {
    const cached = overviewCache.get(normalizedUser);
    if (cached && Date.now() < cached.expiresAt) {
      return cached.data;
    }
  }

  // Fetch all-time lifetime contribution and commit totals across all years
  const contributionData = await fetchUserContributions(username, forceRefresh);

  const query = `
    query ($login: String!) {
      user(login: $login) {
        repositoriesContributedTo(first: 1) { totalCount }
        pullRequests(first: 1) { totalCount }
        issues(first: 1) { totalCount }
        repositories(first: 100, ownerAffiliations: OWNER, isFork: false) {
          nodes {
            stargazerCount
          }
        }
      }
    }
  `;

  const data = (await executeGraphQL(query, { login: username })) as {
    user?: {
      repositoriesContributedTo?: { totalCount: number };
      pullRequests?: { totalCount: number };
      issues?: { totalCount: number };
      repositories?: { nodes: Array<{ stargazerCount: number }> };
    };
  };

  const repos = data?.user?.repositories?.nodes || [];
  const totalStars = repos.reduce((acc, r) => acc + (r.stargazerCount || 0), 0);

  const result: UserOverviewStats = {
    username: contributionData.username,
    name: contributionData.name,
    totalStars,
    totalPRs: data?.user?.pullRequests?.totalCount || 0,
    totalIssues: data?.user?.issues?.totalCount || 0,
    contributedTo: data?.user?.repositoriesContributedTo?.totalCount || 0,
    totalCommits: contributionData.totalCommits,
    totalContributions: contributionData.totalContributions,
  };

  overviewCache.set(normalizedUser, {
    data: result,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });

  return result;
}

export interface UserLanguage {
  name: string;
  color: string;
  size: number;
  percentage: number;
}

const langCache = new Map<string, { data: UserLanguage[]; expiresAt: number }>();

export async function fetchUserLanguages(
  username: string,
  forceRefresh: boolean = false
): Promise<UserLanguage[]> {
  const normalizedUser = username.toLowerCase().trim();
  if (!forceRefresh) {
    const cached = langCache.get(normalizedUser);
    if (cached && Date.now() < cached.expiresAt) {
      return cached.data;
    }
  }

  const query = `
    query ($login: String!) {
      user(login: $login) {
        repositories(first: 60, ownerAffiliations: OWNER, isFork: false) {
          nodes {
            languages(first: 6, orderBy: {field: SIZE, direction: DESC}) {
              edges {
                size
                node {
                  name
                  color
                }
              }
            }
          }
        }
      }
    }
  `;

  const data = (await executeGraphQL(query, { login: username })) as {
    user?: {
      repositories?: {
        nodes: Array<{
          languages?: {
            edges: Array<{
              size: number;
              node: { name: string; color: string };
            }>;
          };
        }>;
      };
    };
  };

  const langMap = new Map<string, { name: string; color: string; size: number }>();
  let totalSize = 0;

  for (const repo of data?.user?.repositories?.nodes || []) {
    for (const edge of repo.languages?.edges || []) {
      const { name, color } = edge.node;
      const size = edge.size || 0;
      totalSize += size;
      const existing = langMap.get(name);
      if (existing) {
        existing.size += size;
      } else {
        langMap.set(name, { name, color: color || "#8b5cf6", size });
      }
    }
  }

  const sorted = Array.from(langMap.values())
    .sort((a, b) => b.size - a.size)
    .slice(0, 6)
    .map((l) => ({
      ...l,
      percentage: totalSize > 0 ? Math.round((l.size / totalSize) * 1000) / 10 : 0,
    }));

  langCache.set(normalizedUser, {
    data: sorted,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });

  return sorted;
}

