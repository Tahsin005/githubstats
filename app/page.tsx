"use client";

import { useState, useEffect } from "react";
import {
  Flame,
  Sparkles,
  Copy,
  Check,
  RefreshCw,
  Sliders,
  ExternalLink,
  Code2,
  Terminal,
  Zap,
  BarChart3,
  Layers,
  PieChart,
  TrendingUp,
} from "lucide-react";

type StatModuleId = "streak" | "overview" | "top-langs" | "activity";

interface StatModule {
  id: StatModuleId;
  name: string;
  label: string;
  endpoint: string;
  icon: typeof Flame;
  badge?: string;
  description: string;
  active: boolean;
}

const STAT_MODULES: StatModule[] = [
  {
    id: "streak",
    name: "Streak Stats",
    label: "Streak",
    endpoint: "/api/streak",
    icon: Flame,
    description: "Live streak tracking, total contributions, and historical records with halo flame ring.",
    active: true,
  },
  {
    id: "overview",
    name: "Overview Stats",
    label: "Overview",
    endpoint: "/api/stats",
    icon: BarChart3,
    description: "Total stars earned, commit counts, pull requests, issues, and contributions.",
    active: true,
  },
  {
    id: "top-langs",
    name: "Top Languages",
    label: "Languages",
    endpoint: "/api/top-langs",
    icon: PieChart,
    description: "Most used programming languages, size proportions, and segmented progress bars.",
    active: true,
  },
  {
    id: "activity",
    name: "Activity Graph",
    label: "Activity",
    endpoint: "/api/activity",
    icon: TrendingUp,
    badge: "Roadmap",
    description: "Visual timeline and contribution velocity breakdown.",
    active: false,
  },
];

const THEMES = [
  { id: "liquid_glass", name: "Liquid Glass", bg: "#0e0d1b", accent: "#8b32e8" },
  { id: "default", name: "Indigo Classic", bg: "#141321", accent: "#4f98f7" },
  { id: "dark", name: "Modern Slate", bg: "#0f141c", accent: "#38bdf8" },
  { id: "tokyonight", name: "Tokyo Night", bg: "#1a1b26", accent: "#7aa2f7" },
  { id: "dracula", name: "Dracula", bg: "#282a36", accent: "#ff79c6" },
  { id: "github_dark", name: "GitHub Dark", bg: "#0d1117", accent: "#3fb950" },
  { id: "radical", name: "Radical Neon", bg: "#141321", accent: "#fe428e" },
  { id: "nord", name: "Nord", bg: "#2e3440", accent: "#88c0d0" },
  { id: "light", name: "Light Mode", bg: "#ffffff", accent: "#0366d6" },
];

