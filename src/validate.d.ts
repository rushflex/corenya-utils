/** Bağımlılıksız doğrulama yardımcıları. Tüm fonksiyonlar boolean döner. */

export interface URLValidationOptions {
  /** İzin verilen protokoller; varsayılan `['http:', 'https:']`. */
  protocols?: string[];
}

export interface PasswordOptions {
  /** Varsayılan 8. */
  minLength?: number;
  /** Varsayılan `true`. */
  requireUpper?: boolean;
  /** Varsayılan `true`. */
  requireLower?: boolean;
  /** Varsayılan `true`. */
  requireNumber?: boolean;
  /** Varsayılan `false`. */
  requireSymbol?: boolean;
}

export function isEmail(value: unknown): boolean;
export function isURL(value: unknown, options?: URLValidationOptions): boolean;
export function isUUID(value: unknown): boolean;
export function isHexColor(value: unknown): boolean;
export function isStrongPassword(value: unknown, options?: PasswordOptions): boolean;
export function isTCKimlik(value: unknown): boolean;
export function isTurkishIBAN(value: unknown): boolean;
export function isCreditCard(value: unknown): boolean;
export function isJSON(value: unknown): boolean;
export function isSlug(value: unknown): boolean;
export function isNumeric(value: unknown): boolean;
export function isPhoneTR(value: unknown): boolean;
export function isDateString(value: unknown): boolean;
export function isPort(value: unknown): boolean;
export function isPositiveInt(value: unknown): boolean;
