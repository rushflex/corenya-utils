/**
 * corenya-utils · string
 * Türkçe karakterleri doğru ele alan metin yardımcıları.
 */

/** Türkçe ve yaygın Latin diacritic'lerini ASCII karşılığına çevirir (büyük/küçük harf korunur). */
const TR_MAP = {
  'ı': 'i', 'İ': 'I', 'I': 'I', 'i': 'i',
  'ş': 's', 'Ş': 'S', 'ğ': 'g', 'Ğ': 'G',
  'ü': 'u', 'Ü': 'U', 'ö': 'o', 'Ö': 'O',
  'ç': 'c', 'Ç': 'C',
  'â': 'a', 'Â': 'A', 'î': 'i', 'Î': 'I', 'û': 'u', 'Û': 'U',
  'ß': 'ss', 'æ': 'ae', 'Æ': 'AE', 'ø': 'o', 'Ø': 'O',
  'đ': 'd', 'Đ': 'D', 'ł': 'l', 'Ł': 'L'
};

const TR_CHARS = /[ıİIşŞğĞüÜöÖçÇâÂîÎûÛßæÆøØđĐłŁ]/g;
const COMBINING_MARKS = /[\u0300-\u036f]/g;

const HTML_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00A0' };
const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

const collatorCache = new Map();

function toText(value) {
  return value === null || value === undefined ? '' : String(value);
}

function clampInteger(value, min, max) {
  const num = Math.trunc(Number(value));
  if (!Number.isFinite(num)) return min;
  return Math.min(max, Math.max(min, num));
}

/** Metindeki aksanları / Türkçe karakterleri ASCII karşılığına indirger. "İstanbul" → "Istanbul", "ışık" → "isik". */
export function stripDiacritics(value) {
  return toText(value)
    .replace(TR_CHARS, (ch) => TR_MAP[ch])
    .normalize('NFD')
    .replace(COMBINING_MARKS, '');
}

/**
 * URL dostu kısa ad üretir. "Neon Kanban: Çevrimdışı Pano!" → "neon-kanban-cevrimdisi-pano"
 * @param {string} value
 * @param {{ separator?: string, lower?: boolean, maxLength?: number }} [options]
 */
export function slugify(value, options = {}) {
  const separator = options.separator === undefined ? '-' : String(options.separator);
  const lower = options.lower !== false;
  const maxLength = Math.max(0, Math.trunc(Number(options.maxLength) || 0));

  let text = stripDiacritics(value);
  if (lower) text = text.toLowerCase();

  const sep = separator.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const edge = new RegExp('^' + sep + '+|' + sep + '+$', 'g');
  const trailing = new RegExp(sep + '+$');

  text = text.replace(/[^A-Za-z0-9]+/g, separator).replace(edge, '');
  if (maxLength > 0 && text.length > maxLength) {
    text = text.slice(0, maxLength).replace(trailing, '');
  }
  return text;
}

/** İlk harfi yerel büyük harfe çevirir. */
export function capitalize(value, locale = 'tr') {
  const chars = Array.from(toText(value));
  if (!chars.length) return '';
  chars[0] = chars[0].toLocaleUpperCase(locale);
  return chars.join('');
}

/** Her kelimenin ilk harfini büyütür, kalanını yerel küçük harfe çevirir. "NEON KANBAN" → "Neon Kanban" */
export function titleCase(value, locale = 'tr') {
  return normalizeWhitespace(value)
    .split(' ')
    .map((word) => capitalize(word.toLocaleLowerCase(locale), locale))
    .join(' ');
}

