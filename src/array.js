/**
 * corenya-utils · array
 * Dizileri değiştirmeyen (immutable) koleksiyon yardımcıları.
 */

import { defineOwn, hasOwn, nextRandom, toSelector } from './internal.js';
import { compareText } from './string.js';

function toList(items) {
  return Array.from(items === null || items === undefined ? [] : items);
}

function pushKey(target, key, item) {
  if (!hasOwn(target, key)) defineOwn(target, key, []);
  target[key].push(item);
}

/**
 * Öğeleri seçiciye göre gruplar. seçici bir fonksiyon ya da özellik adı olabilir.
 * groupBy([1, 2, 3, 4], (n) => n % 2 ? 'tek' : 'cift') → { tek: [1, 3], cift: [2, 4] }
 */
export function groupBy(items, selector) {
  const pick = toSelector(selector);
  const result = {};
  toList(items).forEach((item, index) => pushKey(result, String(pick(item, index)), item));
  return result;
}

/** Her grubun kaç öğe içerdiğini sayar: countBy(['a', 'b', 'a']) → { a: 2, b: 1 } */
export function countBy(items, selector) {
  const pick = selector === undefined ? (item) => item : toSelector(selector);
  const result = {};
  toList(items).forEach((item, index) => {
    const key = String(pick(item, index));
    defineOwn(result, key, hasOwn(result, key) ? result[key] + 1 : 1);
  });
  return result;
}

/**
 * Diziyi sabit boyutlu parçalara böler: chunk([1, 2, 3, 4, 5], 2) → [[1, 2], [3, 4], [5]]
 * @param {Array} items
 * @param {number} size 1 veya daha büyük tam sayı
 */
export function chunk(items, size) {
  const length = Math.trunc(Number(size));
  if (!Number.isFinite(length) || length < 1) throw new RangeError('chunk: boyut 1 veya daha büyük bir tam sayı olmalı');
  const list = toList(items);
  const result = [];
  for (let i = 0; i < list.length; i += length) result.push(list.slice(i, i + length));
  return result;
}

/** Tekrarlanan öğeleri kaldırır (SameValueZero; ilk görülme sırası korunur). */
export function unique(items) {
  return Array.from(new Set(toList(items)));
}

/** Seçiciye göre tekrarları kaldırır: uniqueBy([{id:1},{id:1},{id:2}], 'id') */
export function uniqueBy(items, selector) {
  const pick = toSelector(selector);
  const seen = new Set();
  const result = [];
  toList(items).forEach((item, index) => {
    const key = pick(item, index);
    if (!seen.has(key)) {
      seen.add(key);
      result.push(item);
    }
  });
  return result;
}

/** Falsy değerleri (false, 0, '', null, undefined, NaN) temizler. */
export function compact(items) {
  return toList(items).filter(Boolean);
}

/**
 * İç içe dizileri düzleştirir: flatten([1, [2, [3]]]) → [1, 2, [3]]; derinlik Infinity olabilir.
 * @param {Array} items
 * @param {number} [depth]
 */
export function flatten(items, depth = 1) {
  const level = depth === Infinity ? Infinity : Math.trunc(Number(depth));
  if (Number.isNaN(level) || level < 0) throw new RangeError('flatten: derinlik 0 veya daha büyük olmalı');
  return toList(items).flat(level);
}

