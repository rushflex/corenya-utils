/** Tarayıcı ve Node.js uyumlu asenkron yardımcılar. */

export function sleep(ms?: number): Promise<void>;

export type Debounced<F extends (...args: any[]) => any> = F & {
  cancel: () => void;
  flush: () => ReturnType<F> | undefined;
};

export interface DebounceOptions {
  leading?: boolean;
  trailing?: boolean;
}

export function debounce<F extends (...args: any[]) => any>(fn: F, wait?: number, options?: DebounceOptions): Debounced<F>;

export interface ThrottleOptions {
  leading?: boolean;
  trailing?: boolean;
}

export function throttle<F extends (...args: any[]) => any>(fn: F, wait?: number, options?: ThrottleOptions): Debounced<F>;

export interface RetryOptions {
  attempts?: number;
  delay?: number;
  factor?: number;
  maxDelay?: number;
  jitter?: boolean;
  shouldRetry?: (error: unknown, attempt: number) => boolean;
  onRetry?: (error: unknown, attempt: number, wait: number) => void;
}

export function retry<T>(fn: (attempt: number) => T | Promise<T>, options?: RetryOptions): Promise<T>;

export function withTimeout<T>(promiseOrValue: T | Promise<T>, ms: number, message?: string): Promise<T>;

export function once<F extends (...args: any[]) => any>(fn: F): F;

export interface LimitFunction {
  <T>(task: () => T | Promise<T>): Promise<T>;
  readonly activeCount: number;
  readonly pendingCount: number;
}

export function pLimit(concurrency: number): LimitFunction;

export interface PollOptions<T> {
  interval?: number;
  timeout?: number;
  until?: (result: T, attempt: number) => boolean;
  throwOnTimeout?: boolean;
  message?: string;
}

export function poll<T>(fn: (attempt: number) => T | Promise<T>, options?: PollOptions<T>): Promise<T>;

export interface Deferred<T> {
  promise: Promise<T>;
  resolve: (value: T | PromiseLike<T>) => void;
  reject: (reason?: unknown) => void;
}

export function deferred<T = void>(): Deferred<T>;
