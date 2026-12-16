import { useCallback, useEffect, useRef, useState } from "react";
import "./App.css";
import {
  InteractiveField,
  type SceneSubject,
} from "./components/InteractiveField";
import {
  formatCentralDateTime,
  formatHour,
  getCurrentSeason,
  getLunarPhase,
  getLunarPhaseName,
  getNextSeason,
  getSolarTheme,
  getSolarWindow,
  SEASON_LABELS,
  type Season,
  type Theme,
} from "./seasons";
import type { ContactChannel } from "./types";

const EMAIL_ADDRESS = "contact@joshfrie.de";

const CHANNELS: ContactChannel[] = [
  {
    id: "email",
    label: "Email",
    handle: EMAIL_ADDRESS,
    href: `mailto:${EMAIL_ADDRESS}`,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    handle: "in/joshua-friede",
    href: "https://www.linkedin.com/in/joshua-friede",
    external: true,
  },
  {
    id: "github",
    label: "GitHub",
    handle: "github.com/joshua-friede",
    href: "https://github.com/joshua-friede",
    external: true,
  },
];

function ChannelIcon({ id }: { id: ContactChannel["id"] }) {
  switch (id) {
    case "email":
      return (
        <svg
          className="icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect width="20" height="16" x="2" y="4" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      );
    case "linkedin":
      return (
        <svg
          className="icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect width="4" height="12" x="2" y="9" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    case "github":
      return (
        <svg
          className="icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
          <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
      );
  }
}

function SeasonIcon({ season }: { season: Season }) {
  switch (season) {
    case "spring":
      return (
        <svg
          className="control-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="2.5" />
          <path d="M12 9.5C10.1 8.2 9.6 5.4 10.6 4.1 11.4 3.1 12.6 3.1 13.4 4.1 14.4 5.4 13.9 8.2 12 9.5Z" />
          <path d="M14.4 11.2C15.1 9 17.6 7.7 19.1 8.3 20.3 8.8 20.7 10 20 11.1 19 12.5 16.2 12.7 14.4 11.2Z" />
          <path d="M13.5 14C15.8 14 17.8 16 17.6 17.6 17.5 18.9 16.4 19.6 15.2 19.3 13.6 18.8 12.5 16.2 13.5 14Z" />
          <path d="M10.5 14C11.5 16.2 10.4 18.8 8.8 19.3 7.6 19.6 6.5 18.9 6.4 17.6 6.2 16 8.2 14 10.5 14Z" />
          <path d="M9.6 11.2C7.8 12.7 5 12.5 4 11.1 3.3 10 3.7 8.8 4.9 8.3 6.4 7.7 8.9 9 9.6 11.2Z" />
        </svg>
      );
    case "summer":
      return (
        <svg
          className="control-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2.5" />
          <path d="M12 19.5V22" />
          <path d="m4.93 4.93 1.77 1.77" />
          <path d="m17.3 17.3 1.77 1.77" />
          <path d="M2 12h2.5" />
          <path d="M19.5 12H22" />
          <path d="m4.93 19.07 1.77-1.77" />
          <path d="m17.3 6.7 1.77-1.77" />
        </svg>
      );
    case "autumn":
      return (
        <svg
          className="control-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
          <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
        </svg>
      );
    case "winter":
      return (
        <svg
          className="control-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 2.5v19M9.5 5.2 12 7.4l2.5-2.2M9.5 18.8 12 16.6l2.5 2.2" />
          <path
            d="M12 2.5v19M9.5 5.2 12 7.4l2.5-2.2M9.5 18.8 12 16.6l2.5 2.2"
            transform="rotate(60 12 12)"
          />
          <path
            d="M12 2.5v19M9.5 5.2 12 7.4l2.5-2.2M9.5 18.8 12 16.6l2.5 2.2"
            transform="rotate(120 12 12)"
          />
        </svg>
      );
  }
}

function ThemeIcon({ theme }: { theme: "light" | "dark" }) {
  if (theme === "light") {
    return (
      <svg
        className="control-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2" />
        <path d="M12 20v2" />
        <path d="m4.93 4.93 1.41 1.41" />
        <path d="m17.66 17.66 1.41 1.41" />
        <path d="M2 12h2" />
        <path d="M20 12h2" />
        <path d="m6.34 17.66-1.41 1.41" />
        <path d="m19.07 4.93-1.41 1.41" />
      </svg>
    );
  }

  return (
    <svg
      className="control-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

function ArrowUpRightIcon() {
  return (
    <svg
      className="arrow"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 17 17 7" />
      <path d="M7 7h10v10" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg
      className="action-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
      <path d="m21.854 2.147-10.94 10.939" />
    </svg>
  );
}

function CopyIcon({ copied }: { copied: boolean }) {
  if (copied) {
    return (
      <svg
        className="copy-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
    );
  }

  return (
    <svg
      className="copy-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  );
}

function CodeIcon() {
  return (
    <svg
      className="footer-source-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m8 6-6 6 6 6" />
      <path d="m16 18 6-6-6-6" />
    </svg>
  );
}

function MotionIcon({ calm }: { calm: boolean }) {
  if (calm) {
    return (
      <svg
        className="footer-motion-icon"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M2.5 8h11" />
      </svg>
    );
  }

  return (
    <svg
      className="footer-motion-icon"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M2 8c1.5-2.4 3-2.4 4.5 0S9.5 10.4 11 8s2-2.4 3 0" />
    </svg>
  );
}

function App() {
  const [manualTheme, setManualTheme] = useState<Theme | null>(null);
  const [solarTheme, setSolarTheme] = useState<Theme>(() => getSolarTheme());
  const [systemReducedMotion, setSystemReducedMotion] = useState<boolean>(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [manualCalmMotion, setManualCalmMotion] = useState<boolean | null>(
    null,
  );
  const [clockLabel, setClockLabel] = useState<string>(() =>
    formatCentralDateTime(),
  );
  const [season, setSeason] = useState<Season>(getCurrentSeason);
  const [copiedId, setCopiedId] = useState<ContactChannel["id"] | null>(null);
  const [inspected, setInspected] = useState<SceneSubject | null>(null);
  const [lastSubject, setLastSubject] = useState<SceneSubject | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const handleInspect = useCallback((subject: SceneSubject | null) => {
    setInspected(subject);
    if (subject !== null) setLastSubject(subject);
  }, []);

  const theme = manualTheme ?? solarTheme;
  const calmMotion = manualCalmMotion ?? systemReducedMotion;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.season = season;
  }, [season]);

  useEffect(() => {
    document.documentElement.dataset.motion = calmMotion ? "calm" : "full";
  }, [calmMotion]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e: MediaQueryListEvent) =>
      setSystemReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Clear pending copy-toast timer on unmount
  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Re-evaluate Central Time date/clock and sunrise/sunset theme every 30s
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      const now = new Date();
      setSolarTheme(getSolarTheme(now));
      setClockLabel(formatCentralDateTime(now));
    }, 30_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const handleToggleTheme = useCallback(() => {
    setManualTheme((prev) => {
      const active = prev ?? getSolarTheme();
      return active === "dark" ? "light" : "dark";
    });
  }, []);

  const handleCopyChannel = useCallback(
    async (id: ContactChannel["id"], value: string) => {
      try {
        await navigator.clipboard.writeText(value);
        setCopiedId(id);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => {
          setCopiedId(null);
        }, 1400);
      } catch {
        // Clipboard unavailable; links remain directly selectable and accessible.
      }
    },
    [],
  );

  const handleCopyEmail = useCallback(
    () => handleCopyChannel("email", EMAIL_ADDRESS),
    [handleCopyChannel],
  );

  const handleCycleSeason = useCallback(() => {
    setSeason((prev) => getNextSeason(prev));
  }, []);

  const handleToggleMotion = useCallback(() => {
    setManualCalmMotion((prev) => {
      const active = prev ?? systemReducedMotion;
      return !active;
    });
  }, [systemReducedMotion]);

  // Keyboard shortcuts: C = copy email, E = email, L = LinkedIn, G = GitHub, S = cycle season, T = toggle theme, M = toggle motion
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      switch (e.key.toLowerCase()) {
        case "c":
          void handleCopyEmail();
          break;
        case "e":
          window.location.href = `mailto:${EMAIL_ADDRESS}`;
          break;
        case "l":
          window.open(
            "https://www.linkedin.com/in/joshua-friede",
            "_blank",
            "noopener,noreferrer",
          );
          break;
        case "g":
          window.open(
            "https://github.com/joshua-friede",
            "_blank",
            "noopener,noreferrer",
          );
          break;
        case "s":
          handleCycleSeason();
          break;
        case "t":
          handleToggleTheme();
          break;
        case "m":
          handleToggleMotion();
          break;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    handleCopyEmail,
    handleCycleSeason,
    handleToggleTheme,
    handleToggleMotion,
  ]);

  const handleCardPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);
  };

  const nextSeasonLabel = SEASON_LABELS[getNextSeason(season)];
  const { sunriseHour, sunsetHour, tzLabel } = getSolarWindow();
  const currentYear = new Date().getFullYear();

  const formatFieldNote = (subject: SceneSubject | null): string => {
    if (subject === "oak") return "Quercus macrocarpa";
    if (subject === "aronia") return "Aronia arbutifolia";
    if (subject === "celestial") {
      if (theme === "dark") {
        const { phase, parallacticDeg } = getLunarPhase();
        const sign = parallacticDeg > 0 ? "+" : parallacticDeg < 0 ? "−" : "";
        return `${getLunarPhaseName(phase)} · ${sign}${Math.abs(parallacticDeg)}° parallactic`;
      }
      return `Sun · ${formatHour(sunriseHour)} – ${formatHour(sunsetHour)}`;
    }
    return "";
  };

  const activeSubject = inspected ?? lastSubject;
  const displayedNote = formatFieldNote(activeSubject);
  const isBotanicalNote = activeSubject === "oak" || activeSubject === "aronia";
  const themeTooltip =
    manualTheme === null
      ? `${theme === "dark" ? "Night" : "Day"} (Josh's time, ${tzLabel} · sunrise ${formatHour(sunriseHour)}, sunset ${formatHour(sunsetHour)}) — click or press T`
      : `${theme === "dark" ? "Night" : "Day"} — click or press T to switch to ${theme === "dark" ? "day" : "night"}`;
  const motionTooltip = calmMotion
    ? `Reduced motion${manualCalmMotion === null && systemReducedMotion ? " (system preference)" : ""} · parallax & ripples off — click or press M for full motion`
    : "Full motion — click or press M for reduced motion";

  return (
    <div className="viewport">
      <InteractiveField
        theme={theme}
        season={season}
        calmMotion={calmMotion}
        onInspect={handleInspect}
      />

      <button
        type="button"
        className={`motion-toggle-btn${calmMotion ? " is-calm" : ""}`}
        onClick={handleToggleMotion}
        aria-pressed={calmMotion}
        aria-label={
          calmMotion
            ? "Reduced motion enabled. Switch to full motion"
            : "Full motion enabled. Switch to reduced motion"
        }
        title={motionTooltip}
      >
        <MotionIcon calm={calmMotion} />
        <span>{calmMotion ? "Reduced motion" : "Full motion"}</span>
      </button>

      <div className="stage">
        <main
          ref={cardRef}
          className="card"
          aria-labelledby="name-heading"
          onPointerMove={handleCardPointerMove}
        >
          <div className="card-spotlight" aria-hidden="true" />

          <div className="card-inner">
            <div className="card-bar">
              <div className="bar-left">
                <span className="pulse-dot" aria-hidden="true" />
                <span className="bar-divider" aria-hidden="true" />
                <div
                  className="ambient-clock"
                  title={`Josh's time (${tzLabel}) · sunrise ${formatHour(sunriseHour)}, sunset ${formatHour(sunsetHour)}`}
                  aria-label={`Josh's time: ${clockLabel} ${tzLabel}`}
                >
                  <span className="ambient-clock-label">Josh&apos;s time</span>
                  <span className="ambient-clock-value">{clockLabel}</span>
                </div>
              </div>
              <div className="bar-controls">
                <button
                  type="button"
                  className="control-btn season-btn"
                  onClick={handleCycleSeason}
                  aria-label={`Season: ${SEASON_LABELS[season]}. Switch to ${nextSeasonLabel}`}
                  title={`${SEASON_LABELS[season]} — click or press S for ${nextSeasonLabel}`}
                >
                  <SeasonIcon season={season} />
                  <span className="season-label">{SEASON_LABELS[season]}</span>
                </button>
                <button
                  type="button"
                  className="control-btn icon-only-btn"
                  onClick={handleToggleTheme}
                  aria-label={`Time of day: ${theme === "dark" ? "Night" : "Day"}. Switch to ${theme === "dark" ? "Day" : "Night"}`}
                  title={themeTooltip}
                >
                  <ThemeIcon theme={theme} />
                </button>
              </div>
            </div>

            <header className="identity">
              <h1 className="name" id="name-heading">
                Josh Friede
              </h1>
              <p className="role">Software Engineer at Indeed, Inc.</p>
            </header>

            <nav aria-label="Links">
              <ul className="links">
                {CHANNELS.map((channel) => {
                  const isCopied = copiedId === channel.id;
                  const copyValue =
                    channel.id === "email" ? EMAIL_ADDRESS : channel.href;

                  const onCopyClick = () => {
                    if (window.getSelection()?.toString()) return;
                    void handleCopyChannel(channel.id, copyValue);
                  };

                  const onCopyKeyDown = (
                    e: React.KeyboardEvent<HTMLSpanElement>,
                  ) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      void handleCopyChannel(channel.id, copyValue);
                    }
                  };

                  return (
                    <li className="link-item" key={channel.id}>
                      {channel.external ? (
                        <a
                          href={channel.href}
                          className="link-left"
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${channel.label}: ${channel.handle} (opens in new tab)`}
                        >
                          <ChannelIcon id={channel.id} />
                          <span className="link-label">{channel.label}</span>
                        </a>
                      ) : (
                        <span className="link-left">
                          <ChannelIcon id={channel.id} />
                          <span className="link-label">{channel.label}</span>
                        </span>
                      )}

                      <span
                        className={`link-handle-copy${isCopied ? " is-copied" : ""}`}
                        role="button"
                        tabIndex={0}
                        onClick={onCopyClick}
                        onKeyDown={onCopyKeyDown}
                        aria-label={
                          isCopied
                            ? `${channel.label} copied`
                            : `Copy ${channel.label}: ${channel.handle}`
                        }
                      >
                        <span
                          className="handle-copy-indicator"
                          aria-hidden="true"
                        >
                          <CopyIcon copied={isCopied} />
                        </span>
                        <span className="link-handle">{channel.handle}</span>
                      </span>

                      <div className="link-actions">
                        {channel.id === "email" ? (
                          <a
                            href={channel.href}
                            className="row-action-btn"
                            aria-label={`Send email to ${EMAIL_ADDRESS}`}
                          >
                            <SendIcon />
                          </a>
                        ) : (
                          <a
                            href={channel.href}
                            className="row-action-btn"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${channel.label} (opens in new tab)`}
                          >
                            <ArrowUpRightIcon />
                          </a>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </main>
      </div>

      <footer className="site-footer">
        <span className="footer-meta">© {currentYear} joshfrie.de</span>
        <span
          className={`footer-note${inspected ? " is-visible" : ""}${isBotanicalNote ? " is-botanical" : ""}`}
          aria-live="polite"
        >
          {displayedNote}
        </span>
        <a
          href="https://github.com/joshua-friede/amplify-vite-website"
          className="footer-source"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View website source code on GitHub (opens in new tab)"
        >
          <CodeIcon />
          <span>Source</span>
        </a>
      </footer>
    </div>
  );
}

export default App;
