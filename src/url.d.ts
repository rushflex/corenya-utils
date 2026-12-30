/** Sorgu dizesi okuma, yazma ve URL'ye ekleme yardımcıları. */

export type QueryValue = string | number | boolean | bigint | null | undefined;
export type QueryParams = Record<string, QueryValue | QueryValue[]> | URLSearchParams | string;

export function buildQuery(params: QueryParams | null | undefined, options?: { prefix?: string }): string;
export function parseQuery(query: string): Record<string, string | string[]>;
export function appendQuery(url: string, params: QueryParams | null | undefined): string;
export function joinURL(...parts: Array<string | null | undefined | Array<string | null | undefined>>): string;
export function removeQueryParam(url: string, key: string | string[]): string;
export function isAbsoluteURL(value: unknown): boolean;
