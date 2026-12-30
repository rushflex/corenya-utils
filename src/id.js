/**
 * corenya-utils · id
 * Tarayıcı ve Node'da çalışan, kriptografik rastgelelikten (globalThis.crypto) beslenen kimlik üreticileri.
 */

const NANOID_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const SHORTID_ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

function randomBytes(length) {
  const bytes = new Uint8Array(length);
  const source = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (source && typeof source.getRandomValues === 'function') {
    source.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  return bytes;
}

/** RFC 4122 sürüm 4 UUID'si üretir (küçük harf, 36 karakter). Ör. "6f1c2a4e-9b7d-4c3e-8a21-5d0f9e6b7c12" */
export function uuid() {
  const bytes = randomBytes(16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // sürüm 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // varyant 10xx
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' + hex.slice(16, 20) + '-' + hex.slice(20);
}

/**
 * URL güvenli rastgele kimlik (alfabe: A–Z, a–z, 0–9, '-', '_'; 64 karakter olduğu için yanlılık yoktur).
 * Varsayılan 21 karakter yaklaşık 126 bit entropi sağlar.
 * @param {number} [size]
 */
export function nanoid(size = 21) {
  const length = Number(size);
  if (!Number.isInteger(length) || length < 1 || length > 1024) throw new RangeError('nanoid: boyut 1 ile 1024 arasında tam sayı olmalı');
  const bytes = randomBytes(length);
  let id = '';
  for (let i = 0; i < length; i += 1) id += NANOID_ALPHABET[bytes[i] & 63];
  return id;
}

/**
 * Küçük harf ve rakamlardan oluşan kısa, okunabilir kimlik; isteğe bağlı önekle: shortId('gorev') → 'gorev_k3x9ab2q1m'
 * @param {string} [prefix]
 * @param {number} [length] Rastgele kısım uzunluğu (1–64)
 */
export function shortId(prefix = '', length = 10) {
  const size = Number(length);
  if (!Number.isInteger(size) || size < 1 || size > 64) throw new RangeError('shortId: uzunluk 1 ile 64 arasında tam sayı olmalı');
  const limit = 256 - (256 % SHORTID_ALPHABET.length); // 252: yanlılık önleme
  let body = '';
  while (body.length < size) {
    const bytes = randomBytes(Math.max(size, 8));
    for (let i = 0; i < bytes.length && body.length < size; i += 1) {
      if (bytes[i] < limit) body += SHORTID_ALPHABET[bytes[i] % SHORTID_ALPHABET.length];
    }
  }
  const head = prefix === null || prefix === undefined ? '' : String(prefix);
  return head ? head + '_' + body : body;
}

/** 24 karakterlik, zaman sıralı hex kimlik (MongoDB ObjectId benzeri): 4 bayt zaman + 8 bayt rastgele. */
export function objectId() {
  const bytes = randomBytes(12);
  const stamp = Math.floor(Date.now() / 1000) >>> 0;
  bytes[0] = (stamp >>> 24) & 0xff;
  bytes[1] = (stamp >>> 16) & 0xff;
  bytes[2] = (stamp >>> 8) & 0xff;
  bytes[3] = stamp & 0xff;
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Güvenli önek + URL güvenli rastgele gövdeden oluşan kimlik: prefixedId('gorev', 10) → 'gorev_<10 karakter>'
 * Önekteki geçersiz karakterler tireye dönüştürülür; boş kalırsa 'id' kullanılır.
 */
export function prefixedId(prefix = 'id', size = 12) {
  const length = Number(size);
  if (!Number.isInteger(length) || length < 1 || length > 128) throw new RangeError('prefixedId: boyut 1 ile 128 arasında tam sayı olmalı');
  const head = String(prefix === null || prefix === undefined ? 'id' : prefix)
    .trim()
    .replace(/[^A-Za-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'id';
  return head + '_' + nanoid(length);
}
