/**
 * corenya-utils · number
 * Sayı, aralık ve Türkçe biçimlendirme yardımcıları.
 */

import { nextRandom, assertFinite } from './internal.js';

/** Değeri [min, max] aralığına sıkıştırır. */
export function clamp(value, min, max) {
  const num = typeof value === 'number' ? value : Number(value);
  const low = typeof min === 'number' ? min : Number(min);
  const high = typeof max === 'number' ? max : Number(max);
  if (Number.isNaN(num)) return NaN;
  return Math.min(Math.max(num, low), high);
}

/** Doğrusal ara değer: lerp(0, 10, 0.25) → 2.5 */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/** lerp'in tersi: value'nun [a, b] içindeki oransal konumu. a === b ise 0 döner. */
export function inverseLerp(a, b, value) {
  if (a === b) return 0;
  return (value - a) / (b - a);
}

/**
 * Bir aralıktaki değeri başka bir aralığa eşler.
 * mapRange(5, 0, 10, 0, 100) → 50
 * @param {number} value
 * @param {number} inMin
 * @param {number} inMax
 * @param {number} outMin
 * @param {number} outMax
 * @param {{ clamp?: boolean }} [options] clamp: true (varsayılan) ise sonuç [outMin, outMax] dışına taşmaz
 */
export function mapRange(value, inMin, inMax, outMin, outMax, options = {}) {
  let t = inverseLerp(inMin, inMax, value);
  if (options.clamp !== false) t = Math.min(1, Math.max(0, t));
  return outMin + t * (outMax - outMin);
}

/** Belirtilen ondalık basamağa, yarımı sıfırdan uzağa yuvarlar: roundTo(2.675, 2) → 2.68, roundTo(-1.5) → -2 */
export function roundTo(value, decimals = 0) {
  const num = Number(value);
  const digits = Math.trunc(Number(decimals));
  if (!Number.isFinite(num) || !Number.isFinite(digits)) return NaN;
  const factor = 10 ** digits;
  const shifted = num * factor;
  const nudged = Math.abs(shifted) + Number.EPSILON * Math.max(1, Math.abs(shifted));
  const rounded = Math.sign(shifted) * Math.round(nudged) / factor;
  return rounded === 0 ? 0 : rounded;
}

/** Sayı dizisinin toplamı. Boş dizi → 0. */
export function sum(numbers) {
  let total = 0;
  for (const value of numbers) total += Number(value);
  return total;
}

/** Seçici (fonksiyon veya özellik adı) ile toplama: sumBy([{fiyat:10},{fiyat:5}], 'fiyat') → 15 */
export function sumBy(items, selector) {
  const pick = typeof selector === 'function' ? selector : (item) => (item == null ? undefined : item[selector]);
  let total = 0;
  let index = 0;
  for (const item of items) total += Number(pick(item, index++));
  return total;
}

/** Aritmetik ortalama. Boş dizi → NaN. */
export function mean(numbers) {
  const list = Array.from(numbers, Number);
  if (!list.length) return NaN;
  return sum(list) / list.length;
}

/** Medyan (ortanca). Boş dizi → NaN; girdi dizisi değiştirilmez. */
export function median(numbers) {
  const list = Array.from(numbers, Number).sort((a, b) => a - b);
  if (!list.length) return NaN;
  const mid = Math.floor(list.length / 2);
  return list.length % 2 === 1 ? list[mid] : (list[mid - 1] + list[mid]) / 2;
}

/**
 * En sık tekrar eden değer(ler); birden fazla mod varsa hepsi küçükten büyüğe sıralı döner.
 * mode([1, 2, 2, 3, 3]) → [2, 3]
 */
export function mode(numbers) {
  const counts = new Map();
  for (const raw of numbers) {
    const value = Number(raw);
    counts.set(value, (counts.get(value) || 0) + 1);
  }
  let best = 0;
  for (const count of counts.values()) if (count > best) best = count;
  if (best === 0) return [];
  return Array.from(counts.entries())
    .filter((entry) => entry[1] === best)
    .map((entry) => entry[0])
    .sort((a, b) => a - b);
}

/**
 * Yüzde değişim: (yeni - eski) / |eski| × 100. eski 0 ise veya girdiler sonlu değilse null.
 * percentChange(200, 250) → 25
 */