export default function Home() {
  const [activeModule, setActiveModule] = useState<StatModuleId>("streak");
  const [inputUsername, setInputUsername] = useState("tahsin005");
  const [appliedUsername, setAppliedUsername] = useState("tahsin005");
  const [theme, setTheme] = useState("liquid_glass");
  const [hideBorder, setHideBorder] = useState(false);
  const [borderRadius, setBorderRadius] = useState(12);
  const [copiedType, setCopiedType] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [batchKey, setBatchKey] = useState<number>(0);
  const [cardLoaded, setCardLoaded] = useState<Record<string, boolean>>({});

  const preloadAllCards = async (
    user: string,
    t: string,
    hb: boolean,
    br: number,
    key: number
  ) => {
    if (!user) return;
    setLoading(true);
    setCardLoaded({});
    const endpoints = ["/api/streak", "/api/stats", "/api/top-langs"];
    const promises = endpoints.map((ep) => {
      const params = new URLSearchParams();
      params.set("user", user);
      if (t !== "default") params.set("theme", t);
      if (hb) params.set("hide_border", "true");
      if (br !== 10) params.set("border_radius", br.toString());
      params.set("_v", key.toString());
      params.set("refresh", "true");

      const url = `${ep}?${params.toString()}`;
      return fetch(url)
        .then(() => {
          return new Promise<void>((resolve) => {
            const img = new window.Image();
            img.onload = () => resolve();
            img.onerror = () => resolve();
            img.src = url;
          });
        })
        .catch((err) => {
          console.error(`Preload failed for ${ep}:`, err);
        });
    });

    await Promise.all(promises);
    setLoading(false);
  };

  useEffect(() => {
    const initialKey = Date.now();
    setBatchKey(initialKey);
    preloadAllCards("tahsin005", "liquid_glass", false, 12, initialKey);
  }, []);

  const handleGenerate = () => {
    const clean = inputUsername.trim();
    if (!clean) return;
    const nextKey = Date.now();
    setAppliedUsername(clean);
    setBatchKey(nextKey);
    preloadAllCards(clean, theme, hideBorder, borderRadius, nextKey);
  };

  const handleModuleSelect = (id: StatModuleId) => {
    setActiveModule(id);
    // Instant tab switch! All 3 cards are already pre-generated & cached
  };

  const handleRefresh = () => {
    const nextKey = Date.now();
    setBatchKey(nextKey);
    preloadAllCards(appliedUsername, theme, hideBorder, borderRadius, nextKey);
  };

  const handleThemeSelect = (newTheme: string) => {
    setTheme(newTheme);
    const nextKey = Date.now();
    setBatchKey(nextKey);
    preloadAllCards(appliedUsername, newTheme, hideBorder, borderRadius, nextKey);
  };

  const handleBorderRadiusChange = (newRadius: number) => {
    setBorderRadius(newRadius);
    const nextKey = Date.now();
    setBatchKey(nextKey);
    preloadAllCards(appliedUsername, theme, hideBorder, newRadius, nextKey);
  };

  const handleHideBorderChange = (checked: boolean) => {
    setHideBorder(checked);
    const nextKey = Date.now();
    setBatchKey(nextKey);
    preloadAllCards(appliedUsername, theme, checked, borderRadius, nextKey);
  };

  const origin =
    typeof window !== "undefined" && window.location.origin
      ? window.location.origin
      : "https://githubstatsstudio.vercel.app";
  const currentModule = STAT_MODULES.find((m) => m.id === activeModule)!;

  const queryParams = new URLSearchParams();
  if (appliedUsername) queryParams.set("user", appliedUsername);
  if (theme !== "default") queryParams.set("theme", theme);
  if (hideBorder) queryParams.set("hide_border", "true");
  if (borderRadius !== 10) queryParams.set("border_radius", borderRadius.toString());

  const apiPath = `${currentModule.endpoint}?${queryParams.toString()}`;
  const fullUrl = origin ? `${origin}${apiPath}` : apiPath;

  const markdownCode = `[![${currentModule.name}](${fullUrl})](https://github.com/${appliedUsername || "username"})`;
  const htmlCode = `<a href="https://github.com/${appliedUsername || "username"}">\n  <img src="${fullUrl}" alt="${currentModule.name}" />\n</a>`;

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2200);
  };

  return (
    <div className="relative min-h-screen selection:bg-primary selection:text-white pb-32">
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-[-1] mix-blend-screen">
        <div className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] max-w-[800px] max-h-[800px] bg-primary/20 rounded-full blur-[150px] animate-blob" />
        <div
          className="absolute top-[20%] right-[-10%] w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] bg-accent-2/20 rounded-full blur-[140px] animate-blob"
          style={{ animationDelay: "2s" }}
        />
        <div
          className="absolute bottom-[-20%] left-[20%] w-[55vw] h-[55vw] max-w-[700px] max-h-[700px] rounded-full blur-[160px] animate-blob"
          style={{
            background: "rgba(59, 130, 246, 0.15)",
            animationDelay: "4s",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.03] mix-blend-overlay"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        />
      </div>

      <header className="sticky top-0 z-40 w-full px-4 pt-4">
        <div className="max-w-6xl mx-auto glass-panel px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/15 flex items-center justify-center border border-primary/30 shadow-lg shadow-primary/20">
              <Layers className="w-5 h-5 text-primary" />
            </div>
            <div>
              <span className="font-display font-bold text-sm tracking-tight text-foreground flex items-center gap-2">
                GitHub Stats
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-primary/20 text-accent-3 border border-primary/30">
                  Suite
                </span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://github.com/Tahsin005/githubstats"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 border border-border/70 text-foreground px-3.5 py-1.5 rounded-full text-xs font-semibold hover:border-primary/60 hover:text-primary transition-colors cursor-pointer"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
              GitHub
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-8 pt-12 flex flex-col gap-14 relative z-10">
        <section className="relative flex flex-col items-center text-center">
          <h1 className="font-display text-[clamp(36px,7vw,76px)] font-bold tracking-tighter mb-4 leading-none">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/50">
              GitHub Stats{" "}
            </span>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-accent-2 to-accent-3">
              Studio
            </span>
          </h1>

          <p className="font-display text-[16px] md:text-[20px] text-foreground/70 max-w-2xl mx-auto leading-relaxed">
            Generate high-res, dynamic GitHub stats cards for your profile README — including
            streak statistics, overview metrics, and top languages.
          </p>
        </section>

        <section className="flex flex-col items-center gap-4">
          <div className="glass-panel p-1.5 rounded-2xl flex flex-wrap items-center justify-center gap-1.5 max-w-2xl w-full border border-white/10 shadow-xl">
            {STAT_MODULES.map((mod) => {
              const Icon = mod.icon;
              const isSelected = activeModule === mod.id;
              return (
                <button
                  key={mod.id}
                  onClick={() => handleModuleSelect(mod.id)}
                  className={`flex-1 min-w-[120px] sm:min-w-[140px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-display font-semibold transition-all duration-300 cursor-pointer ${
                    isSelected
                      ? "bg-primary text-white shadow-lg shadow-primary/30 border border-white/20"
                      : "text-foreground/70 hover:text-white hover:bg-white/5 border border-transparent"
                  }`}
                >
                  <Icon size={15} className={isSelected ? "text-white" : "text-primary"} />
                  <span>{mod.label}</span>
                  {mod.badge && (
                    <span className="text-[9px] font-mono px-1.5 py-0.2 rounded-full bg-white/15 text-white/90">
                      {mod.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <p className="text-xs font-display text-muted-foreground text-center max-w-md">
            {currentModule.description}
          </p>
        </section>

        <section className="flex flex-col items-center gap-4">
          <div className="w-full flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary" />
              <span className="font-display text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                {currentModule.name} Preview
              </span>
            </div>
            {currentModule.active && (
              <button
                onClick={handleRefresh}
                className="inline-flex items-center gap-1.5 text-xs font-display font-medium text-foreground/70 hover:text-primary transition-colors cursor-pointer"
              >
                <RefreshCw size={13} className={loading ? "animate-spin text-primary" : ""} />
                Refresh Card
              </button>
            )}
          </div>

          <div className="glass-card glass-shimmer w-full p-6 sm:p-12 rounded-3xl flex flex-col items-center justify-center min-h-[290px] relative group overflow-hidden border border-white/10 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.15),0_12px_40px_rgba(0,0,0,0.5)]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,hsl(272_80%_55%/0.12),transparent_70%)] pointer-events-none" />

            {loading && currentModule.active && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-background/50 backdrop-blur-sm transition-all duration-300">
                <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-card/90 border border-primary/40 shadow-2xl shadow-primary/25 animate-pulse">
                  <RefreshCw className="w-4 h-4 text-primary animate-spin" />
                  <span className="font-display text-xs font-semibold text-foreground tracking-wide">
                    Generating All Cards for @{appliedUsername}...
                  </span>
                </div>
              </div>
            )}

            <div
              className={`relative z-10 w-full flex items-center justify-center transition-all duration-500 group-hover:scale-[1.02] ${
                loading ? "opacity-35 filter blur-[1px]" : "opacity-100 filter-none"
              }`}
            >
              {currentModule.active ? (
                appliedUsername ? (
                  <div className="relative w-full max-w-[495px] flex items-center justify-center min-h-[195px]">
                    {STAT_MODULES.filter((m) => m.active).map((mod) => {
                      const isCurrent = activeModule === mod.id;
                      const modQueryParams = new URLSearchParams();
                      if (appliedUsername) modQueryParams.set("user", appliedUsername);
                      if (theme !== "default") modQueryParams.set("theme", theme);
                      if (hideBorder) modQueryParams.set("hide_border", "true");
                      if (borderRadius !== 10)
                        modQueryParams.set("border_radius", borderRadius.toString());
                      const modApiPath = `${mod.endpoint}?${modQueryParams.toString()}`;
                      const isLoaded = !!cardLoaded[mod.id];

                      return (
                        <div
                          key={`${mod.id}-${appliedUsername}-${batchKey}`}
                          className={`w-full flex items-center justify-center transition-all duration-300 ${
                            isCurrent
                              ? "relative opacity-100 z-10 pointer-events-auto scale-100"
                              : "absolute inset-0 opacity-0 z-0 pointer-events-none scale-[0.98]"
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={`${modApiPath}&_v=${batchKey}&refresh=true`}
                            alt={`${mod.name} for ${appliedUsername}`}
                            onLoad={() => {
                              setCardLoaded((prev) => ({ ...prev, [mod.id]: true }));
                              if (isCurrent) setLoading(false);
                            }}
                            onError={() => {
                              setCardLoaded((prev) => ({ ...prev, [mod.id]: true }));
                              if (isCurrent) setLoading(false);
                            }}
                            className={`max-w-full h-auto rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] border border-white/10 transition-all duration-500 group-hover:shadow-[0_0_35px_rgba(139,50,232,0.35)] ${
                              isLoaded ? "opacity-100" : "opacity-0"
                            }`}
                          />
                        </div>
                      );
                    })}

                    {!cardLoaded[activeModule] && (
                      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center w-full min-h-[195px] rounded-2xl bg-card/60 border border-white/10 backdrop-blur-md animate-pulse">
                        <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-card/90 border border-primary/40 shadow-2xl shadow-primary/20">
                          <RefreshCw size={16} className="text-primary animate-spin" />
                          <div className="flex flex-col">
                            <span className="font-display text-xs font-semibold text-foreground">
                              Rendering {currentModule.name}...
                            </span>
                            <span className="font-display text-[10px] text-muted-foreground">
                              Instant graphics compilation
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-muted-foreground font-display text-sm py-12">
                    Enter a GitHub username below and click Generate Cards
                  </div>
                )
              ) : (
                <div className="flex flex-col items-center gap-3 py-12 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-primary/15 flex items-center justify-center border border-primary/30 text-primary">
                    <TrendingUp size={24} />
                  </div>
                  <h3 className="font-display font-bold text-lg text-foreground">
                    Activity Graph In Development
                  </h3>
                  <p className="text-xs font-display text-muted-foreground max-w-sm">
                    This module is in the roadmap. You can currently use Streak Stats, Overview
                    Stats, and Top Languages cards.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card glass-hover p-6 rounded-2xl flex flex-col gap-4 border border-white/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20 text-primary">
                  <Terminal size={16} />
                </div>
                <div>
                  <h3 className="font-display text-[16px] font-semibold text-foreground/90">
                    Target Username
                  </h3>
                  <span className="text-[11px] font-display text-muted-foreground">
                    Active: <span className="text-accent-3 font-mono font-medium">@{appliedUsername}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-foreground/40 font-mono text-sm">
                  @
                </span>
                <input
                  type="text"
                  value={inputUsername}
                  onChange={(e) => setInputUsername(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleGenerate();
                  }}
                  placeholder="e.g. tahsin005"
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-4 py-2.5 font-display text-sm text-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/40 placeholder:text-foreground/30 transition-all shadow-inner"
                />
              </div>

              <button
                onClick={handleGenerate}
                disabled={loading || !inputUsername.trim()}
                className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-display font-semibold transition-all duration-300 cursor-pointer ${
                  inputUsername.trim().toLowerCase() !== appliedUsername.toLowerCase()
                    ? "bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/40 border border-white/25 animate-pulse ring-2 ring-primary/40"
                    : "bg-white/10 hover:bg-white/15 text-foreground/90 border border-white/10 hover:border-white/20"
                } disabled:opacity-40 disabled:cursor-not-allowed`}
              >
                <Sparkles size={14} className={loading ? "animate-spin text-primary" : "text-accent-3"} />
                <span>
                  {loading
                    ? "Generating All 3 Cards..."
                    : inputUsername.trim().toLowerCase() !== appliedUsername.toLowerCase()
                    ? `Generate Cards for @${inputUsername.trim()}`
                    : "Regenerate All Cards"}
                </span>
              </button>
            </div>

            <p className="text-[11px] font-display text-muted-foreground leading-relaxed">
              Generates and caches Streak, Overview, and Top Languages cards together. Switch tabs instantly with zero delay.
            </p>
          </div>

          <div className="glass-card glass-hover p-6 rounded-2xl flex flex-col gap-4 border border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-accent-2/10 flex items-center justify-center border border-accent-2/20 text-accent-2">
                <Sparkles size={16} />
              </div>
              <div>
                <h3 className="font-display text-[16px] font-semibold text-foreground/90">
                  Color Themes
                </h3>
                <span className="text-[11px] font-display text-muted-foreground">
                  Applied across all cards
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => handleThemeSelect(t.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-display font-medium border transition-all text-left cursor-pointer ${
                    theme === t.id
                      ? "border-primary/80 bg-primary/20 text-white shadow-lg shadow-primary/20"
                      : "border-white/10 bg-white/5 text-foreground/70 hover:bg-white/10 hover:border-white/20"
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/30"
                    style={{ backgroundColor: t.accent }}
                  />
                  <span className="truncate">{t.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="glass-card glass-hover p-6 rounded-2xl flex flex-col gap-4 border border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-accent-3/10 flex items-center justify-center border border-accent-3/20 text-accent-3">
                <Sliders size={16} />
              </div>
              <div>
                <h3 className="font-display text-[16px] font-semibold text-foreground/90">
                  Edge & Radius
                </h3>
                <span className="text-[11px] font-display text-muted-foreground">
                  Geometry modifiers
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center text-xs font-display font-medium text-foreground/80">
                <span>Corner Radius</span>
                <span className="font-mono text-accent-3">{borderRadius}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="24"
                value={borderRadius}
                onChange={(e) => handleBorderRadiusChange(Number(e.target.value))}
                className="w-full accent-primary cursor-pointer"
              />

              <label className="flex items-center gap-3 cursor-pointer select-none pt-2">
                <input
                  type="checkbox"
                  checked={hideBorder}
                  onChange={(e) => handleHideBorderChange(e.target.checked)}
                  className="w-4 h-4 rounded border-white/20 bg-white/10 accent-primary cursor-pointer"
                />
                <span className="text-xs font-display font-medium text-foreground/80">
                  Hide Outer Border
                </span>
              </label>
            </div>
          </div>
        </section>

        {currentModule.active && (
          <section className="flex flex-col gap-6">
            <div className="flex items-center gap-2 px-1">
              <div className="w-2 h-2 rounded-full bg-accent-2" />
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                Embed {currentModule.name} in your GitHub Profile
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass-card overflow-hidden rounded-2xl border border-white/10">
                <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 bg-white/[0.02]">
                  <div className="flex items-center gap-2">
                    <Code2 size={15} className="text-primary" />
                    <span className="font-display text-xs font-semibold text-foreground/90">
                      Markdown Snippet
                    </span>
                  </div>
                  <button
                    onClick={() => copyToClipboard(markdownCode, "markdown")}
                    className="inline-flex items-center gap-1.5 text-xs font-display font-semibold text-primary hover:text-accent-2 transition-colors cursor-pointer"
                  >
                    {copiedType === "markdown" ? (
                      <>
                        <Check size={13} />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        Copy Code
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-5 text-xs font-mono text-foreground/80 overflow-x-auto whitespace-pre-wrap break-all bg-black/20">
                  {markdownCode}
                </pre>
              </div>

              <div className="glass-card overflow-hidden rounded-2xl border border-white/10">
                <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 bg-white/[0.02]">
                  <div className="flex items-center gap-2">
                    <Terminal size={15} className="text-accent-3" />
                    <span className="font-display text-xs font-semibold text-foreground/90">
                      HTML Snippet
                    </span>
                  </div>
                  <button
                    onClick={() => copyToClipboard(htmlCode, "html")}
                    className="inline-flex items-center gap-1.5 text-xs font-display font-semibold text-primary hover:text-accent-2 transition-colors cursor-pointer"
                  >
                    {copiedType === "html" ? (
                      <>
                        <Check size={13} />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        Copy Code
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-5 text-xs font-mono text-foreground/80 overflow-x-auto whitespace-pre-wrap break-all bg-black/20">
                  {htmlCode}
                </pre>
              </div>
            </div>

            <div className="glass-panel px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <span className="font-mono text-foreground/70 truncate">
                <span className="text-primary font-semibold">Active Endpoint:</span> {fullUrl}
              </span>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  onClick={() => copyToClipboard(fullUrl, "url")}
                  className="inline-flex items-center gap-1.5 text-primary hover:text-accent-2 font-display font-semibold transition-colors cursor-pointer"
                >
                  {copiedType === "url" ? <Check size={13} /> : <Copy size={13} />}
                  {copiedType === "url" ? "Copied" : "Copy URL"}
                </button>
                <a
                  href={apiPath}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-foreground/70 hover:text-foreground font-display font-medium transition-colors"
                >
                  <ExternalLink size={13} />
                  Open Raw SVG
                </a>
              </div>
            </div>
          </section>
        )}

        <section className="glass-card p-6 md:p-8 rounded-3xl border border-white/10 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 text-primary">
              <Zap size={16} />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold tracking-tight text-foreground/90">
                Available Endpoints & Parameters
              </h2>
              <p className="font-display text-xs text-muted-foreground">
                All cards share the same parameter conventions and Liquid Glass theme engine
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left font-display">
              <thead>
                <tr className="border-b border-white/10 text-muted-foreground uppercase tracking-wider text-[10px]">
                  <th className="py-3 pr-4 font-semibold">Endpoint / Param</th>
                  <th className="py-3 pr-4 font-semibold">Type</th>
                  <th className="py-3 pr-4 font-semibold">Default</th>
                  <th className="py-3 font-semibold">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-foreground/80">
                <tr>
                  <td className="py-3 pr-4 font-mono text-primary font-semibold">/api/streak</td>
                  <td className="py-3 pr-4 font-mono text-accent-3">route</td>
                  <td className="py-3 pr-4 text-muted-foreground">—</td>
                  <td className="py-3">GitHub contribution streak & halo flame card</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-mono text-primary font-semibold">/api/stats</td>
                  <td className="py-3 pr-4 font-mono text-accent-3">route</td>
                  <td className="py-3 pr-4 text-muted-foreground">—</td>
                  <td className="py-3">Total stars, commits, PRs, issues, and contributions</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-mono text-primary font-semibold">/api/top-langs</td>
                  <td className="py-3 pr-4 font-mono text-accent-3">route</td>
                  <td className="py-3 pr-4 text-muted-foreground">—</td>
                  <td className="py-3">Most used languages with segmented progress bar</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-mono text-primary font-semibold">user</td>
                  <td className="py-3 pr-4 font-mono text-accent-2">string</td>
                  <td className="py-3 pr-4 text-muted-foreground">—</td>
                  <td className="py-3">GitHub username (required)</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-mono text-primary font-semibold">theme</td>
                  <td className="py-3 pr-4 font-mono text-accent-2">string</td>
                  <td className="py-3 pr-4 font-mono">liquid_glass</td>
                  <td className="py-3">
                    liquid_glass, default, dark, tokyonight, dracula, github_dark, radical, nord, light
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-mono text-primary font-semibold">hide_border</td>
                  <td className="py-3 pr-4 font-mono text-accent-2">boolean</td>
                  <td className="py-3 pr-4 font-mono">false</td>
                  <td className="py-3">Hides outer card border (true / false)</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-mono text-primary font-semibold">border_radius</td>
                  <td className="py-3 pr-4 font-mono text-accent-2">number</td>
                  <td className="py-3 pr-4 font-mono">12</td>
                  <td className="py-3">Card corner radius in pixels</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
        <div className="glass-card px-4 py-2.5 rounded-full flex items-center gap-3 border border-primary/20 hover:border-primary/50 transition-colors shadow-2xl backdrop-blur-2xl bg-background/60">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-display font-medium text-foreground/80 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
          >
            <Layers size={15} className="text-primary" />
            <span className="hidden sm:inline">Top</span>
          </button>

          <div className="w-px h-5 bg-border/50" />

          {STAT_MODULES.filter((m) => m.active).map((mod) => (
            <button
              key={mod.id}
              onClick={() => handleModuleSelect(mod.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-display font-medium transition-all cursor-pointer ${
                activeModule === mod.id
                  ? "bg-primary text-white shadow-md shadow-primary/30"
                  : "text-foreground/70 hover:text-white hover:bg-white/5"
              }`}
            >
              <span>{mod.label}</span>
            </button>
          ))}

          <div className="w-px h-5 bg-border/50" />

          <button
            onClick={() => copyToClipboard(markdownCode, "markdown")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-display font-medium text-foreground/80 hover:text-primary hover:bg-white/5 transition-all cursor-pointer"
          >
            <Code2 size={14} />
            <span className="hidden sm:inline">{copiedType === "markdown" ? "Copied!" : "Copy"}</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
