/**
 * corenya-utils · color
 * Renk ayrıştırma, dönüştürme, karıştırma ve WCAG erişilebilirlik yardımcıları.
 *
 * Tüm dönüşüm fonksiyonları `{ r, g, b, a }` (r/g/b 0–255, a 0–1) biçiminde kanal nesnesi döndürür;
 * metin çıktısı için `toHex`, `toRgb`, `toHsl` kullanılır. Geçersiz renklerde TypeError fırlatılır.
 */

const HEX_PATTERN = /^#?([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const RGB_PATTERN = /^rgba?\(([^)]+)\)$/i;
const HSL_PATTERN = /^hsla?\(([^)]+)\)$/i;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function clampByte(value) {
  return Math.round(clamp(Number(value), 0, 255));
}

function clampAlpha(value) {
  return clamp(Number(value), 0, 1);
}

function parseAlphaToken(token) {
  if (token === undefined) return 1;
  const text = String(token).trim();
  const value = text.endsWith('%') ? parseFloat(text) / 100 : parseFloat(text);
  return Number.isFinite(value) ? clamp(value, 0, 1) : null;
}

function splitFunctionArgs(content) {
  return content.trim().split(/[\s,/]+/).filter((part) => part !== '');
}

/**
 * Renk metnini veya kanal nesnesini `{ r, g, b, a }` biçimine çevirir; geçersizse null döner.
 * Desteklenen girdiler: #rgb, #rgba, #rrggbb, #rrggbbaa, rgb()/rgba() (virgül veya boşluk sözdizimi), hsl()/hsla(), { r, g, b, a? }.
 * @param {string|{ r: number, g: number, b: number, a?: number }} input
 * @returns {{ r: number, g: number, b: number, a: number } | null}
 */
export function parseColor(input) {
  if (input !== null && typeof input === 'object') {
    if (!('r' in input) || !('g' in input) || !('b' in input)) return null;
    const r = Number(input.r);
    const g = Number(input.g);
    const b = Number(input.b);
    const a = input.a === undefined ? 1 : Number(input.a);
    if (![r, g, b, a].every(Number.isFinite)) return null;
    return { r: clampByte(r), g: clampByte(g), b: clampByte(b), a: clampAlpha(a) };
  }
  if (typeof input !== 'string') return null;
  const text = input.trim();
  if (!text) return null;

  const hex = HEX_PATTERN.exec(text);
  if (hex) {
    let digits = hex[1];
    if (digits.length === 3 || digits.length === 4) {
      digits = digits.split('').map((ch) => ch + ch).join('');
    }
    const r = parseInt(digits.slice(0, 2), 16);
    const g = parseInt(digits.slice(2, 4), 16);
    const b = parseInt(digits.slice(4, 6), 16);
    const a = digits.length === 8 ? parseInt(digits.slice(6, 8), 16) / 255 : 1;
    return { r, g, b, a };
  }

  const rgb = RGB_PATTERN.exec(text);
  if (rgb) {
    const parts = splitFunctionArgs(rgb[1]);
    if (parts.length !== 3 && parts.length !== 4) return null;
    const channels = parts.slice(0, 3).map((part) => parseFloat(part));
    if (channels.some((value) => !Number.isFinite(value))) return null;
    const alpha = parseAlphaToken(parts[3]);
    if (alpha === null) return null;
    return { r: clampByte(channels[0]), g: clampByte(channels[1]), b: clampByte(channels[2]), a: alpha };
  }

  const hsl = HSL_PATTERN.exec(text);
  if (hsl) {
    const parts = splitFunctionArgs(hsl[1]);
    if (parts.length !== 3 && parts.length !== 4) return null;
    const hue = parseFloat(parts[0].replace(/deg$/i, ''));
    const saturation = parseFloat(parts[1]);
    const lightness = parseFloat(parts[2]);
    if (![hue, saturation, lightness].every(Number.isFinite)) return null;
    const alpha = parseAlphaToken(parts[3]);
    if (alpha === null) return null;
    const converted = hslToRgb(hue, saturation, lightness);
    return { r: converted.r, g: converted.g, b: converted.b, a: alpha };
  }

  return null;
}

function ensureColor(input) {
  const color = parseColor(input);
  if (!color) throw new TypeError('Geçersiz renk değeri: ' + String(input));
  return color;
}

