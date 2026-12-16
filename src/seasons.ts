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
  const solarNoon = clock.isDst ? 13 : 12;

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
const J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0);
const SYNODIC_MONTH_MS = 29.53058867 * 86_400_000;
const DEG2RAD = Math.PI / 180;
// Generic US Central Time meridian (UTC-6 = 90°W) at mid-US latitude (40°N)
const SITE_LAT_RAD = 40 * DEG2RAD;
const SITE_LON_DEG = -90;

function normRad(a: number): number {
  let r = (a + Math.PI) % (Math.PI * 2);
  if (r < 0) r += Math.PI * 2;
  return r - Math.PI;
}

/**
 * Returns the real current lunar phase in [0, 1), illumination fraction [0, 1],
 * and real sky-space clockwise rotation `tilt` (radians) combining the bright-limb
 * position angle toward the Sun and the observer's parallactic angle as the Moon
 * arcs across the sky from rise to set.
 */
export function getLunarPhase(date = new Date()): {
  phase: number;
  illumination: number;
  tilt: number;
  parallacticDeg: number;
} {
  const elapsed = date.getTime() - REF_NEW_MOON_MS;
  const phase =
    (((elapsed % SYNODIC_MONTH_MS) + SYNODIC_MONTH_MS) % SYNODIC_MONTH_MS) /
    SYNODIC_MONTH_MS;
  const illumination = (1 - Math.cos(2 * Math.PI * phase)) / 2;

  // Days since J2000.0 for low-precision Sun & Moon equatorial coordinates (Meeus)
  const d = (date.getTime() - J2000_MS) / 86_400_000;
  const eps = (23.439 - 0.0000004 * d) * DEG2RAD;

  // Sun equatorial (RA, Dec)
  const lSun = (280.46 + 0.9856474 * d) * DEG2RAD;
  const gSun = (357.528 + 0.9856003 * d) * DEG2RAD;
  const lambdaSun =
    lSun + (1.915 * Math.sin(gSun) + 0.02 * Math.sin(2 * gSun)) * DEG2RAD;
  const raSun = Math.atan2(
    Math.cos(eps) * Math.sin(lambdaSun),
    Math.cos(lambdaSun),
  );
  const decSun = Math.asin(Math.sin(eps) * Math.sin(lambdaSun));

  // Moon equatorial (RA, Dec)
  const lMoon = (218.316 + 13.176396 * d) * DEG2RAD;
  const mMoon = (134.963 + 13.064993 * d) * DEG2RAD;
  const fMoon = (93.272 + 13.22935 * d) * DEG2RAD;
  const lambdaMoon = lMoon + 6.289 * Math.sin(mMoon) * DEG2RAD;
  const betaMoon = 5.128 * Math.sin(fMoon) * DEG2RAD;
  const raMoon = Math.atan2(
    Math.sin(lambdaMoon) * Math.cos(eps) - Math.tan(betaMoon) * Math.sin(eps),
    Math.cos(lambdaMoon),
  );
  const decMoon = Math.asin(
    Math.sin(betaMoon) * Math.cos(eps) +
      Math.cos(betaMoon) * Math.sin(eps) * Math.sin(lambdaMoon),
  );

  // Position angle of the Moon's bright limb (eastward from celestial north)
  const dRa = raSun - raMoon;
  const chi = Math.atan2(
    Math.cos(decSun) * Math.sin(dRa),
    Math.sin(decSun) * Math.cos(decMoon) -
      Math.cos(decSun) * Math.sin(decMoon) * Math.cos(dRa),
  );

  // Parallactic angle q at observer's local sidereal time (tilts lunar north from zenith)
  const gmstDeg = 280.46061837 + 360.98564736629 * d;
  const lst = (gmstDeg + SITE_LON_DEG) * DEG2RAD;
  const hourAngle = lst - raMoon;
  const q = Math.atan2(
    Math.sin(hourAngle),
    Math.tan(SITE_LAT_RAD) * Math.cos(decMoon) -
      Math.sin(decMoon) * Math.cos(hourAngle),
  );

  // Bright limb clockwise angle from screen Up is (q - chi).
  // Sprite renders waxing lit right (+π/2) and waning lit left (-π/2).
  // Near exact Full/New Moon, chi swings rapidly north/south of the ecliptic; smoothly blend
  // to the true parallactic angle q so lunar maria never spin sideways on Full Moon night.
  const parallactic = normRad(q);
  const brightLimbFromUp = q - chi;
  const limbTilt = normRad(
    phase <= 0.5
      ? brightLimbFromUp - Math.PI / 2
      : brightLimbFromUp + Math.PI / 2,
  );
  const edgeDist = Math.min(illumination, 1 - illumination);
  const blendRaw = Math.min(1, Math.max(0, (edgeDist - 0.01) / 0.07));
  const limbWeight = blendRaw * blendRaw * (3 - 2 * blendRaw);
  const tilt = normRad(
    parallactic + normRad(limbTilt - parallactic) * limbWeight,
  );

  const parallacticDeg = Math.round(parallactic / DEG2RAD);
  return { phase, illumination, tilt, parallacticDeg };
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
