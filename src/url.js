/**
 * corenya-utils · url
 * Sorgu dizesi (query string) okuma, yazma ve URL'ye ekleme yardımcıları.
 */

import { defineOwn, hasOwn } from './internal.js';

function encodeValue(value) {
  return encodeURIComponent(String(value)).replace(/%20/g, '+').replace(/[!'()*]/g, (ch) => '%' + ch.charCodeAt(0).toString(16).toUpperCase());
}

/**
 * Parametre nesnesinden sorgu dizesi üretir. Diziler aynı anahtarla tekrarlanır; null/undefined atlanır.
 * buildQuery({ q: 'neon hava', sayfa: 2 }) → 'q=neon+hava&sayfa=2'
 * @param {Record<string, any>|URLSearchParams|string} params
 * @param {{ prefix?: string }} [options] prefix: '?' verilirse başa eklenir
 */
export function buildQuery(params, options = {}) {
  const prefix = options.prefix === undefined ? '' : String(options.prefix);
  if (params === null || params === undefined) return '';
  if (typeof params === 'string') {
    const trimmed = params.replace(/^[?&]+/, '');
    return trimmed ? prefix + trimmed : '';
  }
  if (typeof URLSearchParams !== 'undefined' && params instanceof URLSearchParams) {
    const text = params.toString();
    return text ? prefix + text : '';
  }
  if (typeof params !== 'object') return '';

  const parts = [];
  for (const key of Object.keys(params)) {
    const value = params[key];
    if (value === null || value === undefined) continue;
    const list = Array.isArray(value) ? value : [value];
    for (const item of list) {
      if (item === null || item === undefined) continue;
      parts.push(encodeValue(key) + '=' + encodeValue(item));
    }
  }
  return parts.length ? prefix + parts.join('&') : '';
}

/**
 * Sorgu dizesini nesneye çevirir. Tekrarlanan anahtarlar dizi olur; sayısal dönüşüm yapılmaz.
 * parseQuery('?a=1&a=2&q=neon+hava') → { a: ['1', '2'], q: 'neon hava' }
 * @param {string} query Baştaki '?' veya '#' isteğe bağlı
 */
export function parseQuery(query) {
  const result = {};
  if (typeof query !== 'string' || !query) return result;
  const text = query.replace(/^[?#]+/, '');
  if (!text) return result;
  const search = new URLSearchParams(text);
  for (const [key, value] of search) {
    if (!hasOwn(result, key)) defineOwn(result, key, value);
    else if (Array.isArray(result[key])) result[key].push(value);
    else defineOwn(result, key, [result[key], value]);
  }
  return result;
}

/**
 * Var olan URL'nin sorgusuna yeni parametreler ekler; mevcut sorgu ve #hash korunur.
 * appendQuery('https://site.com/ara?q=neon#sonuc', { sayfa: 2 }) → 'https://site.com/ara?q=neon&sayfa=2#sonuc'
 */
export function appendQuery(url, params) {
  const text = String(url === null || url === undefined ? '' : url);
  const extra = buildQuery(params);
  if (!extra) return text;
  const hashIndex = text.indexOf('#');
  const hash = hashIndex === -1 ? '' : text.slice(hashIndex);
  const beforeHash = hashIndex === -1 ? text : text.slice(0, hashIndex);
  const queryIndex = beforeHash.indexOf('?');
  const base = queryIndex === -1 ? beforeHash : beforeHash.slice(0, queryIndex);
  const existing = queryIndex === -1 ? '' : beforeHash.slice(queryIndex + 1).replace(/^&+|&+$/g, '');
  return base + '?' + (existing ? existing + '&' + extra : extra) + hash;
}
