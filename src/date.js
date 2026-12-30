/**
 * corenya-utils · date
 * Yerel saat dilimine göre çalışan tarih yardımcıları ve Türkçe biçimlendirme.
 * Geçersiz tarihlerde dönüşüm fonksiyonları null, biçimlendirme fonksiyonları boş metin döner.
 */

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY_MS = 86400000;

function pad(value, length = 2) {
  return String(value).padStart(length, '0');
}

function validDateOrNull(date) {
  return date instanceof Date && !Number.isNaN(date.getTime()) ? date : null;
}

/**
 * "YYYY-MM-DD" biçimindeki tarihi yerel saat diliminde (gece yarısı) Date'e çevirir; geçersizse null.
 * new Date('2026-12-25') UTC'yi kullandığı için saat dilimi kaymasına yol açabilir; bu fonksiyon kaymaz.
 */
export function parseISODate(value) {
  if (typeof value !== 'string') return null;
  const match = ISO_DATE_PATTERN.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(0);
  date.setHours(0, 0, 0, 0);
  date.setFullYear(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

/**
 * Date, zaman damgası (ms) veya tarih metnini Date'e çevirir; geçersizse null.
 * "YYYY-MM-DD" metinleri yerel saat diliminde yorumlanır.
 */
export function toDate(value) {
  if (value instanceof Date) return validDateOrNull(new Date(value.getTime()));
  if (typeof value === 'number') return Number.isFinite(value) ? validDateOrNull(new Date(value)) : null;
  if (typeof value === 'string') {
    const text = value.trim();
    if (!text) return null;
    if (ISO_DATE_PATTERN.test(text)) return parseISODate(text);
    return validDateOrNull(new Date(text));
  }
  return null;
}

/** Yerel tarihi "YYYY-MM-DD" biçiminde metne çevirir; geçersizse ''. */
export function toISODate(value) {
  const date = toDate(value);
  if (!date) return '';
  return pad(date.getFullYear(), 4) + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
}

/** Değer geçerli bir tarihe dönüştürülebiliyor mu? */
export function isValidDate(value) {
  return toDate(value) !== null;
}

/** Gün ekler (veya çıkarır); yeni Date döner, girdi değişmez. */
export function addDays(value, days) {
  const date = toDate(value);
  const amount = Number(days);
  if (!date || !Number.isFinite(amount)) return null;
  const copy = new Date(date.getTime());
  copy.setDate(copy.getDate() + Math.trunc(amount));
  return copy;
}

/** Ay ekler (veya çıkarır); ay sonu taşmaları hedef ayın son gününe kırpılır (31 Ocak + 1 ay → 28/29 Şubat). */
export function addMonths(value, months) {
  const date = toDate(value);
  const amount = Number(months);
  if (!date || !Number.isFinite(amount)) return null;
  const copy = new Date(date.getTime());
  const day = copy.getDate();
  copy.setDate(1);
  copy.setMonth(copy.getMonth() + Math.trunc(amount));
  const lastDay = daysInMonth(copy.getFullYear(), copy.getMonth() + 1);
  copy.setDate(Math.min(day, lastDay));
  return copy;
}

/** Günün başı (00:00:00.000); yeni Date döner. */
export function startOfDay(value) {
  const date = toDate(value);
  if (!date) return null;
  const copy = new Date(date.getTime());
  copy.setHours(0, 0, 0, 0);
  return copy;
}

/**
 * Haftanın başı (00:00). Varsayılan olarak hafta pazartesi başlar (Türkiye).
 * @param {Date|number|string} value
 * @param {{ weekStartsOn?: number }} [options] 0 = Pazar, 1 = Pazartesi, …, 6 = Cumartesi
 */
export function startOfWeek(value, options = {}) {
  const date = startOfDay(value);
  if (!date) return null;
  const weekStartsOn = Number.isInteger(options.weekStartsOn) ? Math.min(6, Math.max(0, options.weekStartsOn)) : 1;
  const shift = (date.getDay() - weekStartsOn + 7) % 7;
  date.setDate(date.getDate() - shift);
  return date;
}

/** Ayın ilk günü (00:00); yeni Date döner. */
export function startOfMonth(value) {
  const date = startOfDay(value);
  if (!date) return null;
  date.setDate(1);
  return date;
}

/** İki tarih arasındaki tam gün farkı (b - a); yaz saati geçişlerinden etkilenmez. Geçersiz girdide null. */
export function diffDays(first, second) {
  const a = startOfDay(first);
  const b = startOfDay(second);
  if (!a || !b) return null;
  return Math.round((b.getTime() - a.getTime()) / DAY_MS);
}

/** Belirtilen ayın gün sayısı. month 1–12 arası insan ayıdır: daysInMonth(2024, 2) → 29 */
export function daysInMonth(year, month) {
  const y = Number(year);
  const m = Number(month);
  if (!Number.isInteger(y) || !Number.isInteger(m) || m < 1 || m > 12) return NaN;
  const date = new Date(0);
  date.setHours(0, 0, 0, 0);
  date.setFullYear(y, m, 0);
  return date.getDate();
}

/** Artık yıl mı? isLeapYear(2024) → true, isLeapYear(1900) → false */
export function isLeapYear(year) {
  const y = Number(year);
  if (!Number.isInteger(y)) return false;
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

/** Hafta sonu mu (Cumartesi veya Pazar)? Geçersiz tarihte false. */
export function isWeekend(value) {
  const date = toDate(value);
  if (!date) return false;
  const day = date.getDay();
  return day === 0 || day === 6;
}

/** İki tarih aynı güne mi düşüyor (yerel saat)? */
export function isSameDay(first, second) {
  const a = toDate(first);
  const b = toDate(second);
  if (!a || !b) return false;
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** Doğum tarihinden yaş (tam yıl). Doğum tarihi ilerideyse negatif döner. */
export function age(birthDate, onDate = new Date()) {
  const birth = toDate(birthDate);
  const current = toDate(onDate);
  if (!birth || !current) return null;
  let years = current.getFullYear() - birth.getFullYear();
  const monthDiff = current.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && current.getDate() < birth.getDate())) years -= 1;
  return years;
}

/**
 * Intl.DateTimeFormat ile Türkçe tarih biçimlendirme (varsayılan: 25 Aralık 2026).
 * @param {Date|number|string} value
 * @param {Intl.DateTimeFormatOptions & { locale?: string }} [options]
 */
export function formatDate(value, options = {}) {
  const date = toDate(value);
  if (!date) return '';
  const { locale = 'tr-TR', ...formatOptions } = options;
  const settings = Object.keys(formatOptions).length
    ? formatOptions
    : { day: 'numeric', month: 'long', year: 'numeric' };
  try {
    return new Intl.DateTimeFormat(locale, settings).format(date);
  } catch {
    return '';
  }
}

/**
 * Saat biçimlendirme: formatTime('2026-12-25T14:30:00') → '14:30'
 * @param {Date|number|string} value
 * @param {{ locale?: string, seconds?: boolean, hour12?: boolean }} [options]
 */
export function formatTime(value, options = {}) {
  const date = toDate(value);
  if (!date) return '';
  const locale = options.locale || 'tr-TR';
  const settings = {
    hour: '2-digit',
    minute: '2-digit',
    hour12: Boolean(options.hour12)
  };
  if (options.seconds) settings.second = '2-digit';
  try {
    return new Intl.DateTimeFormat(locale, settings).format(date);
  } catch {
    return '';
  }
}

/**
 * Türkçe göreli zaman: "az önce", "5 dakika önce", "2 saat önce", "dün", "3 gün önce", "2 ay önce", "1 yıl önce"
 * veya gelecek için "5 dakika sonra", "yarın", "3 gün sonra"…
 * @param {Date|number|string} value
 * @param {Date|number|string} [base] Karşılaştırma anı (varsayılan: şimdi)
 */
export function formatRelative(value, base = new Date()) {
  const date = toDate(value);
  const reference = toDate(base);
  if (!date || !reference) return '';
  const seconds = (date.getTime() - reference.getTime()) / 1000;
  const abs = Math.abs(seconds);
  const future = seconds > 0;

  if (abs < 45) return 'az önce';
  const minutes = Math.round(abs / 60);
  if (minutes < 60) return minutes + ' dakika ' + (future ? 'sonra' : 'önce');
  const hours = Math.round(abs / 3600);
  if (hours < 24) return hours + ' saat ' + (future ? 'sonra' : 'önce');
  const days = Math.round(abs / 86400);
  if (days === 1) return future ? 'yarın' : 'dün';
  if (days < 30) return days + ' gün ' + (future ? 'sonra' : 'önce');
  const months = Math.max(1, Math.round(days / 30));
  if (months < 12) return months + ' ay ' + (future ? 'sonra' : 'önce');
  const years = Math.max(1, Math.round(days / 365));
  return years + ' yıl ' + (future ? 'sonra' : 'önce');
}

const DURATION_UNITS = [
  ['gün', 'gün', 86400],
  ['sa', 'saat', 3600],
  ['dk', 'dakika', 60],
  ['sn', 'saniye', 1]
];

/**
 * Süreyi okunur biçime çevirir: formatDuration(3723000) → '1 sa 2 dk 3 sn'; { long: true } → '1 saat 2 dakika 3 saniye'
 * @param {number} ms Milisaniye
 * @param {{ long?: boolean }} [options]
 */
export function formatDuration(ms, options = {}) {
  const value = Number(ms);
  if (!Number.isFinite(value)) return '';
  const long = Boolean(options.long);
  const totalSeconds = Math.floor(Math.abs(value) / 1000);
  if (totalSeconds === 0) return '0 ' + (long ? 'saniye' : 'sn');
  let remaining = totalSeconds;
  const parts = [];
  for (const [shortLabel, longLabel, unitSeconds] of DURATION_UNITS) {
    const amount = Math.floor(remaining / unitSeconds);
    if (amount > 0) {
      parts.push(amount + ' ' + (long ? longLabel : shortLabel));
      remaining -= amount * unitSeconds;
    }
  }
  return (value < 0 ? '-' : '') + parts.join(' ');
}

/** İlk tarih ikinciden kesin olarak önce mi? Geçersiz tarihlerde false döner. */
export function isBefore(first, second) {
  const a = toDate(first);
  const b = toDate(second);
  return Boolean(a && b && a.getTime() < b.getTime());
}

/** İlk tarih ikinciden kesin olarak sonra mı? Geçersiz tarihlerde false döner. */
export function isAfter(first, second) {
  const a = toDate(first);
  const b = toDate(second);
  return Boolean(a && b && a.getTime() > b.getTime());
}

/**
 * Tarih [başlangıç, bitiş] aralığında mı? Varsayılan olarak uçlar dahildir.
 * @param {{ inclusive?: boolean }} [options]
 */
export function isBetween(value, start, end, options = {}) {
  const date = toDate(value);
  const from = toDate(start);
  const to = toDate(end);
  if (!date || !from || !to) return false;
  const time = date.getTime();
  const low = Math.min(from.getTime(), to.getTime());
  const high = Math.max(from.getTime(), to.getTime());
  if (options.inclusive === false) return time > low && time < high;
  return time >= low && time <= high;
}

/** ISO 8601 hafta numarası (1-53); geçersiz tarihte null. getISOWeek('2026-01-01') → 1 */
export function getISOWeek(value) {
  const date = toDate(value);
  if (!date) return null;
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNumber = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNumber);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  return Math.ceil(((target.getTime() - yearStart.getTime()) / DAY_MS + 1) / 7);
}
