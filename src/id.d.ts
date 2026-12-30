/** Tarayıcı ve Node'da çalışan kimlik üreticileri. */

/** RFC 4122 sürüm 4 UUID'si (küçük harf, 36 karakter). */
export function uuid(): string;
/** URL güvenli rastgele kimlik; varsayılan 21 karakter. */
export function nanoid(size?: number): string;
/** Küçük harf + rakamlardan oluşan kısa kimlik; isteğe bağlı önekle. */
export function shortId(prefix?: string, length?: number): string;
/** 24 karakterlik, zaman sıralı hex kimlik (ObjectId benzeri). */
export function objectId(): string;
/** Güvenli önek + rastgele gövde: prefixedId('gorev', 10). */
export function prefixedId(prefix?: string, size?: number): string;
