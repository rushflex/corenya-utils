/** Sayı, aralık ve Türkçe biçimlendirme yardımcıları. */

export interface MapRangeOptions {
  /** Sonucu hedef aralığa sıkıştır (varsayılan `true`). */
  clamp?: boolean;
}

export interface NumberFormatOptions extends Intl.NumberFormatOptions {
  /** Varsayılan `'tr-TR'`. */
  locale?: string;
}

export interface FormatPercentOptions extends NumberFormatOptions {
  /** Ondalık basamak sayısı; varsayılan 0. */
  decimals?: number;
}

export interface FormatBytesOptions {
  /** Varsayılan `'tr-TR'`. */
  locale?: string;
  /** Ondalık basamak sayısı; varsayılan 1. */
  decimals?: number;
  /** 1024 (varsayılan) veya 1000. */
  base?: 1024 | 1000;
}

export function clamp(value: number, min: number, max: number): number;
export function lerp(a: number, b: number, t: number): number;
export function inverseLerp(a: number, b: number, value: number): number;
export function mapRange(value: number, inMin: number, inMax: number, outMin: number, outMax: number, options?: MapRangeOptions): number;
export function roundTo(value: number, decimals?: number): number;
export function sum(numbers: Iterable<number>): number;
export function sumBy<T>(items: Iterable<T>, selector: ((item: T, index: number) => number) | keyof T): number;
export function mean(numbers: Iterable<number>): number;
export function median(numbers: Iterable<number>): number;
export function mode(numbers: Iterable<number>): number[];
export function percentChange(oldValue: number, newValue: number): number | null;
export function percentOf(part: number, total: number): number | null;
export function formatNumber(value: number, options?: NumberFormatOptions): string;
export function formatCompact(value: number, options?: NumberFormatOptions): string;
export function formatPercent(value: number, options?: FormatPercentOptions): string;
export function formatCurrency(value: number, currency?: string, options?: NumberFormatOptions): string;
export function formatBytes(bytes: number, options?: FormatBytesOptions): string;
export function range(end: number): number[];
export function range(start: number, end: number, step?: number): number[];
export function isEven(value: number): boolean;
export function isOdd(value: number): boolean;
export function randomInt(min: number, max: number, rng?: () => number): number;
export function randomFloat(min?: number, max?: number, rng?: () => number): number;
export function toRoman(value: number): string;
export function fromRoman(text: string): number;
export function gcd(a: number, b: number): number;
export function lcm(a: number, b: number): number;
export function isPrime(value: number): boolean;
export function standardDeviation(values: Iterable<number>): number;
