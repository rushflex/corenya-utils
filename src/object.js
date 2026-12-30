/**
 * corenya-utils · object
 * Güvenli, değiştirmeyen (immutable) nesne yardımcıları.
 * `get` / `has` yalnızca kendi özelliklerine bakar; `set` ve `mergeDeep` __proto__ / constructor / prototype anahtarlarını engeller.
 */

import { DANGEROUS_KEYS, defineOwn, hasOwn, isPlainObject } from './internal.js';

const PATH_SEGMENT = /([^.[\]]+)|\[(?:'([^']*)'|"([^"]*)"|([^\]]*))\]/g;
const ARRAY_INDEX = /^(?:0|[1-9]\d*)$/;

function toPath(path) {
  if (Array.isArray(path)) return path.map(String);
  if (typeof path === 'number') return [String(path)];
  if (typeof path !== 'string') throw new TypeError('get/set/has: yol bir metin veya dizi olmalı');
  if (path === '') return [];
  const parts = [];
  PATH_SEGMENT.lastIndex = 0;
  let match;
  while ((match = PATH_SEGMENT.exec(path)) !== null) {
    const segment = match[1] !== undefined ? match[1] : match[2] !== undefined ? match[2] : match[3] !== undefined ? match[3] : match[4];
    if (segment !== '') parts.push(segment);
  }
  return parts;
}

/**
 * İç içe nesnelerden güvenli okuma. Yol: 'kullanici.adres[0].sehir' veya ['kullanici', 'adres', 0, 'sehir'].
 * Yalnızca kendi özellikleri okunur (prototip zinciri taranmaz); değer undefined ise varsayılan döner.
 */
export function get(target, path, defaultValue) {
  const parts = toPath(path);
  let current = target;
  for (const key of parts) {
    if (current === null || current === undefined) return defaultValue;
    if ((typeof current !== 'object' && typeof current !== 'function') || !hasOwn(current, key)) return defaultValue;
    current = current[key];
  }
  return current === undefined ? defaultValue : current;
}

/** Yolun nesnede kendi özelliği olarak var olup olmadığını söyler (değeri undefined olsa bile true). */
export function has(target, path) {
  const parts = toPath(path);
  let current = target;
  for (const key of parts) {
    if (current === null || current === undefined || (typeof current !== 'object' && typeof current !== 'function')) return false;
    if (!hasOwn(current, key)) return false;
    current = current[key];
  }
  return true;
}

function setIn(container, parts, index, value) {
  if (index === parts.length) return value;
  const key = parts[index];
  const isArray = Array.isArray(container);
  if (isArray && key === 'length') throw new TypeError('set: dizi uzunluğu (length) değiştirilemez');
  const base = container !== null && typeof container === 'object' ? container : undefined;
  const existing = base !== undefined && hasOwn(base, key) ? base[key] : undefined;
  const nextIsIndex = index + 1 < parts.length && ARRAY_INDEX.test(parts[index + 1]);
  let child = existing;
  if (child === null || child === undefined || typeof child !== 'object') {
    child = nextIsIndex ? [] : {};
  }
  const updated = setIn(child, parts, index + 1, value);
  if (isArray) {
    const copy = base ? base.slice() : [];
    if (ARRAY_INDEX.test(key)) copy[Number(key)] = updated;
    else defineOwn(copy, key, updated);
    return copy;
  }
  const copy = base ? { ...base } : {};
  defineOwn(copy, key, updated);
  return copy;
}

/**
 * Yolun sonundaki değeri ayarlar; girdiyi DEĞİŞTİRMEZ, yol boyunca sığ kopyalar alıp yeni kök döndürür.
 * set({ a: { b: 1 } }, 'a.b', 2) → { a: { b: 2 } }; set({}, 'liste[1]', 'x') → { liste: [<1 boş>, 'x'] }
 * Güvenlik için __proto__, constructor ve prototype anahtarlarında TypeError fırlatır.
 */
export function set(target, path, value) {
  const parts = toPath(path);
  if (!parts.length) throw new TypeError('set: yol boş olamaz');
  for (const key of parts) {
    if (DANGEROUS_KEYS.has(key)) throw new TypeError('set: "' + key + '" anahtarına yazılamaz');
  }
  return setIn(target, parts, 0, value);
}