/** Fisher–Yates ile karıştırılmış yeni dizi döndürür; girdi değişmez. */
export function shuffle(items, rng = Math.random) {
  const result = toList(items);
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(nextRandom(rng) * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}

/** Diziden rastgele tek bir öğe seçer; boş dizide undefined döner. */
export function sample(items, rng = Math.random) {
  const list = toList(items);
  if (!list.length) return undefined;
  return list[Math.floor(nextRandom(rng) * list.length)];
}

/** Diziden tekrarsız rastgele `count` öğe seçer (karıştırılmış yeni dizi; count büyükse tüm dizi). */
export function sampleMany(items, count, rng = Math.random) {
  const total = Math.trunc(Number(count));
  if (!Number.isFinite(total) || total < 0) throw new RangeError('sampleMany: adet 0 veya daha büyük bir tam sayı olmalı');
  return shuffle(items, rng).slice(0, total);
}

/**
 * Türkçe alfabeye uygun kararlı sıralama. Girdi dizisi değiştirilmez; null/undefined değerler her zaman sona gider.
 * @param {Array} items
 * @param {((item: any, index: number) => any)|string} [selector]
 * @param {{ order?: 'asc'|'desc', locale?: string, numeric?: boolean }} [options]
 */
export function sortBy(items, selector, options = {}) {
  const keyOf = selector === undefined ? (item) => item : toSelector(selector);
  const order = options.order === 'desc' ? -1 : 1;
  const locale = options.locale || 'tr';
  const numeric = options.numeric !== false;
  const decorated = toList(items).map((item, index) => ({ item, index, key: keyOf(item, index) }));

  decorated.sort((a, b) => {
    const aEmpty = a.key === null || a.key === undefined;
    const bEmpty = b.key === null || b.key === undefined;
    if (aEmpty || bEmpty) {
      if (aEmpty && bEmpty) return a.index - b.index;
      return aEmpty ? 1 : -1;
    }
    let diff;
    if (typeof a.key === 'number' && typeof b.key === 'number') diff = a.key - b.key;
    else if (a.key instanceof Date && b.key instanceof Date) diff = a.key.getTime() - b.key.getTime();
    else diff = compareText(a.key, b.key, { locale, numeric });
    if (diff !== 0) return diff * order;
    return a.index - b.index;
  });

  return decorated.map((entry) => entry.item);
}

/** Koşulu sağlayanlar ve sağlamayanlar: partition([1, 2, 3, 4], (n) => n % 2 === 0) → [[2, 4], [1, 3]] */
export function partition(items, predicate) {
  if (typeof predicate !== 'function') throw new TypeError('partition: koşul bir fonksiyon olmalı');
  const yes = [];
  const no = [];
  toList(items).forEach((item, index) => (predicate(item, index) ? yes : no).push(item));
  return [yes, no];
}

/** İki dizide de bulunan benzersiz öğeler (ilk dizinin sırasıyla). */
export function intersection(first, second) {
  const lookup = new Set(toList(second));
  return unique(toList(first).filter((item) => lookup.has(item)));
}

/** Yalnızca ilk dizide bulunan benzersiz öğeler. */
export function difference(first, second) {
  const lookup = new Set(toList(second));
  return unique(toList(first).filter((item) => !lookup.has(item)));
}

/** Tüm dizilerin benzersiz birleşimi (dizilerin sırasıyla). */
export function union(...arrays) {
  const result = [];
  const seen = new Set();
  for (const array of arrays) {
    for (const item of toList(array)) {
      if (!seen.has(item)) {
        seen.add(item);
        result.push(item);
      }
    }
  }
  return result;
}

/** Dizileri aynı hizada gruplar; en uzun dizi belirleyicidir, eksik yerler undefined olur. */
export function zip(...arrays) {
  const lists = arrays.map(toList);
  const length = lists.reduce((max, list) => Math.max(max, list.length), 0);
  const result = [];
  for (let i = 0; i < length; i += 1) result.push(lists.map((list) => list[i]));
  return result;
}

/**
 * Bir öğeyi dizide başka bir konuma taşır (yeni dizi döner). Negatif indeksler sondan sayılır.
 * move(['a', 'b', 'c'], 0, 2) → ['b', 'c', 'a']
 */
export function move(items, fromIndex, toIndex) {
  const list = toList(items);
  const from = Number(fromIndex);
  const to = Number(toIndex);
  if (!Number.isInteger(from) || !Number.isInteger(to)) throw new TypeError('move: indeksler tam sayı olmalı');
  const normalize = (index) => (index < 0 ? list.length + index : index);
  const source = normalize(from);
  let target = normalize(to);
  if (source < 0 || source >= list.length) return list;
  target = Math.min(list.length - 1, Math.max(0, target));
  const copy = list.slice();
  const [moved] = copy.splice(source, 1);
  copy.splice(target, 0, moved);
  return copy;
}

/** Baştan en fazla `count` öğe alır: take([1, 2, 3], 2) → [1, 2] */
export function take(items, count) {
  const total = Math.max(0, Math.trunc(Number(count)) || 0);
  return toList(items).slice(0, total);
}

/** Baştan `count` öğeyi atlar: drop([1, 2, 3], 1) → [2, 3] */
export function drop(items, count) {
  const total = Math.max(0, Math.trunc(Number(count)) || 0);
  return toList(items).slice(total);
}

/**
 * Kayan pencere dilimleri üretir: slidingWindow([1, 2, 3, 4], 2) → [[1, 2], [2, 3], [3, 4]]
 * @param {Iterable<any>} items
 * @param {number} size Pencere boyutu (1+)
 * @param {number} [step=1] Adım (1+)
 */
export function slidingWindow(items, size, step = 1) {
  const list = toList(items);
  const width = Math.trunc(Number(size));
  const advance = Math.trunc(Number(step));
  if (!Number.isFinite(width) || width < 1) throw new RangeError('slidingWindow: boyut 1 veya daha büyük bir tam sayı olmalı');
  if (!Number.isFinite(advance) || advance < 1) throw new RangeError('slidingWindow: adım 1 veya daha büyük bir tam sayı olmalı');
  const result = [];
  for (let i = 0; i + width <= list.length; i += advance) result.push(list.slice(i, i + width));
  return result;
}

/** Seçiciye göre anahtarlanmış nesne üretir: indexBy([{id:'a'},{id:'b'}], 'id') → { a: {...}, b: {...} } */
export function indexBy(items, selector) {
  const pick = toSelector(selector);
  const result = {};
  toList(items).forEach((item, index) => defineOwn(result, String(pick(item, index)), item));
  return result;
}
