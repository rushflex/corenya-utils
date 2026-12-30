/** Renk ayrıştırma, dönüştürme, karıştırma ve WCAG erişilebilirlik yardımcıları. */

export interface RgbColor {
  /** 0–255 */
  r: number;
  /** 0–255 */
  g: number;
  /** 0–255 */
  b: number;
  /** 0–1 (varsayılan 1) */
  a?: number;
}

export interface RgbaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface HslColor {
  /** 0–360 derece */
  h: number;
  /** 0–100 */
  s: number;
  /** 0–100 */
  l: number;
}

/** `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()/rgba()`, `hsl()/hsla()` veya kanal nesnesi. */
export type ColorInput = string | RgbColor;

export interface ToHexOptions {
  /** Varsayılan `false`. */
  uppercase?: boolean;
  /** 8 haneli çıktı zorlanır (`true`) veya engellenir (`false`); varsayılan: alfa < 1 ise eklenir. */
  includeAlpha?: boolean;
}

export interface ReadableTextOptions {
  /** Koyu metin rengi; varsayılan `'#070A12'`. */
  dark?: string;
  /** Açık metin rengi; varsayılan `'#ffffff'`. */
  light?: string;
}

export function parseColor(input: unknown): RgbaColor | null;
export function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number };
export function rgbToHsl(r: number, g: number, b: number): HslColor;
export function toHex(input: ColorInput, options?: ToHexOptions): string;
export function toRgb(input: ColorInput): string;
export function toHsl(input: ColorInput): string;
export function mix(first: ColorInput, second: ColorInput, weight?: number): RgbaColor;
export function lighten(input: ColorInput, amount?: number): RgbaColor;
export function darken(input: ColorInput, amount?: number): RgbaColor;
export function withAlpha(input: ColorInput, alpha: number): RgbaColor;
export function luminance(input: ColorInput): number;
export function contrastRatio(first: ColorInput, second: ColorInput): number;
export function isLight(input: ColorInput): boolean;
export function isDark(input: ColorInput): boolean;
export function readableText(background: ColorInput, options?: ReadableTextOptions): string;
export function toRgbaString(input: ColorInput, alpha?: number): string;
export function invertColor(input: ColorInput): RgbaColor;
export function colorFromString(value: unknown): string;