/** Yalnızca belirtilen anahtarların kopyasını alır: pick({a:1, b:2, c:3}, ['a', 'c']) → { a: 1, c: 3 } */
export function pick(target, keys) {
  const result = {};
  if (target === null || target === undefined) return result;
  for (const key of keys || []) {
    const name = String(key);
    if (hasOwn(target, name)) defineOwn(result, name, target[name]);
  }
  return result;
}

/** Belirtilen anahtarlar hariç tüm kendi özelliklerini kopyalar: omit({a:1, b:2, c:3}, ['b']) → { a: 1, c: 3 } */
export function omit(target, keys) {
  const result = {};
  if (target === null || target === undefined) return result;
  const excluded = new Set(Array.from(keys || [], String));
  for (const key of Object.keys(target)) {
    if (!excluded.has(key)) defineOwn(result, key, target[key]);
  }
  return result;
}

/** Anahtar ve değerleri yer değiştirir: invert({ a: 'x', b: 'y' }) → { x: 'a', y: 'b' } */
export function invert(target) {
  const result = {};
  if (target === null || target === undefined) return result;
  for (const key of Object.keys(target)) defineOwn(result, String(target[key]), key);
  return result;
}

/** Değerleri dönüştürür: mapValues({ a: 1, b: 2 }, (v) => v * 10) → { a: 10, b: 20 } */
export function mapValues(target, iteratee) {
  if (typeof iteratee !== 'function') throw new TypeError('mapValues: dönüştürücü bir fonksiyon olmalı');
  const result = {};
  if (target === null || target === undefined) return result;
  for (const key of Object.keys(target)) defineOwn(result, key, iteratee(target[key], key));
  return result;
}

/** Anahtarları dönüştürür: mapKeys({ a: 1 }, (v, k) => k.toUpperCase()) → { A: 1 } */
export function mapKeys(target, iteratee) {
  if (typeof iteratee !== 'function') throw new TypeError('mapKeys: dönüştürücü bir fonksiyon olmalı');
  const result = {};
  if (target === null || target === undefined) return result;
  for (const key of Object.keys(target)) defineOwn(result, String(iteratee(target[key], key)), target[key]);
  return result;
}

function mergeTwo(base, source) {
  const result = base;
  for (const key of Object.keys(source)) {
    if (DANGEROUS_KEYS.has(key)) continue;
    const value = source[key];
    if (value === undefined) continue;
    if (isPlainObject(value)) {
      const existing = hasOwn(result, key) ? result[key] : undefined;
      const nextBase = isPlainObject(existing) ? existing : {};
      defineOwn(result, key, mergeTwo(nextBase, value));
    } else if (Array.isArray(value)) {
      defineOwn(result, key, value.map((item) => cloneDeep(item)));
    } else {
      defineOwn(result, key, cloneDeep(value));
    }
  }
  return result;
}

/**
 * Düz nesneleri derinlemesine birleştirir; girdiler değiştirilmez. Sonraki kaynaklar öncekini ezer,
 * `undefined` değerler yok sayılır, diziler birleştirilmez (kopyasıyla değiştirilir), Map/Set/Date gibi değerler klonlanır.
 * mergeDeep({ a: { x: 1, y: 2 } }, { a: { y: 3, z: 4 } }) → { a: { x: 1, y: 3, z: 4 } }
 */
export function mergeDeep(...sources) {
  let result = {};
  for (const source of sources) {
    if (source === null || source === undefined) continue;
    if (!isPlainObject(source)) throw new TypeError('mergeDeep: yalnızca düz nesneler birleştirilebilir');
    result = mergeTwo(result, source);
  }
  return result;
}

/**
 * Derin kopya: düz nesneler, diziler, Date, RegExp, Map, Set, ArrayBuffer ve tipli diziler klonlanır;
 * döngüsel referanslar korunur; düz olmayan nesneler (sınıf örnekleri, DOM düğümleri) referans olarak bırakılır.
 */
