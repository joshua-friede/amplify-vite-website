export type Season = "spring" | "summer" | "autumn" | "winter";
export type Theme = "light" | "dark";

export const SEASON_ORDER: Season[] = ["spring", "summer", "autumn", "winter"];

export const SEASON_LABELS: Record<Season, string> = {
  spring: "Spring",
  summer: "Summer",
  autumn: "Autumn",
  winter: "Winter",
};

const SITE_TIMEZONE = "America/Chicago";

export interface ZonedClock {
  year: number;
  month: number; // 1-indexed
  day: number;
  hour: number;
  minute: number;
  isDst: boolean;
  tzLabel: string;
}

export function getCentralClock(date = new Date()): ZonedClock {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SITE_TIMEZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
    timeZoneName: "short",
  }).formatToParts(date);

  const getNum = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  const tzLabel = parts.find((p) => p.type === "timeZoneName")?.value ?? "CT";

  return {
    year: getNum("year"),
    month: getNum("month"),
    day: getNum("day"),
    hour: getNum("hour") % 24,
    minute: getNum("minute"),
    isDst: tzLabel === "CDT",
    tzLabel,
  };
}

export function getCurrentSeason(date = new Date()): Season {
  const { month } = getCentralClock(date);
  if (month === 12 || month <= 2) return "winter";
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  return "autumn";
}

export function getNextSeason(current: Season): Season {
  const idx = SEASON_ORDER.indexOf(current);
  return SEASON_ORDER[(idx + 1) % SEASON_ORDER.length];
}

const SHORT_MONTHS = [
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

export function formatClockTime(hours24: number, minutes: number): string {
  const suffix = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

export function formatCentralDateTime(date = new Date()): string {
  const clock = getCentralClock(date);
  const monthName = SHORT_MONTHS[clock.month - 1] ?? "";
  return `${monthName} ${clock.day} · ${formatClockTime(clock.hour, clock.minute)}`;
}