/**
 * HSL (h: derece, s/l: 0–100) → RGB (0–255).
 * hslToRgb(184, 100, 50) → { r: 0, g: 242, b: 255 }
 */
export function hslToRgb(h, s, l) {
  const hue = ((Number(h) % 360) + 360) % 360;
  const sat = clamp(Number(s), 0, 100) / 100;
  const light = clamp(Number(l), 0, 100) / 100;
  const chroma = (1 - Math.abs(2 * light - 1)) * sat;
  const x = chroma * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = light - chroma / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) { r = chroma; g = x; }
  else if (hue < 120) { r = x; g = chroma; }
  else if (hue < 180) { g = chroma; b = x; }
  else if (hue < 240) { g = x; b = chroma; }
  else if (hue < 300) { r = x; b = chroma; }
  else { r = chroma; b = x; }
  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255)
  };
}

/**
 * RGB (0–255) → HSL: { h: 0–360, s: 0–100, l: 0–100 }
 * rgbToHsl(0, 240, 255) → { h: 183.53…, s: 100, l: 50 }
 */
export function rgbToHsl(r, g, b) {
  const red = clamp(Number(r), 0, 255) / 255;
  const green = clamp(Number(g), 0, 255) / 255;
  const blue = clamp(Number(b), 0, 255) / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  const lightness = (max + min) / 2;
  let hue = 0;
  let saturation = 0;
  if (delta !== 0) {
    saturation = delta / (1 - Math.abs(2 * lightness - 1));
    if (max === red) hue = ((green - blue) / delta) % 6;
    else if (max === green) hue = (blue - red) / delta + 2;
    else hue = (red - green) / delta + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }
  return { h: hue, s: saturation * 100, l: lightness * 100 };
}

function toHexByte(value) {
  return clampByte(value).toString(16).padStart(2, '0');
}

/**
 * HEX metni üretir. Alfa 1'den küçükse veya includeAlpha true ise 8 haneli (#rrggbbaa) döner.
 * toHex('rgb(0, 240, 255)') → '#00f0ff'; toHex('#00f0ff80') → '#00f0ff80'
 * @param {string|{ r: number, g: number, b: number, a?: number }} input
 * @param {{ uppercase?: boolean, includeAlpha?: boolean }} [options]
 */
export function toHex(input, options = {}) {
  const color = ensureColor(input);
  const includeAlpha = options.includeAlpha === undefined ? color.a < 1 : Boolean(options.includeAlpha);
  let hex = '#' + toHexByte(color.r) + toHexByte(color.g) + toHexByte(color.b);
  if (includeAlpha) hex += toHexByte(color.a * 255);
  return options.uppercase ? hex.toUpperCase() : hex;
}

/** CSS rgb()/rgba() metni üretir: toRgb('#00f0ff') → 'rgb(0, 240, 255)' */
export function toRgb(input) {
  const color = ensureColor(input);
  if (color.a >= 1) return 'rgb(' + color.r + ', ' + color.g + ', ' + color.b + ')';
  return 'rgba(' + color.r + ', ' + color.g + ', ' + color.b + ', ' + Number(color.a.toFixed(3)) + ')';
}

/** CSS hsl()/hsla() metni üretir: toHsl('#00f0ff') → 'hsl(184, 100%, 50%)' */
export function toHsl(input) {
  const color = ensureColor(input);
  const hsl = rgbToHsl(color.r, color.g, color.b);
  const h = Math.round(hsl.h);
  const s = Math.round(hsl.s);
  const l = Math.round(hsl.l);
  if (color.a >= 1) return 'hsl(' + h + ', ' + s + '%, ' + l + '%)';
  return 'hsla(' + h + ', ' + s + '%, ' + l + '%, ' + Number(color.a.toFixed(3)) + ')';
}

/**
 * İki rengi ağırlıklı olarak karıştırır (alfa dahil). weight: 0 → ilk renk, 1 → ikinci renk.
 * mix('#000000', '#ffffff') → { r: 128, g: 128, b: 128, a: 1 }
 */
export function mix(first, second, weight = 0.5) {
  const a = ensureColor(first);
  const b = ensureColor(second);
  const t = clamp(Number(weight), 0, 1);
  if (Number.isNaN(t)) throw new TypeError('mix: ağırlık sayı olmalı');
  return {
    r: clampByte(a.r + (b.r - a.r) * t),
    g: clampByte(a.g + (b.g - a.g) * t),
    b: clampByte(a.b + (b.b - a.b) * t),
    a: Number((a.a + (b.a - a.a) * t).toFixed(4))
  };
}