export function cloneDeep(value, seen = new WeakMap()) {
  if (value === null || typeof value !== 'object') return value;
  if (seen.has(value)) return seen.get(value);

  if (value instanceof Date) return new Date(value.getTime());
  if (value instanceof RegExp) {
    const copy = new RegExp(value.source, value.flags);
    copy.lastIndex = value.lastIndex;
    return copy;
  }
  if (value instanceof Map) {
    const copy = new Map();
    seen.set(value, copy);
    for (const [key, item] of value) copy.set(cloneDeep(key, seen), cloneDeep(item, seen));
    return copy;
  }
  if (value instanceof Set) {
    const copy = new Set();
    seen.set(value, copy);
    for (const item of value) copy.add(cloneDeep(item, seen));
    return copy;
  }
  if (value instanceof ArrayBuffer) return value.slice(0);
  if (ArrayBuffer.isView(value)) {
    if (value instanceof DataView) {
      const buffer = value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength);
      return new DataView(buffer);
    }
    if (typeof value.slice === 'function') return value.slice();
    return value;
  }
  if (Array.isArray(value)) {
    const copy = new Array(value.length);
    seen.set(value, copy);
    for (let i = 0; i < value.length; i += 1) {
      if (i in value) copy[i] = cloneDeep(value[i], seen);
    }
    return copy;
  }
  if (!isPlainObject(value)) return value;

  const copy = {};
  seen.set(value, copy);
  for (const key of Object.keys(value)) defineOwn(copy, key, cloneDeep(value[key], seen));
  return copy;
}

function equalBytes(a, b) {
  const left = new Uint8Array(a.buffer || a, a.byteOffset || 0, a.byteLength);
  const right = new Uint8Array(b.buffer || b, b.byteOffset || 0, b.byteLength);
  if (left.length !== right.length) return false;
  for (let i = 0; i < left.length; i += 1) if (left[i] !== right[i]) return false;
  return true;
}

function equal(a, b, seen) {
  // SameValueZero: NaN === NaN, +0 === -0
  if (a === b || (a !== a && b !== b)) return true;
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;

  let partners = seen.get(a);
  if (partners && partners.has(b)) return true;
  if (!partners) {
    partners = new WeakSet();
    seen.set(a, partners);
  }
  partners.add(b);

  if (a instanceof Date || b instanceof Date) return a instanceof Date && b instanceof Date && a.getTime() === b.getTime();
  if (a instanceof RegExp || b instanceof RegExp) return a instanceof RegExp && b instanceof RegExp && a.source === b.source && a.flags === b.flags;

  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i += 1) {
      if (i in a !== i in b) return false;
      if (i in a && !equal(a[i], b[i], seen)) return false;
    }
    return true;
  }
  if (a instanceof Map || b instanceof Map) {
    if (!(a instanceof Map) || !(b instanceof Map) || a.size !== b.size) return false;
    for (const [key, value] of a) {
      if (!b.has(key) || !equal(value, b.get(key), seen)) return false;
    }
    return true;
  }
  if (a instanceof Set || b instanceof Set) {
    if (!(a instanceof Set) || !(b instanceof Set) || a.size !== b.size) return false;
    for (const value of a) if (!b.has(value)) return false;
    return true;
  }
  if (a instanceof ArrayBuffer || b instanceof ArrayBuffer) {
    return a instanceof ArrayBuffer && b instanceof ArrayBuffer && equalBytes(a, b);
  }
  if (ArrayBuffer.isView(a) || ArrayBuffer.isView(b)) {
    if (!ArrayBuffer.isView(a) || !ArrayBuffer.isView(b)) return false;
    if (a.constructor !== b.constructor || a.byteLength !== b.byteLength) return false;
    if (a instanceof DataView || b instanceof DataView) return equalBytes(a, b);
    for (let i = 0; i < a.length; i += 1) {
      const left = a[i];
      const right = b[i];
      if (left !== right && !(left !== left && right !== right)) return false;
    }
    return true;
  }
  if (!isPlainObject(a) || !isPlainObject(b)) return false;

  const leftKeys = Object.keys(a);
  const rightKeys = Object.keys(b);
  if (leftKeys.length !== rightKeys.length) return false;
  for (const key of leftKeys) {
    if (!hasOwn(b, key) || !equal(a[key], b[key], seen)) return false;
  }
  return true;
}

/**
 * Derin eşitlik: diziler, düz nesneler, Date, RegExp, Map, Set, ArrayBuffer ve tipli diziler karşılaştırılır.
 * NaN, NaN'a eşittir. Map ve Set anahtarları referansla (SameValueZero) karşılaştırılır.
 */
