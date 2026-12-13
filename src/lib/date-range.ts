import { formatDate, formatMonthYear } from "@/lib/money";

export type DateFilterMode = "ALL" | "DAY" | "MONTH" | "YEAR" | "CUSTOM";

export const DATE_FILTER_MODES: DateFilterMode[] = [
  "ALL",
  "DAY",
  "MONTH",
  "YEAR",
  "CUSTOM",
];

export const DATE_FILTER_LABELS: Record<DateFilterMode, string> = {
  ALL: "Semua waktu",
  DAY: "Per hari",
  MONTH: "Per bulan",
  YEAR: "Per tahun",
  CUSTOM: "Rentang tanggal",
};

export type DateFilter = {
  mode: DateFilterMode;
  anchor: string;
  from: string | null;
  to: string | null;
};

export type DateFilterParams = {
  period?: string | null;
  date?: string | null;
  from?: string | null;
  to?: string | null;
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function toIsoDate(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(
    date.getUTCDate(),
  )}`;
}

export function utcToday(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

function parseIsoDate(value?: string | null): Date | null {
  if (!value || !DATE_PATTERN.test(value)) return null;

  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }

  return parsed;
}

function parseAnchor(mode: DateFilterMode, value?: string | null): Date | null {
  if (!value) return null;

  if (mode === "MONTH" && /^\d{4}-\d{2}$/.test(value)) {
    return parseIsoDate(`${value}-01`);
  }

  if (mode === "YEAR" && /^\d{4}$/.test(value)) {
    return parseIsoDate(`${value}-01-01`);
  }

  return parseIsoDate(value);
}

export function resolveDateFilter(params: DateFilterParams): DateFilter {
  const mode = DATE_FILTER_MODES.includes(params.period as DateFilterMode)
    ? (params.period as DateFilterMode)
    : "ALL";

  const anchor = parseAnchor(mode, params.date) ?? utcToday();
  const from = parseIsoDate(params.from);
  const to = parseIsoDate(params.to);

  return {
    mode,
    anchor: toIsoDate(anchor),
    from: from ? toIsoDate(from) : null,
    to: to ? toIsoDate(to) : null,
  };
}

export function getDateFilterRange(filter: DateFilter): {
  from?: Date;
  to?: Date;
} {
  const anchor = parseIsoDate(filter.anchor) ?? utcToday();

  if (filter.mode === "DAY") {
    return { from: anchor, to: anchor };
  }

  if (filter.mode === "MONTH") {
    return {
      from: new Date(Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth(), 1)),
      to: new Date(
        Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth() + 1, 0),
      ),
    };
  }

  if (filter.mode === "YEAR") {
    return {
      from: new Date(Date.UTC(anchor.getUTCFullYear(), 0, 1)),
      to: new Date(Date.UTC(anchor.getUTCFullYear(), 11, 31)),
    };
  }

  if (filter.mode === "CUSTOM") {
    let from = parseIsoDate(filter.from);
    let to = parseIsoDate(filter.to);

    if (from && to && from > to) {
      [from, to] = [to, from];
    }

    return {
      from: from ?? undefined,
      to: to ?? undefined,
    };
  }

  return {};
}

export function dateFilterInputValue(filter: DateFilter): string {
  if (filter.mode === "MONTH") return filter.anchor.slice(0, 7);
  if (filter.mode === "YEAR") return filter.anchor.slice(0, 4);
  return filter.anchor;
}

export function describeDateFilter(filter: DateFilter): string {
  if (filter.mode === "DAY") return formatDate(filter.anchor);
  if (filter.mode === "MONTH") return formatMonthYear(filter.anchor);
  if (filter.mode === "YEAR") return filter.anchor.slice(0, 4);

  if (filter.mode === "CUSTOM") {
    if (filter.from && filter.to) {
      return `${formatDate(filter.from)} – ${formatDate(filter.to)}`;
    }
    if (filter.from) return `Sejak ${formatDate(filter.from)}`;
    if (filter.to) return `Sampai ${formatDate(filter.to)}`;
    return DATE_FILTER_LABELS.CUSTOM;
  }

  return DATE_FILTER_LABELS.ALL;
}
