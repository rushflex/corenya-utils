/**
 * corenya-utils · iç yardımcılar
 * Dışa aktarılmaz; diğer modüller tarafından paylaşılır.
 */

export const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function hasOwn(target, key) {
  return target !== null && target !== undefined && Object.prototype.hasOwnProperty.call(target, key);
}

/** Nesne prototipini kirletmeyecek şekilde kendi özelliğini tanımlar (__proto__ dahil). */
export function defineOwn(target, key, value) {
  Object.defineProperty(target, key, {
    value,
    enumerable: true,
    writable: true,
    configurable: true
  });
  return target;
}

/** Düz nesne mi? (Object.create(null) dahil; Date, Map, sınıf örnekleri hariç) */
export function isPlainObject(value) {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/** [0, 1) aralığında güvenli rastgele sayı üretir. */
export function nextRandom(rng) {
  const value = Number(typeof rng === 'function' ? rng() : NaN);
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 0.9999999999999999;
  return value;
}

export function toFiniteNumber(value) {
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) ? num : NaN;
}

/** Bir değeri fonksiyon ya da özellik adı üzerinden okuyan seçiciye dönüştürür. */
export function toSelector(selector, label = 'Seçici') {
  if (typeof selector === 'function') return selector;
  if (typeof selector === 'string' || typeof selector === 'number') {
    return (item) => (item === null || item === undefined ? undefined : item[selector]);
  }
  throw new TypeError(label + ' bir fonksiyon veya özellik adı olmalı');
}

export function assertFinite(value, name = 'Değer') {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) throw new TypeError(name + ' sonlu bir sayı olmalı');
  return num;
}
