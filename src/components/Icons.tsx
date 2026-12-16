import type { ReactNode } from "react";
import type { Season } from "../seasons";

export type ChannelId = "email" | "linkedin" | "github";

function SvgIcon({
  className,
  viewBox = "0 0 24 24",
  strokeWidth = 1.75,
  children,
}: {
  className: string;
  viewBox?: string;
  strokeWidth?: number;
  children: ReactNode;
}) {
  return (
    <svg
      className={className}
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function SunIcon() {
  return (
    <SvgIcon className="control-icon">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2.2" />
      <path d="M12 19.8V22" />
      <path d="m4.93 4.93 1.56 1.56" />
      <path d="m17.51 17.51 1.56 1.56" />
      <path d="M2 12h2.2" />
      <path d="M19.8 12H22" />
      <path d="m4.93 19.07 1.56-1.56" />
      <path d="m17.51 6.49 1.56-1.56" />
    </SvgIcon>
  );
}

export function ChannelIcon({ id }: { id: ChannelId }) {
  switch (id) {
    case "email":
      return (
        <SvgIcon className="icon">
          <rect width="20" height="16" x="2" y="4" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </SvgIcon>
      );
    case "linkedin":
      return (
        <SvgIcon className="icon">
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect width="4" height="12" x="2" y="9" />
          <circle cx="4" cy="4" r="2" />
        </SvgIcon>
      );
    case "github":
      return (
        <SvgIcon className="icon">
          <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
          <path d="M9 18c-4.51 2-5-2-7-2" />
        </SvgIcon>
      );
  }
}

export function SeasonIcon({ season }: { season: Season }) {
  switch (season) {
    case "spring":
      return (
        <SvgIcon className="control-icon">
          <circle cx="12" cy="12" r="2.5" />
          <path d="M12 9.5C10.1 8.2 9.6 5.4 10.6 4.1 11.4 3.1 12.6 3.1 13.4 4.1 14.4 5.4 13.9 8.2 12 9.5Z" />
          <path d="M14.4 11.2C15.1 9 17.6 7.7 19.1 8.3 20.3 8.8 20.7 10 20 11.1 19 12.5 16.2 12.7 14.4 11.2Z" />
          <path d="M13.5 14C15.8 14 17.8 16 17.6 17.6 17.5 18.9 16.4 19.6 15.2 19.3 13.6 18.8 12.5 16.2 13.5 14Z" />
          <path d="M10.5 14C11.5 16.2 10.4 18.8 8.8 19.3 7.6 19.6 6.5 18.9 6.4 17.6 6.2 16 8.2 14 10.5 14Z" />
          <path d="M9.6 11.2C7.8 12.7 5 12.5 4 11.1 3.3 10 3.7 8.8 4.9 8.3 6.4 7.7 8.9 9 9.6 11.2Z" />
        </SvgIcon>
      );
    case "summer":
      return <SunIcon />;
    case "autumn":
      return (
        <SvgIcon className="control-icon">
          <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
          <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
        </SvgIcon>
      );
    case "winter":
      return (
        <SvgIcon className="control-icon" strokeWidth={1.7}>
          <path d="M12 2.5v19M9.5 5.2 12 7.4l2.5-2.2M9.5 18.8 12 16.6l2.5 2.2" />
          <path
            d="M12 2.5v19M9.5 5.2 12 7.4l2.5-2.2M9.5 18.8 12 16.6l2.5 2.2"
            transform="rotate(60 12 12)"
          />
          <path
            d="M12 2.5v19M9.5 5.2 12 7.4l2.5-2.2M9.5 18.8 12 16.6l2.5 2.2"
            transform="rotate(120 12 12)"
          />
        </SvgIcon>
      );
  }
}

export function ThemeIcon({ theme }: { theme: "light" | "dark" }) {
  if (theme === "light") return <SunIcon />;
  return (
    <SvgIcon className="control-icon">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </SvgIcon>
  );
}

export function ArrowUpRightIcon() {
  return (
    <SvgIcon className="arrow">
      <path d="M7 17 17 7" />
      <path d="M7 7h10v10" />
    </SvgIcon>
  );
}

export function SendIcon() {
  return (
    <SvgIcon className="action-icon">
      <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
      <path d="m21.854 2.147-10.94 10.939" />
    </SvgIcon>
  );
}

export function CopyIcon({ copied }: { copied: boolean }) {
  if (copied) {
    return (
      <SvgIcon className="copy-icon" strokeWidth={2}>
        <path d="M20 6 9 17l-5-5" />
      </SvgIcon>
    );
  }
  return (
    <SvgIcon className="copy-icon">
      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </SvgIcon>
  );
}

export function CodeIcon() {
  return (
    <SvgIcon className="footer-source-icon">
      <path d="m8 6-6 6 6 6" />
      <path d="m16 18 6-6-6-6" />
    </SvgIcon>
  );
}

export function MotionIcon({ calm }: { calm: boolean }) {
  return (
    <SvgIcon
      className="footer-motion-icon"
      viewBox="0 0 16 16"
      strokeWidth={1.5}
    >
      {calm ? (
        <path d="M2.5 8h11" />
      ) : (
        <path d="M2 8c1.5-2.4 3-2.4 4.5 0S9.5 10.4 11 8s2-2.4 3 0" />
      )}
    </SvgIcon>
  );
}