export function percentChange(oldValue, newValue) {
  const before = Number(oldValue);
  const after = Number(newValue);
  if (!Number.isFinite(before) || !Number.isFinite(after) || before === 0) return null;
  return ((after - before) / Math.abs(before)) * 100;
}

/** Parçanın bütüne oranı (yüzde). Bütün 0 ise null. percentOf(25, 200) → 12.5 */
export function percentOf(part, total) {
  const p = Number(part);
  const t = Number(total);
  if (!Number.isFinite(p) || !Number.isFinite(t) || t === 0) return null;
  return (p / t) * 100;
}

function withLocale(options) {
  const { locale = 'tr-TR', ...rest } = options || {};
  return { locale, rest };
}

/** Intl.NumberFormat ile yerel biçimlendirme: formatNumber(1234567.891, { maximumFractionDigits: 2 }) → "1.234.567,89" */
export function formatNumber(value, options = {}) {
  const { locale, rest } = withLocale(options);
  return new Intl.NumberFormat(locale, rest).format(Number(value));
}

/** Kısa biçim: formatCompact(1500) → "1,5 B", formatCompact(2500000) → "2,5 Mn" */
export function formatCompact(value, options = {}) {
  const { locale, rest } = withLocale(options);
  return new Intl.NumberFormat(locale, { notation: 'compact', ...rest }).format(Number(value));
}

/** Oranı yüzdeye çevirir: formatPercent(0.256) → "%26", formatPercent(0.256, { decimals: 1 }) → "%25,6" */
export function formatPercent(value, options = {}) {
  const { locale, rest } = withLocale(options);
  const decimals = Math.max(0, Math.trunc(Number(rest.decimals) || 0));
  const { decimals: _ignored, ...formatOptions } = rest;
  return new Intl.NumberFormat(locale, {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    ...formatOptions
  }).format(Number(value));
}

/** Para birimi biçimlendirme: formatCurrency(1234.5) → "₺1.234,50" */
export function formatCurrency(value, currency = 'TRY', options = {}) {
  const { locale, rest } = withLocale(options);
  return new Intl.NumberFormat(locale, { style: 'currency', currency, ...rest }).format(Number(value));
}

const BYTE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB'];

/**
 * Bayt cinsinden boyutu okunur biçime çevirir: formatBytes(1536) → "1,5 KB"
 * @param {number} bytes
 * @param {{ locale?: string, decimals?: number, base?: number }} [options]
 */
export function formatBytes(bytes, options = {}) {
  const { locale = 'tr-TR', decimals = 1, base = 1024 } = options;
  const value = Number(bytes);
  if (!Number.isFinite(value)) return '';
  const unitBase = base === 1000 ? 1000 : 1024;
  const digits = Math.min(20, Math.max(0, Math.trunc(Number(decimals) || 0)));
  const sign = value < 0 ? '-' : '';
  let size = Math.abs(value);
  let unit = 0;
  while (size >= unitBase && unit < BYTE_UNITS.length - 1) {
    size /= unitBase;
    unit += 1;
  }
  const formatted = new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(size);
  return sign + formatted + ' ' + BYTE_UNITS[unit];
}

/**
 * Sayı aralığı üretir: range(1, 5) → [1, 2, 3, 4, 5]; range(0, 10, 2) → [0, 2, 4, 6, 8, 10];
 * range(3) → [0, 1, 2]; range(5, 0, -2) → [5, 3, 1]
 */
export function range(start, end, step = 1) {
  const stride = Number(step);
  if (stride === 0) throw new RangeError('range: adım 0 olamaz');
  let from = Number(start);
  let to = end === undefined ? Number(start) - Math.abs(stride) : Number(end);
  if (end === undefined) from = 0;
  if (!Number.isFinite(from) || !Number.isFinite(to) || !Number.isFinite(stride)) throw new TypeError('range: değerler sonlu sayı olmalı');
  const result = [];
  if (stride > 0) {
    for (let value = from; value <= to + 1e-12; value += stride) result.push(Math.round(value * 1e12) / 1e12);
  } else {
    for (let value = from; value >= to - 1e-12; value += stride) result.push(Math.round(value * 1e12) / 1e12);
  }
  return result;
}

