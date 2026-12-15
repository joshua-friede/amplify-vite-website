export type Season = "spring" | "summer" | "autumn" | "winter";
export type Theme = "light" | "dark";

export const SEASON_ORDER: Season[] = ["spring", "summer", "autumn", "winter"];

export const SEASON_LABELS: Record<Season, string> = {
  spring: "Spring",
  summer: "Summer",
  autumn: "Autumn",
  winter: "Winter",
};

/**
 * Meteorological Northern Hemisphere seasons:
 * Dec-Feb Winter, Mar-May Spring, Jun-Aug Summer, Sep-Nov Autumn.
 */
export function getCurrentSeason(date = new Date()): Season {
  const month = date.getMonth(); // 0 = Jan, 11 = Dec
  if (month === 11 || month <= 1) return "winter";
  if (month >= 2 && month <= 4) return "spring";
  if (month >= 5 && month <= 7) return "summer";
  return "autumn";
}

export function getNextSeason(current: Season): Season {
  const idx = SEASON_ORDER.indexOf(current);
  return SEASON_ORDER[(idx + 1) % SEASON_ORDER.length];
}

function isDaylightSavingTime(date: Date): boolean {
  const jan = new Date(date.getFullYear(), 0, 1).getTimezoneOffset();
  const jul = new Date(date.getFullYear(), 6, 1).getTimezoneOffset();
  return date.getTimezoneOffset() < Math.max(jan, jul);
}

/**
 * Estimates local sunrise and sunset hours using mid-latitude (~40°N) solar
 * declination math—no geolocation permissions, external APIs, or precise location.
 */
export function getSolarWindow(date = new Date()): {
  sunriseHour: number;
  sunsetHour: number;
} {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor(
    (date.getTime() - startOfYear.getTime()) / 86_400_000,
  );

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
  const solarNoon = isDaylightSavingTime(date) ? 12.93 : 11.93;

  return {
    sunriseHour: solarNoon - halfDayHours,
    sunsetHour: solarNoon + halfDayHours,
  };
}

export function getSolarTheme(date = new Date()): Theme {
  const { sunriseHour, sunsetHour } = getSolarWindow(date);
  const currentHour = date.getHours() + date.getMinutes() / 60;
  return currentHour >= sunriseHour && currentHour < sunsetHour
    ? "light"
    : "dark";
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