/** Rengi HSL açıklığını (lightness) 100'e doğru `amount` (0–1) oranında açar. */
export function lighten(input, amount = 0.1) {
  const color = ensureColor(input);
  const t = clamp(Number(amount) || 0, 0, 1);
  const hsl = rgbToHsl(color.r, color.g, color.b);
  const rgb = hslToRgb(hsl.h, hsl.s, hsl.l + (100 - hsl.l) * t);
  return { r: rgb.r, g: rgb.g, b: rgb.b, a: color.a };
}

/** Rengi HSL açıklığını (lightness) 0'a doğru `amount` (0–1) oranında koyulaştırır. */
export function darken(input, amount = 0.1) {
  const color = ensureColor(input);
  const t = clamp(Number(amount) || 0, 0, 1);
  const hsl = rgbToHsl(color.r, color.g, color.b);
  const rgb = hslToRgb(hsl.h, hsl.s, hsl.l * (1 - t));
  return { r: rgb.r, g: rgb.g, b: rgb.b, a: color.a };
}

/** Alfa değerini değiştirir (0–1). */
export function withAlpha(input, alpha) {
  const color = ensureColor(input);
  const value = Number(alpha);
  if (!Number.isFinite(value)) throw new TypeError('withAlpha: alfa sayı olmalı');
  return { r: color.r, g: color.g, b: color.b, a: clamp(value, 0, 1) };
}

function channelLuminance(byte) {
  const c = byte / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** WCAG bağıl parlaklığı (0–1); alfa dikkate alınmaz. Siyah → 0, beyaz → 1. */
export function luminance(input) {
  const color = ensureColor(input);
  return 0.2126 * channelLuminance(color.r) + 0.7152 * channelLuminance(color.g) + 0.0722 * channelLuminance(color.b);
}

/** WCAG kontrast oranı (1–21): contrastRatio('#000000', '#ffffff') → 21 */
export function contrastRatio(first, second) {
  const l1 = luminance(first);
  const l2 = luminance(second);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Bağıl parlaklığı 0.179 üzerindeyse açık renk sayar (WCAG koyu metin eşiği). */
export function isLight(input) {
  return luminance(input) > 0.179;
}

/** Açık rengin tersi: isDark('#070A12') → true */
export function isDark(input) {
  return !isLight(input);
}

/**
 * Verilen arka plan rengi üzerinde en yüksek WCAG kontrastını sağlayan metin rengini seçer.
 * readableText('#00f0ff') → '#070A12'; readableText('#070A12') → '#ffffff'
 * @param {string|{ r: number, g: number, b: number, a?: number }} background
 * @param {{ dark?: string, light?: string }} [options]
 */
export function readableText(background, options = {}) {
  const dark = options.dark || '#070A12';
  const light = options.light || '#ffffff';
  return contrastRatio(background, dark) >= contrastRatio(background, light) ? dark : light;
}

/** CSS `rgba(...)` metni üretir: toRgbaString('#00F0FF', 0.5) → 'rgba(0, 240, 255, 0.5)' */
export function toRgbaString(input, alpha) {
  const color = ensureColor(input);
  const a = alpha === undefined ? color.a : clampAlpha(Number(alpha));
  const rounded = Math.round((Number.isFinite(a) ? a : 1) * 1000) / 1000;
  return 'rgba(' + color.r + ', ' + color.g + ', ' + color.b + ', ' + rounded + ')';
}

/** Rengin RGB kanallarını ters çevirir (alfa korunur): invertColor('#000000') → { r: 255, g: 255, b: 255, a: 1 } */
export function invertColor(input) {
  const color = ensureColor(input);
  return { r: 255 - color.r, g: 255 - color.g, b: 255 - color.b, a: color.a };
}

/**
 * Aynı metin için her zaman aynı canlı rengi üretir (etiket, avatar, grafik renkleri için).
 * colorFromString('Rush Flex') → '#...' (FNV-1a karma tabanlı HSL tonu)
 */
export function colorFromString(value) {
  const text = String(value === null || value === undefined ? '' : value);
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  const hue = hash % 360;
  const saturation = 68 + (hash % 17);
  const lightness = 52 + ((hash >>> 8) % 10);
  return toHex(hslToRgb(hue, saturation, lightness));
}
