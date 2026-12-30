/** Yerel saat dilimine göre tarih yardımcıları ve Türkçe biçimlendirme. */

export type DateInput = Date | number | string;

export interface FormatDateOptions extends Intl.DateTimeFormatOptions {
  /** Varsayılan `'tr-TR'`. */
  locale?: string;
}

export interface FormatTimeOptions {
  /** Varsayılan `'tr-TR'`. */
  locale?: string;
  seconds?: boolean;
  hour12?: boolean;
}

export interface StartOfWeekOptions {
  /** 0 = Pazar, 1 = Pazartesi (varsayılan), …, 6 = Cumartesi. */
  weekStartsOn?: number;
}

export function parseISODate(value: string): Date | null;
export function toDate(value: unknown): Date | null;
export function toISODate(value: DateInput): string;
export function isValidDate(value: unknown): boolean;
export function addDays(value: DateInput, days: number): Date | null;
export function addMonths(value: DateInput, months: number): Date | null;
export function startOfDay(value: DateInput): Date | null;
export function startOfWeek(value: DateInput, options?: StartOfWeekOptions): Date | null;
export function startOfMonth(value: DateInput): Date | null;
export function diffDays(first: DateInput, second: DateInput): number | null;
/** `month` 1–12 arası insan ayıdır. */
export function daysInMonth(year: number, month: number): number;
export function isLeapYear(year: number): boolean;
export function isWeekend(value: DateInput): boolean;
export function isSameDay(first: DateInput, second: DateInput): boolean;
export function age(birthDate: DateInput, onDate?: DateInput): number | null;
export function formatDate(value: DateInput, options?: FormatDateOptions): string;
export function formatTime(value: DateInput, options?: FormatTimeOptions): string;
export function formatRelative(value: DateInput, base?: DateInput): string;
export function formatDuration(ms: number, options?: { long?: boolean }): string;
export function isBefore(first: DateInput, second: DateInput): boolean;
export function isAfter(first: DateInput, second: DateInput): boolean;
export function isBetween(value: DateInput, start: DateInput, end: DateInput, options?: { inclusive?: boolean }): boolean;
export function getISOWeek(value: DateInput): number | null;
