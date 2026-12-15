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

interface ZonedClock {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
  hour: number; // 0..23
  minute: number; // 0..59
  isDst: boolean;
  tzLabel: string;
}

function getCentralClock(date = new Date()): ZonedClock {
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

/**
 * Meteorological Northern Hemisphere seasons in US Central Time:
 * Dec-Feb Winter, Mar-May Spring, Jun-Aug Summer, Sep-Nov Autumn.
 */
export function getCurrentSeason(date = new Date()): Season {
  const { month } = getCentralClock(date); // 1 = Jan, 12 = Dec
  if (month === 12 || month <= 2) return "winter";
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  return "autumn";
}

export function getNextSeason(current: Season): Season {
  const idx = SEASON_ORDER.indexOf(current);
  return SEASON_ORDER[(idx + 1) % SEASON_ORDER.length];
}

/**
 * Estimates sunrise and sunset hours in US Central Time (~40°N Midwest latitude)
 * using solar declination math—zero geolocation prompts or external APIs.
 */
export function getSolarWindow(date = new Date()): {
  sunriseHour: number;
  sunsetHour: number;
  tzLabel: string;
} {
  const clock = getCentralClock(date);
  const utcDay = Date.UTC(clock.year, clock.month - 1, clock.day);
  const utcStart = Date.UTC(clock.year, 0, 0);
  const dayOfYear = Math.floor((utcDay - utcStart) / 86_400_000);

  const latRad = (40 * Math.PI) / 180;
  const zenithRad = (90.833 * Math.PI) / 180;
  const declinationRad =
    ((-23.44 * Math.PI) / 180) *
    Math.cos(((2 * Math.PI) / 365) * (dayOfYear + 10));

  const cosHourAngle =
    (Math.cos(zenithRad) - Math.sin(latRad) * Math.sin(declinationRad)) /
    (Math.cos(latRad) * Math.cos(declinationRad));

  const clamped = Math.max(-1, Math.min(1, cosHourAngle));
  const halfDayHours = (Math.acos(clamped) * 180) / (Math.PI * 15);
  const solarNoon = clock.isDst ? 12.93 : 11.93;

  return {
    sunriseHour: solarNoon - halfDayHours,
    sunsetHour: solarNoon + halfDayHours,
    tzLabel: clock.tzLabel,
  };
}

export function getSolarTheme(date = new Date()): Theme {
  const clock = getCentralClock(date);
  const { sunriseHour, sunsetHour } = getSolarWindow(date);
  const currentHour = clock.hour + clock.minute / 60;
  return currentHour >= sunriseHour && currentHour < sunsetHour
    ? "light"
    : "dark";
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

export function formatCentralDateTime(date = new Date()): string {
  const clock = getCentralClock(date);
  const monthName = SHORT_MONTHS[clock.month - 1] ?? "";
  const suffix = clock.hour >= 12 ? "PM" : "AM";
  const hours12 = clock.hour % 12 || 12;
  return `${monthName} ${clock.day} · ${hours12}:${String(clock.minute).padStart(2, "0")} ${suffix}`;
}

export function formatHour(decimalHour: number): string {
  const totalMinutes = Math.round(decimalHour * 60);
  const hours24 = ((Math.floor(totalMinutes / 60) % 24) + 24) % 24;
  const minutes = ((totalMinutes % 60) + 60) % 60;
  const suffix = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

const REF_NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14, 0);
const SYNODIC_MONTH_MS = 29.53058867 * 86_400_000;

/**
 * Returns the real current lunar phase in [0, 1) and illumination fraction [0, 1]:
 * 0 = New Moon, 0.25 = First Quarter, 0.5 = Full Moon, 0.75 = Last Quarter.
 */
export function getLunarPhase(date = new Date()): {
  phase: number;
  illumination: number;
} {
  const elapsed = date.getTime() - REF_NEW_MOON_MS;
  const phase =
    (((elapsed % SYNODIC_MONTH_MS) + SYNODIC_MONTH_MS) % SYNODIC_MONTH_MS) /
    SYNODIC_MONTH_MS;
  const illumination = (1 - Math.cos(2 * Math.PI * phase)) / 2;
  return { phase, illumination };
}

export function getLunarPhaseName(phase: number): string {
  if (phase < 0.03 || phase >= 0.97) return "New moon";
  if (phase < 0.22) return "Waxing crescent";
  if (phase < 0.28) return "First quarter";
  if (phase < 0.47) return "Waxing gibbous";
  if (phase < 0.53) return "Full moon";
  if (phase < 0.72) return "Waning gibbous";
  if (phase < 0.78) return "Last quarter";
  return "Waning crescent";
}