/** Metni camelCase / PascalCase / kebab-case / snake_case / CONSTANT_CASE için kelimelere ayırır (aksanlar sadeleşir). */
function splitWords(value) {
  return stripDiacritics(value)
    .replace(/['’]/g, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean);
}

function upperFirst(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/** "neon kanban pano" → "neonKanbanPano" */
export function camelCase(value) {
  return splitWords(value)
    .map((word, index) => (index === 0 ? word.toLowerCase() : upperFirst(word.toLowerCase())))
    .join('');
}

/** "neon kanban pano" → "NeonKanbanPano" */
export function pascalCase(value) {
  return splitWords(value).map((word) => upperFirst(word.toLowerCase())).join('');
}

/** "NeonKanban Pano" → "neon-kanban-pano" */
export function kebabCase(value) {
  return splitWords(value).map((word) => word.toLowerCase()).join('-');
}

/** "NeonKanban Pano" → "neon_kanban_pano" */
export function snakeCase(value) {
  return splitWords(value).map((word) => word.toLowerCase()).join('_');
}

/** "NeonKanban Pano" → "NEON_KANBAN_PANO" */
export function constantCase(value) {
  return splitWords(value).map((word) => word.toUpperCase()).join('_');
}

/**
 * Metni Unicode kod noktalarını bozmadan kısaltır.
 * truncate('Neon Hava Durumu', 10) → 'Neon Hava…'
 * @param {string} value
 * @param {number} maxLength Kod noktası cinsinden azami uzunluk (ek dahil)
 * @param {string} [suffix]
 */
export function truncate(value, maxLength, suffix = '…') {
  const chars = Array.from(toText(value));
  const limit = Math.trunc(Number(maxLength));
  if (!Number.isFinite(limit) || limit <= 0) return '';
  if (chars.length <= limit) return chars.join('');
  const tail = Array.from(String(suffix === undefined ? '' : suffix));
  if (tail.length >= limit) return tail.slice(0, limit).join('');
  return chars.slice(0, limit - tail.length).join('') + tail.join('');
}

/** HTML özel karakterlerini kaçırır (XSS'e karşı metni güvenli hale getirir). */
export function escapeHtml(value) {
  return toText(value).replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
}

/** escapeHtml ile kaçırılmış adlandırılmış ve sayısal varlıkları geri çözer. */
export function unescapeHtml(value) {
  return toText(value).replace(/&(?:#x([0-9a-fA-F]+)|#(\d+)|([a-zA-Z][a-zA-Z0-9]*));/g, (match, hex, dec, name) => {
    if (hex !== undefined || dec !== undefined) {
      const code = parseInt(hex !== undefined ? hex : dec, hex !== undefined ? 16 : 10);
      if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) return match;
      try {
        return String.fromCodePoint(code);
      } catch {
        return match;
      }
    }
    const entity = HTML_ENTITIES[name.toLowerCase()];
    return entity === undefined ? match : entity;
  });
}

/** Boşluklarla ayrılmış kelime sayısı. */
export function countWords(value) {
  const text = normalizeWhitespace(value);
  return text ? text.split(' ').length : 0;
}

/** Ardışık boşlukları (satır sonları dahil) tek boşluğa indirger ve baştaki/sondaki boşlukları kırpar. */
export function normalizeWhitespace(value) {
  return toText(value).replace(/\s+/g, ' ').trim();
}

/**
 * Her kelimenin ilk harfinden baş harfleri üretir. "Rush Flex" → "RF"
 * @param {string} value
 * @param {{ count?: number, locale?: string, separator?: string }} [options]
 */
export function initials(value, options = {}) {
  const count = clampInteger(options.count === undefined ? 2 : options.count, 1, 10);
  const locale = options.locale || 'tr';
  const separator = options.separator === undefined ? '' : String(options.separator);
  const words = normalizeWhitespace(value).split(' ').filter(Boolean).slice(0, count);
  return words.map((word) => Array.from(word)[0].toLocaleUpperCase(locale)).join(separator);
}

/** Metni Unicode kod noktalarına göre ters çevirir (emoji ve bileşik karakterler bozulmaz). */
export function reverse(value) {
  return Array.from(toText(value)).reverse().join('');
}

/** Metin yalnızca boşluklardan mı oluşuyor (null/undefined dahil)? */
export function isBlank(value) {
  return toText(value).trim().length === 0;
}

/**
 * Metnin ortasını gizler; baştan `visibleStart`, sondan `visibleEnd` karakter görünür kalır.
 * Görünür kısımlar tüm metni kapsıyorsa (kısa değerlerde) metnin tamamı maskelenir.
 * @param {string} value
 * @param {{ visibleStart?: number, visibleEnd?: number, char?: string }} [options]
 */
export function mask(value, options = {}) {
  const chars = Array.from(toText(value));
  const length = chars.length;
  if (length === 0) return '';
  const charList = Array.from(options.char === undefined ? '*' : String(options.char));
  const maskChar = charList[0] || '*';
  const start = clampInteger(options.visibleStart === undefined ? 0 : options.visibleStart, 0, length);
  const end = clampInteger(options.visibleEnd === undefined ? 0 : options.visibleEnd, 0, length);
  if (start + end >= length) return maskChar.repeat(length);
  return chars.slice(0, start).join('') + maskChar.repeat(length - start - end) + chars.slice(length - end).join('');
}

/** Büyük/küçük harf duyarsız (Türkçe locale'e uygun) içerik arama. */
export function containsInsensitive(text, query, options = {}) {
  const locale = options.locale || 'tr';
  const needle = toText(query).toLocaleLowerCase(locale);
  if (!needle) return true;
  return toText(text).toLocaleLowerCase(locale).includes(needle);
}

/**
 * `{anahtar}` yer tutucularını doldurur. Bilinmeyen yer tutucular olduğu gibi kalır.
 * template('Merhaba {ad}, {eksik}!', { ad: 'Rush' }) → 'Merhaba Rush, {eksik}!'
 */
export function template(value, data) {
  const source = data !== null && typeof data === 'object' ? data : {};
  return toText(value).replace(/\{([A-Za-z0-9_]+)\}/g, (match, key) => {
    if (!Object.prototype.hasOwnProperty.call(source, key)) return match;
    const replacement = source[key];
    return replacement === null || replacement === undefined ? '' : String(replacement);
  });
}

/**
 * Türkçe alfabeye uygun, sayısal sıralamayı destekleyen metin karşılaştırması.
 * Sıralama fonksiyonlarına doğrudan verilebilir: ['İzmir','Ankara','Çorum'].sort(compareText)
 * @param {string} a
 * @param {string} b
 * @param {{ locale?: string, numeric?: boolean, sensitivity?: 'base'|'accent'|'case'|'variant' }} [options]
 * @returns {number} negatif, 0 veya pozitif
 */
export function compareText(a, b, options = {}) {
  const locale = options.locale || 'tr';
  const numeric = options.numeric !== false;
  const sensitivity = options.sensitivity || 'base';
  const cacheKey = locale + '|' + numeric + '|' + sensitivity;
  let collator = collatorCache.get(cacheKey);
  if (!collator) {
    collator = new Intl.Collator(locale, { numeric, sensitivity });
    collatorCache.set(cacheKey, collator);
  }
  return collator.compare(toText(a), toText(b));
}

/** Türkçe küçük/büyük harf dönüşümü için kısayol: toLocaleLowerCase('tr') */
export function lowerTr(value) {
  return toText(value).toLocaleLowerCase('tr');
}

/** Türkçe küçük/büyük harf dönüşümü için kısayol: toLocaleUpperCase('tr') */
export function upperTr(value) {
  return toText(value).toLocaleUpperCase('tr');
}

/** Düzenli ifadelerde özel anlam taşıyan karakterleri kaçırır: escapeRegExp('a.b?') → 'a\\.b\\?' */
export function escapeRegExp(value) {
  return toText(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * HTML etiketlerini ve script/style içeriklerini kaldırır, yaygın varlıkları çözer.
 * stripHtml('<b>Merhaba</b> &amp; hoş geldin') → 'Merhaba & hoş geldin'
 */
export function stripHtml(value) {
  const withoutBlocks = toText(value)
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  return normalizeWhitespace(unescapeHtml(withoutBlocks.replace(/<[^>]*>/g, ' ')));
}

/**
 * Metni ortadan kısaltır; baş ve son korunur. Kısa metinlerde değişiklik yapmaz.
 * truncateMiddle('rushflex-portfolyo-2026', 14) → 'rushfle…o-2026'
 */
export function truncateMiddle(value, maxLength, suffix = '…') {
  const chars = Array.from(toText(value));
  const limit = Math.trunc(Number(maxLength));
  if (!Number.isFinite(limit) || limit <= 0) return '';
  if (chars.length <= limit) return chars.join('');
  const tail = Array.from(String(suffix === undefined ? '…' : suffix));
  if (tail.length >= limit) return tail.slice(0, limit).join('');
  const remaining = limit - tail.length;
  const start = Math.ceil(remaining / 2);
  const end = remaining - start;
  return chars.slice(0, start).join('') + tail.join('') + (end > 0 ? chars.slice(chars.length - end).join('') : '');
}
