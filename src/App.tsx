import { useCallback, useEffect, useRef, useState } from "react";
import "./themes.css";
import "./App.css";
import {
  formatHour,
  getLunarPhase,
  getLunarPhaseName,
  getSolarTheme,
  getSolarWindow,
} from "./astronomy";
import {
  ArrowUpRightIcon,
  ChannelIcon,
  CodeIcon,
  CopyIcon,
  MotionIcon,
  SeasonIcon,
  SendIcon,
  ThemeIcon,
  type ChannelId,
} from "./components/Icons";
import { SceneCanvas, type SceneSubject } from "./components/SceneCanvas";
import {
  formatCentralDateTime,
  getCurrentSeason,
  getNextSeason,
  SEASON_LABELS,
  type Season,
  type Theme,
} from "./seasons";

interface ContactChannel {
  id: ChannelId;
  label: string;
  handle: string;
  href: string;
  external?: boolean;
}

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
      <SceneCanvas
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
