/** Dizileri değiştirmeyen koleksiyon yardımcıları. */

export type Selector<T, K> = ((item: T, index: number) => K) | keyof T;

export interface SortByOptions {
  /** Varsayılan `'asc'`. */
  order?: 'asc' | 'desc';
  /** Varsayılan `'tr'`. */
  locale?: string;
  /** Sayısal sıralama; varsayılan `true`. */
  numeric?: boolean;
}

export function groupBy<T, K extends PropertyKey>(items: Iterable<T>, selector: Selector<T, K>): Record<K, T[]>;
export function countBy<T, K extends PropertyKey>(items: Iterable<T>, selector?: Selector<T, K>): Record<K, number>;
export function chunk<T>(items: Iterable<T>, size: number): T[][];
export function unique<T>(items: Iterable<T>): T[];
export function uniqueBy<T, K>(items: Iterable<T>, selector: Selector<T, K>): T[];
export function compact<T>(items: Iterable<T | null | undefined | false | 0 | ''>): T[];
export function flatten<T>(items: Iterable<unknown>, depth?: number): T[];
export function shuffle<T>(items: Iterable<T>, rng?: () => number): T[];
export function sample<T>(items: Iterable<T>, rng?: () => number): T | undefined;
export function sampleMany<T>(items: Iterable<T>, count: number, rng?: () => number): T[];
export function sortBy<T>(items: Iterable<T>, selector?: Selector<T, unknown>, options?: SortByOptions): T[];
export function partition<T>(items: Iterable<T>, predicate: (item: T, index: number) => boolean): [T[], T[]];
export function intersection<T>(first: Iterable<T>, second: Iterable<T>): T[];
export function difference<T>(first: Iterable<T>, second: Iterable<T>): T[];
export function union<T>(...arrays: Iterable<T>[]): T[];
export function zip<T extends unknown[][]>(...arrays: { [K in keyof T]: Iterable<T[K]> }): { [K in keyof T]: T[K] | undefined }[];
export function move<T>(items: Iterable<T>, fromIndex: number, toIndex: number): T[];
export function take<T>(items: Iterable<T>, count: number): T[];
export function drop<T>(items: Iterable<T>, count: number): T[];
export function slidingWindow<T>(items: Iterable<T>, size: number, step?: number): T[][];
export function indexBy<T>(items: Iterable<T>, selector: Selector<T, PropertyKey>): Record<string, T>;