/** Çift tam sayı mı? */
export function isEven(value) {
  return Number.isInteger(value) && Math.abs(value % 2) === 0;
}

/** Tek tam sayı mı? */
export function isOdd(value) {
  return Number.isInteger(value) && Math.abs(value % 2) === 1;
}

/**
 * [min, max] aralığında (uçlar dahil) rastgele tam sayı.
 * @param {number} min
 * @param {number} max
 * @param {() => number} [rng] Test için 0 ≤ rng() < 1 üreten fonksiyon
 */
export function randomInt(min, max, rng = Math.random) {
  const low = Math.ceil(Math.min(Number(min), Number(max)));
  const high = Math.floor(Math.max(Number(min), Number(max)));
  if (!Number.isFinite(low) || !Number.isFinite(high) || low > high) throw new RangeError('randomInt: geçersiz aralık');
  return Math.floor(nextRandom(rng) * (high - low + 1)) + low;
}

/** [min, max) aralığında rastgele ondalıklı sayı. */
export function randomFloat(min = 0, max = 1, rng = Math.random) {
  const low = assertFinite(min, 'min');
  const high = assertFinite(max, 'max');
  return low + nextRandom(rng) * (high - low);
}

const ROMAN_TABLE = [
  [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
  [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
  [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
];

/** 1–3999 arası tam sayıyı Roma rakamına çevirir: toRoman(2026) → "MMXXVI" */
export function toRoman(value) {
  const num = Number(value);
  if (!Number.isInteger(num) || num < 1 || num > 3999) throw new RangeError('toRoman: 1 ile 3999 arasında bir tam sayı gerekli');
  let remaining = num;
  let out = '';
  for (const [amount, symbol] of ROMAN_TABLE) {
    while (remaining >= amount) {
      out += symbol;
      remaining -= amount;
    }
  }
  return out;
}

const ROMAN_VALUES = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
const ROMAN_PATTERN = /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/;

/** Roma rakamını sayıya çevirir: fromRoman("MMXXVI") → 2026. Geçersiz biçimde TypeError fırlatır. */
export function fromRoman(text) {
  if (typeof text !== 'string') throw new TypeError('fromRoman: metin gerekli');
  const normalized = text.trim().toUpperCase();
  if (!normalized || !ROMAN_PATTERN.test(normalized)) throw new TypeError('fromRoman: geçersiz Roma rakamı');
  let total = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    const current = ROMAN_VALUES[normalized[i]];
    const next = ROMAN_VALUES[normalized[i + 1]] || 0;
    total += current < next ? -current : current;
  }
  return total;
}

/** İki tam sayının en büyük ortak böleni: gcd(24, 18) → 6 */
export function gcd(a, b) {
  let x = Math.abs(Math.trunc(Number(a)));
  let y = Math.abs(Math.trunc(Number(b)));
  if (!Number.isFinite(x) || !Number.isFinite(y)) return NaN;
  while (y) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x;
}

/** İki tam sayının en küçük ortak katı: lcm(4, 6) → 12; sıfır girdide 0 döner. */
export function lcm(a, b) {
  const x = Math.abs(Math.trunc(Number(a)));
  const y = Math.abs(Math.trunc(Number(b)));
  if (!Number.isFinite(x) || !Number.isFinite(y)) return NaN;
  if (x === 0 || y === 0) return 0;
  return (x / gcd(x, y)) * y;
}

/** Asal sayı mı? (2 asaldır; 1, negatifler ve ondalıklar asal değildir.) */
export function isPrime(value) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 2) return false;
  if (n < 4) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

/**
 * Sayı dizisinin ana kütle standart sapması (popülasyon): standardDeviation([2, 4, 4, 4, 5, 5, 7, 9]) → 2
 * Boş dizide 0 döner; sonlu olmayan değerler yok sayılır.
 */
export function standardDeviation(values) {
  const list = Array.from(values === null || values === undefined ? [] : values)
    .map(Number)
    .filter(Number.isFinite);
  if (!list.length) return 0;
  const avg = list.reduce((sum, value) => sum + value, 0) / list.length;
  const variance = list.reduce((sum, value) => sum + (value - avg) ** 2, 0) / list.length;
  return Math.sqrt(variance);
}
