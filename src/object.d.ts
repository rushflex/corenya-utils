/** Güvenli, değiştirmeyen nesne yardımcıları. */

export type Path = string | number | ReadonlyArray<string | number>;

export function get<T = unknown>(target: unknown, path: Path, defaultValue?: T): T | undefined;
export function has(target: unknown, path: Path): boolean;
export function set<T>(target: T, path: Path, value: unknown): T;
export function pick<T extends object, K extends keyof T>(target: T, keys: ReadonlyArray<K>): Pick<T, K>;
export function pick<T extends object>(target: T, keys: ReadonlyArray<string>): Partial<T>;
export function omit<T extends object, K extends keyof T>(target: T, keys: ReadonlyArray<K>): Omit<T, K>;
export function omit<T extends object>(target: T, keys: ReadonlyArray<string>): Partial<T>;
export function invert(target: Record<string, PropertyKey> | null | undefined): Record<string, string>;
export function mapValues<T extends object, R>(target: T, iteratee: (value: T[keyof T], key: keyof T) => R): { [K in keyof T]: R };
export function mapKeys<T extends object>(target: T, iteratee: (value: T[keyof T], key: keyof T) => PropertyKey): Record<string, T[keyof T]>;
export function mergeDeep<T extends object = Record<string, unknown>>(...sources: Array<object | null | undefined>): T;
export function cloneDeep<T>(value: T): T;
export function isEqual(a: unknown, b: unknown): boolean;
export function deepFreeze<T>(value: T): T;
export function isEmpty(value: unknown): boolean;
export function isPlainObject(value: unknown): value is Record<string, unknown>;
export function pickBy<T extends object>(target: T, predicate: (value: T[keyof T], key: keyof T) => boolean): Partial<T>;
export function omitBy<T extends object>(target: T, predicate: (value: T[keyof T], key: keyof T) => boolean): Partial<T>;
export function flattenObject(target: unknown, separator?: string): Record<string, unknown>;
export function unflattenObject(target: unknown, separator?: string): Record<string, unknown>;
