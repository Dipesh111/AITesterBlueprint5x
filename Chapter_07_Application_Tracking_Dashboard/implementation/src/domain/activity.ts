import type { JobApplication } from "./application";

export type ActivityPeriod = "daily" | "weekly" | "monthly";

export interface ActivityBucket {
  key: string;
  label: string;
  rangeLabel: string;
  startDate: string;
  endDate: string;
  count: number;
}

function parseLocalDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day, 12);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

function toLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatWeekLabel(date: Date): string {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(date);
}

function formatDayLabel(date: Date): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    day: "numeric",
  }).format(date);
}

function formatMonthLabel(date: Date): string {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
  }).format(date);
}

export function getApplicationActivity(
  applications: JobApplication[],
  period: ActivityPeriod,
  today: string,
): ActivityBucket[] {
  const anchor = parseLocalDate(today);
  if (!anchor) return [];

  const bucketCount =
    period === "daily" ? 7 : period === "weekly" ? 8 : 6;
  const starts: Date[] = [];

  if (period === "daily") {
    for (let offset = bucketCount - 1; offset >= 0; offset -= 1) {
      starts.push(
        new Date(
          anchor.getFullYear(),
          anchor.getMonth(),
          anchor.getDate() - offset,
          12,
        ),
      );
    }
  } else if (period === "weekly") {
    const daysSinceMonday = (anchor.getDay() + 6) % 7;
    const currentWeekStart = new Date(
      anchor.getFullYear(),
      anchor.getMonth(),
      anchor.getDate() - daysSinceMonday,
      12,
    );
    for (let offset = bucketCount - 1; offset >= 0; offset -= 1) {
      starts.push(
        new Date(
          currentWeekStart.getFullYear(),
          currentWeekStart.getMonth(),
          currentWeekStart.getDate() - offset * 7,
          12,
        ),
      );
    }
  } else {
    for (let offset = bucketCount - 1; offset >= 0; offset -= 1) {
      starts.push(
        new Date(anchor.getFullYear(), anchor.getMonth() - offset, 1, 12),
      );
    }
  }

  return starts.map((start) => {
    const end =
      period === "daily"
        ? start
        : period === "weekly"
          ? new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6, 12)
          : new Date(start.getFullYear(), start.getMonth() + 1, 0, 12);
    const startDate = toLocalDateString(start);
    const endDate = toLocalDateString(end);
    const label =
      period === "daily"
        ? formatDayLabel(start)
        : period === "weekly"
          ? formatWeekLabel(start)
          : formatMonthLabel(start);
    const rangeLabel =
      period === "daily"
        ? new Intl.DateTimeFormat(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          }).format(start)
        : period === "weekly"
          ? `${label} – ${formatWeekLabel(end)}`
          : new Intl.DateTimeFormat(undefined, {
              month: "long",
              year: "numeric",
            }).format(start);

    return {
      key: startDate,
      label,
      rangeLabel,
      startDate,
      endDate,
      count: applications.filter((application) => {
        const appliedDate = parseLocalDate(application.dateApplied);
        if (!appliedDate) return false;
        const dateString = toLocalDateString(appliedDate);
        return dateString >= startDate && dateString <= endDate;
      }).length,
    };
  });
}
