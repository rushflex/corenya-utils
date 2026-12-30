/**
 * corenya-utils · validate
 * Bağımlılıksız doğrulama yardımcıları. Tüm fonksiyonlar boolean döner.
 */

const EMAIL_LABEL = /^[A-Za-z0-9ÇĞİÖŞÜçğıöşü](?:[A-Za-z0-9ÇĞİÖŞÜçğıöşü-]{0,61}[A-Za-z0-9ÇĞİÖŞÜçğıöşü])?$/;
const CONTROL_OR_SPACE = /[\s\u0000-\u001F\u007F]/;
const NUMERIC_PATTERN = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;
const UUID_PATTERN = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}|00000000-0000-0000-0000-000000000000)$/i;
const HEX_COLOR_PATTERN = /^#?(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * E-posta adresi doğrulaması (pratik kural seti): tek '@', boşluk yok, yerel kısım ≤ 64,
 * alan adı en az iki etiket, etiketler 1–63 karakter, tire ile başlayıp bitmez, sayısal TLD kabul edilmez.
 * RFC 5322'nin tüm uç durumlarını kapsamaz; kayıt formları için tasarlanmıştır.
 */
export function isEmail(value) {
  if (typeof value !== 'string') return false;
  const text = value.trim();
  if (!text || text.length > 254 || CONTROL_OR_SPACE.test(text)) return false;
  const at = text.indexOf('@');
  if (at <= 0 || at !== text.lastIndexOf('@')) return false;
  const local = text.slice(0, at);
  const domain = text.slice(at + 1);
  if (local.length > 64 || local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false;
  if (domain.length > 253) return false;
  const labels = domain.split('.');
  if (labels.length < 2) return false;
  if (!labels.every((label) => EMAIL_LABEL.test(label))) return false;
  const tld = labels[labels.length - 1];
  return tld.length >= 2 && !/^\d+$/.test(tld);
}

/**
 * URL doğrulaması. Varsayılan olarak yalnızca http: ve https: kabul edilir.
 * @param {string} value
 * @param {{ protocols?: string[] }} [options] İzin verilen protokoller, ör. ['ftp:'] veya ['mailto:']
 */
export function isURL(value, options = {}) {
  if (typeof value !== 'string') return false;
  const text = value.trim();
  if (!text || CONTROL_OR_SPACE.test(text)) return false;
  const protocols = Array.isArray(options.protocols)
    ? options.protocols.map((item) => String(item).toLowerCase().replace(/:?$/, ':'))
    : ['http:', 'https:'];
  let url;
  try {
    url = new URL(text);
  } catch {
    return false;
  }
  if (!protocols.includes(url.protocol)) return false;
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return true;
  const host = url.hostname;
  if (!host) return false;
  if (host === 'localhost' || /^\[[0-9a-f:]+\]$/i.test(host) || /^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return true;
  return host.includes('.') && !host.startsWith('.') && !host.endsWith('.') && !host.includes('..');
}

/** RFC 4122/9562 UUID'si (sürüm 1–8) veya sıfır UUID'si mi? */
export function isUUID(value) {
  return typeof value === 'string' && UUID_PATTERN.test(value.trim());
}

/** #rgb, #rgba, #rrggbb veya #rrggbbaa (baştaki '#' isteğe bağlı) biçiminde HEX renk mi? */
export function isHexColor(value) {
  return typeof value === 'string' && HEX_COLOR_PATTERN.test(value.trim());
}

/**
 * Güçlü parola kontrolü. Türkçe harfler (ç, ğ, ı, İ, ö, ş, ü) de büyük/küçük harf sayılır.
 * @param {string} value
 * @param {{ minLength?: number, requireUpper?: boolean, requireLower?: boolean, requireNumber?: boolean, requireSymbol?: boolean }} [options]
 */
export function isStrongPassword(value, options = {}) {
  if (typeof value !== 'string') return false;
  const minLength = Math.max(1, Math.trunc(Number(options.minLength) || 8));
  if (Array.from(value).length < minLength) return false;
  if (options.requireUpper !== false && !/\p{Lu}/u.test(value)) return false;
  if (options.requireLower !== false && !/\p{Ll}/u.test(value)) return false;
  if (options.requireNumber !== false && !/\p{Nd}/u.test(value)) return false;
  if (options.requireSymbol === true && !/[^\p{L}\p{Nd}]/u.test(value)) return false;
  return true;
}

// T.C. Kimlik No: 11 hane, ilk hane 0 olamaz.
// 10. hane = ((tek hanelerin toplamı × 7) − çift hanelerin toplamı) mod 10
// 11. hane = ilk 10 hanenin toplamı mod 10
/** T.C. Kimlik Numarası algoritma kontrolü (yalnızca biçim/checksum doğrular, resmî kayıt sorgusu değildir). */
export function isTCKimlik(value) {
  const text = typeof value === 'string' ? value.trim() : typeof value === 'number' ? String(value) : '';
  if (!/^[1-9]\d{10}$/.test(text)) return false;
  const digits = text.split('').map(Number);
  const oddSum = digits[0] + digits[2] + digits[4] + digits[6] + digits[8];
  const evenSum = digits[1] + digits[3] + digits[5] + digits[7];
  const tenth = ((oddSum * 7 - evenSum) % 10 + 10) % 10;
  if (digits[9] !== tenth) return false;
  const firstTen = digits.slice(0, 10).reduce((total, digit) => total + digit, 0);
  return digits[10] === firstTen % 10;
}

/**
 * Türkiye IBAN'ı (TR + 24 hane) için ISBN/ISO 7064 mod 97-10 kontrolü; boşluklar yok sayılır, büyük/küçük harf fark etmez.
 * Örnek: isTurkishIBAN('TR33 0006 1005 1978 6457 8413 26') → true
 */
export function isTurkishIBAN(value) {
  if (typeof value !== 'string') return false;
  const text = value.replace(/\s+/g, '').toUpperCase();
  if (!/^TR\d{24}$/.test(text)) return false;
  const rearranged = text.slice(4) + text.slice(0, 4);
  let remainder = 0;
  for (const ch of rearranged) {
    const code = ch >= 'A' && ch <= 'Z' ? ch.charCodeAt(0) - 55 : ch.charCodeAt(0) - 48;
    remainder = code >= 10 ? (remainder * 100 + code) % 97 : (remainder * 10 + code) % 97;
  }
  return remainder === 1;
}

function luhnValid(digits) {
  let total = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = digits.charCodeAt(i) - 48;
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    total += digit;
    double = !double;
  }
  return total % 10 === 0;
}

/** Kart numarası biçim ve Luhn sağlaması (boşluk ve tireler yok sayılır; 13–19 hane). */
export function isCreditCard(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return false;
  const digits = String(value).replace(/[\s-]/g, '');
  if (!/^\d{13,19}$/.test(digits)) return false;
  return luhnValid(digits);
}

/** Geçerli bir JSON metni mi? (Sayı, boş metin veya boşluk gibi JSON olmayan girdiler false döner.) */
export function isJSON(value) {
  if (typeof value !== 'string') return false;
  const text = value.trim();
  if (!text) return false;
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

/** Küçük harf, rakam ve tek tirelerden oluşan URL dostu kısa ad mı? Ör. "neon-kanban-2" */
export function isSlug(value) {
  return typeof value === 'string' && SLUG_PATTERN.test(value);
}

/** Sayısal değer mi? Sayılar için sonlu olma, metinler için ondalık/bilimsel gösterim kontrol edilir. */
export function isNumeric(value) {
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value !== 'string') return false;
  const text = value.trim();
  return text.length > 0 && NUMERIC_PATTERN.test(text);
}

/** Türkiye cep telefonu numarası mı? 05xx, 5xx, +905xx ve 00905xx biçimleri kabul edilir. */
export function isPhoneTR(value) {
  if (typeof value !== 'string') return false;
  const compact = value.replace(/[\s().-]/g, '');
  if (!/^\+?\d+$/.test(compact)) return false;
  let digits = compact.replace(/^\+/, '');
  if (digits.startsWith('0090')) digits = digits.slice(4);
  else if (digits.startsWith('90') && digits.length === 12) digits = digits.slice(2);
  else if (digits.startsWith('0')) digits = digits.slice(1);
  return /^5\d{9}$/.test(digits);
}

/** "YYYY-AA-GG" biçiminde gerçek bir takvim tarihi mi? (29 Şubat artık yıl kontrolü dahil) */
export function isDateString(value) {
  if (typeof value !== 'string') return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

/** Geçerli bir TCP/UDP port numarası mı? (1-65535 arası tam sayı veya sayısal metin) */
export function isPort(value) {
  if (typeof value !== 'number' && typeof value !== 'string') return false;
  if (typeof value === 'string' && !/^\d+$/.test(value.trim())) return false;
  const port = Number(value);
  return Number.isInteger(port) && port >= 1 && port <= 65535;
}

/** Pozitif tam sayı mı? Sayı ve rakamlardan oluşan metin kabul edilir; 0, negatifler ve ondalıklar reddedilir. */
export function isPositiveInt(value) {
  if (typeof value === 'number') return Number.isInteger(value) && value > 0;
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) return Number(value.trim()) > 0;
  return false;
}