export function isEqual(a, b) {
  return equal(a, b, new WeakMap());
}

/** Düz nesne ve dizileri özyinelemeli olarak dondurur; aynı referans döner. */
export function deepFreeze(value, seen = new WeakSet()) {
  if (value === null || typeof value !== 'object' || seen.has(value)) return value;
  if (!Array.isArray(value) && !isPlainObject(value)) return value;
  seen.add(value);
  for (const key of Object.keys(value)) deepFreeze(value[key], seen);
  return Object.freeze(value);
}

/**
 * Boş mu? null/undefined, boş metin/dizi, anahtarsız düz nesne, boş Map/Set, 0 uzunluklu tipli dizi → true;
 * sayı ve boolean değerler → true; Date, RegExp, sınıf örnekleri → false.
 */
export function isEmpty(value) {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string' || Array.isArray(value)) return value.length === 0;
  if (value instanceof Map || value instanceof Set) return value.size === 0;
  if (ArrayBuffer.isView(value)) return value.byteLength === 0;
  if (value instanceof ArrayBuffer) return value.byteLength === 0;
  if (typeof value === 'object') {
    if (isPlainObject(value)) return Object.keys(value).length === 0;
    return false;
  }
  return true;
}

export { isPlainObject };

/** Koşulu sağlayan kendi özelliklerini seçer: pickBy({a: 1, b: 0}, (v) => v > 0) → { a: 1 } */
export function pickBy(target, predicate) {
  if (typeof predicate !== 'function') throw new TypeError('pickBy: predicate bir fonksiyon olmalı');
  const result = {};
  if (!target || typeof target !== 'object') return result;
  for (const key of Object.keys(target)) {
    if (predicate(target[key], key)) defineOwn(result, key, target[key]);
  }
  return result;
}

/** Koşulu sağlayan kendi özelliklerini dışarıda bırakır: omitBy({a: 1, b: 0}, (v) => v === 0) → { a: 1 } */
export function omitBy(target, predicate) {
  if (typeof predicate !== 'function') throw new TypeError('omitBy: predicate bir fonksiyon olmalı');
  const result = {};
  if (!target || typeof target !== 'object') return result;
  for (const key of Object.keys(target)) {
    if (!predicate(target[key], key)) defineOwn(result, key, target[key]);
  }
  return result;
}

/**
 * İç içe düz nesneleri noktalı anahtarlarla tek seviyeye indirir. Diziler ve diğer değerler yaprak sayılır.
 * flattenObject({ a: { b: 1 }, c: [1, 2] }) → { 'a.b': 1, c: [1, 2] }
 * @param {object} target
 * @param {string} [separator='.']
 */
export function flattenObject(target, separator = '.') {
  const sep = String(separator === undefined ? '.' : separator);
  const result = {};
  function walk(value, prefix) {
    if (!isPlainObject(value) || Object.keys(value).length === 0) {
      if (prefix) defineOwn(result, prefix, value);
      return;
    }
    for (const key of Object.keys(value)) {
      const next = prefix ? prefix + sep + key : key;
      walk(value[key], next);
    }
  }
  if (isPlainObject(target)) walk(target, '');
  return result;
}

/**
 * flattenObject'in tersi: noktalı anahtarları yeniden iç içe nesneye dönüştürür.
 * unflattenObject({ 'a.b': 1, c: 2 }) → { a: { b: 1 }, c: 2 }
 * @param {object} target
 * @param {string} [separator='.']
 */
export function unflattenObject(target, separator = '.') {
  const sep = String(separator === undefined ? '.' : separator);
  const result = {};
  if (!target || typeof target !== 'object') return result;
  for (const key of Object.keys(target)) {
    const parts = sep ? key.split(sep) : [key];
    if (parts.some((part) => DANGEROUS_KEYS.has(part))) continue;
    let cursor = result;
    for (let i = 0; i < parts.length - 1; i += 1) {
      const part = parts[i];
      if (!hasOwn(cursor, part) || !isPlainObject(cursor[part])) defineOwn(cursor, part, {});
      cursor = cursor[part];
    }
    defineOwn(cursor, parts[parts.length - 1], target[key]);
  }
  return result;
}
