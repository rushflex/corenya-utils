/** Türkçe karakterleri doğru ele alan metin yardımcıları. */

export interface SlugifyOptions {
  /** Ayırıcı; varsayılan `'-'`. */
  separator?: string;
  /** Küçük harfe çevrilsin mi? Varsayılan `true`. */
  lower?: boolean;
  /** Azami uzunluk (0 = sınırsız). */
  maxLength?: number;
}

export interface InitialsOptions {
  /** Kaç kelimeden baş harf alınacağı (1–10); varsayılan 2. */
  count?: number;
  /** Varsayılan `'tr'`. */
  locale?: string;
  /** Harfler arasına eklenecek ayırıcı; varsayılan `''`. */
  separator?: string;
}

export interface MaskOptions {
  /** Baştan görünür kalacak karakter sayısı; varsayılan 0. */
  visibleStart?: number;
  /** Sondan görünür kalacak karakter sayısı; varsayılan 0. */
  visibleEnd?: number;
  /** Maske karakteri; varsayılan `'*'`. */
  char?: string;
}

export interface CompareTextOptions {
  /** Varsayılan `'tr'`. */
  locale?: string;
  /** Sayısal sıralama (`'urun 2' < 'urun 10'`); varsayılan `true`. */
  numeric?: boolean;
  /** Varsayılan `'base'` (büyük/küçük harf ve aksan duyarsız). */
  sensitivity?: 'base' | 'accent' | 'case' | 'variant';
}

export function stripDiacritics(value: unknown): string;
export function slugify(value: unknown, options?: SlugifyOptions): string;
export function capitalize(value: unknown, locale?: string): string;
export function titleCase(value: unknown, locale?: string): string;
export function camelCase(value: unknown): string;
export function pascalCase(value: unknown): string;
export function kebabCase(value: unknown): string;
export function snakeCase(value: unknown): string;
export function constantCase(value: unknown): string;
export function truncate(value: unknown, maxLength: number, suffix?: string): string;
export function escapeHtml(value: unknown): string;
export function unescapeHtml(value: unknown): string;
export function countWords(value: unknown): number;
export function normalizeWhitespace(value: unknown): string;
export function initials(value: unknown, options?: InitialsOptions): string;
export function reverse(value: unknown): string;
export function isBlank(value: unknown): boolean;
export function mask(value: unknown, options?: MaskOptions): string;
export function containsInsensitive(text: unknown, query: unknown, options?: { locale?: string }): boolean;
export function template(value: unknown, data?: Record<string, unknown> | null): string;
export function compareText(a: unknown, b: unknown, options?: CompareTextOptions): number;
export function lowerTr(value: unknown): string;
export function upperTr(value: unknown): string;
export function escapeRegExp(value: unknown): string;
export function stripHtml(value: unknown): string;
export function truncateMiddle(value: unknown, maxLength: number, suffix?: string): string;
