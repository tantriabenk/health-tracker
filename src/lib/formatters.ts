import type { EdemaLevel, GlucoseContext } from "@/db/schema";

// Server renders on Vercel run in UTC, so every display format pins the family's timezone.
export const APP_TIME_ZONE = process.env.NEXT_PUBLIC_APP_TIMEZONE || "Asia/Makassar";

const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: APP_TIME_ZONE,
});

const shortDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  timeZone: APP_TIME_ZONE,
});

const chartLabelFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: APP_TIME_ZONE,
});

const timeOnlyFormatter = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: APP_TIME_ZONE,
});

const dayHeadingFormatter = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: APP_TIME_ZONE,
});

const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: APP_TIME_ZONE,
});

const hourFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  hourCycle: "h23",
  timeZone: APP_TIME_ZONE,
});

export function formatDateTimeId(date: Date | string): string {
  return dateTimeFormatter.format(new Date(date));
}

export function formatShortDateId(date: Date | string): string {
  return shortDateFormatter.format(new Date(date));
}

export function formatChartLabelId(date: Date | string): string {
  return chartLabelFormatter.format(new Date(date));
}

export function formatTimeId(date: Date | string): string {
  return timeOnlyFormatter.format(new Date(date));
}

export function formatDayHeadingId(date: Date | string): string {
  return dayHeadingFormatter.format(new Date(date));
}

export function formatDateKey(date: Date | string): string {
  return dateKeyFormatter.format(new Date(date));
}

export function getHourInAppTimeZone(date: Date | string): number {
  return Number(hourFormatter.format(new Date(date)));
}

// Runs in the browser only: converts a Date to the value a datetime-local input expects.
export function toLocalDateTimeInputValue(date: Date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export const GLUCOSE_CONTEXT_LABELS: Record<GlucoseContext, string> = {
  fasting: "Puasa (GDP)",
  pre_meal: "Sebelum Makan",
  post_meal_2h: "2 Jam Setelah Makan",
  random: "Sewaktu (GDS)",
  bedtime: "Sebelum Tidur",
};

export const EDEMA_LABELS: Record<EdemaLevel, string> = {
  none: "Tidak Bengkak",
  mild: "Bengkak Ringan",
  moderate: "Bengkak Jelas",
};

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
