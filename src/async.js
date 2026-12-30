/**
 * corenya-utils · async
 * Tarayıcı ve Node.js uyumlu, sıfır bağımlılıklı asenkron yardımcılar.
 * Zamanlayıcılar dışında hiçbir global API'ye ihtiyaç duymaz.
 */

function toDelay(value, fallback = 0) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) return fallback;
  return number;
}

/**
 * Belirtilen süre kadar bekler: await sleep(250)
 * @param {number} [ms] Milisaniye (negatif değerler 0 sayılır)
 * @returns {Promise<void>}
 */
export function sleep(ms = 0) {
  return new Promise((resolve) => setTimeout(resolve, toDelay(ms, 0)));
}

/**
 * Fonksiyonu, son çağrıdan `wait` ms sonra çalıştıracak şekilde geciktirir.
 * `cancel()` bekleyen çağrıyı iptal eder, `flush()` hemen çalıştırır.
 * @template {(...args: any[]) => any} F
 * @param {F} fn
 * @param {number} [wait=0]
 * @param {{ leading?: boolean, trailing?: boolean }} [options]
 * @returns {F & { cancel: () => void, flush: () => ReturnType<F> | undefined }}
 */
export function debounce(fn, wait = 0, options = {}) {
  if (typeof fn !== 'function') throw new TypeError('debounce: fn bir fonksiyon olmalı');
  const delay = toDelay(wait, 0);
  const leading = Boolean(options.leading);
  const trailing = options.trailing !== false;
  let timer = null;
  let lastArgs;
  let lastThis;
  let result;

  function invoke() {
    const args = lastArgs;
    const context = lastThis;
    lastArgs = undefined;
    lastThis = undefined;
    result = fn.apply(context, args);
    return result;
  }

  function onTimeout() {
    timer = null;
    if (trailing && lastArgs) invoke();
    lastArgs = undefined;
    lastThis = undefined;
  }

  function debounced(...args) {
    lastArgs = args;
    lastThis = this;
    const callNow = leading && timer === null;
    if (timer !== null) clearTimeout(timer);
    if (callNow) {
      const value = invoke();
      timer = setTimeout(onTimeout, delay);
      return value;
    }
    timer = setTimeout(onTimeout, delay);
    return result;
  }

  debounced.cancel = function cancel() {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    lastArgs = undefined;
    lastThis = undefined;
  };

  debounced.flush = function flush() {
    if (timer === null || !lastArgs) return result;
    clearTimeout(timer);
    timer = null;
    if (trailing) return invoke();
    lastArgs = undefined;
    lastThis = undefined;
    return result;
  };

  return debounced;
}

/**
 * Fonksiyonu en fazla `wait` ms'de bir çalıştıracak şekilde sınırlar.
 * Varsayılan olarak ilk çağrı hemen, son çağrı ise bekleme süresinin sonunda çalışır.
 * @template {(...args: any[]) => any} F
 * @param {F} fn
 * @param {number} [wait=0]
 * @param {{ leading?: boolean, trailing?: boolean }} [options]
 * @returns {F & { cancel: () => void, flush: () => ReturnType<F> | undefined }}
 */
export function throttle(fn, wait = 0, options = {}) {
  if (typeof fn !== 'function') throw new TypeError('throttle: fn bir fonksiyon olmalı');
  const delay = toDelay(wait, 0);
  const leading = options.leading !== false;
  const trailing = options.trailing !== false;
  let timer = null;
  let lastArgs;
  let lastThis;
  let result;
  let lastInvoke = leading ? 0 : Date.now();

  function invoke() {
    const args = lastArgs;
    const context = lastThis;
    lastArgs = undefined;
    lastThis = undefined;
    lastInvoke = Date.now();
    result = fn.apply(context, args);
    return result;
  }

  function schedule(remaining) {
    if (timer !== null) return;
    timer = setTimeout(function onTimeout() {
      timer = null;
      if (trailing && lastArgs) {
        invoke();
        if (lastArgs) schedule(Math.max(0, delay - (Date.now() - lastInvoke)));
      }
    }, Math.max(0, remaining));
  }

  function throttled(...args) {
    lastArgs = args;
    lastThis = this;
    const now = Date.now();
    const remaining = delay - (now - lastInvoke);
    if (remaining <= 0 || remaining > delay) {
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      if (delay === 0) {
        const context = lastThis;
        const callArgs = lastArgs;
        lastArgs = undefined;
        lastThis = undefined;
        lastInvoke = now;
        result = fn.apply(context, callArgs);
        return result;
      }
      return invoke();
    }
    if (trailing) schedule(remaining);
    return result;
  }

  throttled.cancel = function cancel() {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    lastArgs = undefined;
    lastThis = undefined;
  };

  throttled.flush = function flush() {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    if (lastArgs) return invoke();
    return result;
  };

  return throttled;
}

/**
 * Başarısız olan asenkron bir işlemi geri çekilme (backoff) ile yeniden dener.
 * @template T
 * @param {(attempt: number) => T | Promise<T>} fn Deneme numarası 1'den başlar
 * @param {{
 *   attempts?: number,
 *   delay?: number,
 *   factor?: number,
 *   maxDelay?: number,
 *   jitter?: boolean,
 *   shouldRetry?: (error: unknown, attempt: number) => boolean,
 *   onRetry?: (error: unknown, attempt: number, wait: number) => void
 * }} [options]
 * @returns {Promise<T>}
 */
export async function retry(fn, options = {}) {
  if (typeof fn !== 'function') throw new TypeError('retry: fn bir fonksiyon olmalı');
  const rawAttempts = Math.trunc(Number(options.attempts === undefined ? 3 : options.attempts));
  const attempts = Number.isFinite(rawAttempts) && rawAttempts >= 1 ? rawAttempts : 1;
  const baseDelay = toDelay(options.delay === undefined ? 200 : options.delay, 0);
  const factor = Number.isFinite(options.factor) && Number(options.factor) > 0 ? Number(options.factor) : 2;
  const maxDelay = toDelay(options.maxDelay === undefined ? 30000 : options.maxDelay, 30000);
  const jitter = Boolean(options.jitter);
  let lastError;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      // eslint-disable-next-line no-await-in-loop
      return await fn(attempt);
    } catch (error) {
      lastError = error;
      if (attempt >= attempts) break;
      if (typeof options.shouldRetry === 'function' && !options.shouldRetry(error, attempt)) break;
      const raw = Math.min(maxDelay, baseDelay * Math.pow(factor, attempt - 1));
      const wait = jitter ? Math.random() * raw : raw;
      if (typeof options.onRetry === 'function') options.onRetry(error, attempt, wait);
      // eslint-disable-next-line no-await-in-loop
      if (wait > 0) await sleep(wait);
    }
  }
  throw lastError;
}

/**
 * Bir promise veya değerin en fazla `ms` ms sürmesini sağlar; süre aşılırsa reddeder.
 * @template T
 * @param {T | Promise<T>} promiseOrValue
 * @param {number} ms
 * @param {string} [message]
 * @returns {Promise<T>}
 */
export function withTimeout(promiseOrValue, ms, message = 'withTimeout: zaman aşımı') {
  const delay = toDelay(ms, 0);
  let timer = null;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), delay);
  });
  return Promise.race([Promise.resolve(promiseOrValue), timeout]).finally(() => {
    if (timer !== null) clearTimeout(timer);
  });
}

/**
 * Fonksiyonu yalnızca ilk çağrıda çalıştırır; sonraki çağrılarda ilk sonucu (veya promise'i) döndürür.
 * @template {(...args: any[]) => any} F
 * @param {F} fn
 * @returns {F}
 */
export function once(fn) {
  if (typeof fn !== 'function') throw new TypeError('once: fn bir fonksiyon olmalı');
  let called = false;
  let result;
  return function onceWrapper(...args) {
    if (!called) {
      called = true;
      result = fn.apply(this, args);
    }
    return result;
  };
}

/**
 * Aynı anda en fazla `concurrency` işin çalışmasına izin veren bir kuyruk oluşturur.
 * Dönen fonksiyonun `activeCount` ve `pendingCount` özellikleri canlı durumu gösterir.
 * @param {number} concurrency
 * @returns {(<T>(task: () => T | Promise<T>) => Promise<T>) & { readonly activeCount: number, readonly pendingCount: number }}
 */
export function pLimit(concurrency) {
  const max = Math.trunc(Number(concurrency));
  if (!Number.isFinite(max) || max < 1) throw new RangeError('pLimit: eşzamanlılık 1 veya daha büyük bir tam sayı olmalı');
  let active = 0;
  const queue = [];

  function next() {
    active -= 1;
    if (queue.length) {
      const start = queue.shift();
      start();
    }
  }

  function run(task) {
    return new Promise((resolve, reject) => {
      const start = () => {
        active += 1;
        Promise.resolve()
          .then(task)
          .then(resolve, reject)
          .finally(next);
      };
      if (active < max) start();
      else queue.push(start);
    });
  }

  function limit(task) {
    if (typeof task !== 'function') return Promise.reject(new TypeError('pLimit: görev bir fonksiyon olmalı'));
    return run(task);
  }

  Object.defineProperties(limit, {
    activeCount: { get: () => active, enumerable: true },
    pendingCount: { get: () => queue.length, enumerable: true }
  });

  return limit;
}

/**
 * Koşul sağlanana kadar `fn` fonksiyonunu belirli aralıklarla çağırır.
 * `until` verilmezse dönen değerin truthy olması beklenir. Zaman aşımında hata fırlatır.
 * @template T
 * @param {(attempt: number) => T | Promise<T>} fn
 * @param {{
 *   interval?: number,
 *   timeout?: number,
 *   until?: (result: T, attempt: number) => boolean,
 *   throwOnTimeout?: boolean,
 *   message?: string
 * }} [options]
 * @returns {Promise<T>}
 */
export async function poll(fn, options = {}) {
  if (typeof fn !== 'function') throw new TypeError('poll: fn bir fonksiyon olmalı');
  const interval = toDelay(options.interval === undefined ? 100 : options.interval, 100);
  const rawTimeout = options.timeout === undefined ? 5000 : Number(options.timeout);
  const timeout = rawTimeout === 0 || !Number.isFinite(rawTimeout) ? Infinity : Math.max(0, rawTimeout);
  const until = typeof options.until === 'function' ? options.until : (result) => Boolean(result);
  const deadline = timeout === Infinity ? Infinity : Date.now() + timeout;
  let attempts = 0;
  let lastResult;

  for (;;) {
    attempts += 1;
    // eslint-disable-next-line no-await-in-loop
    lastResult = await fn(attempts);
    if (until(lastResult, attempts)) return lastResult;
    if (Date.now() + interval > deadline) {
      if (options.throwOnTimeout === false) return lastResult;
      const error = new Error(options.message || 'poll: zaman aşımı');
      error.lastResult = lastResult;
      error.attempts = attempts;
      throw error;
    }
    // eslint-disable-next-line no-await-in-loop
    await sleep(interval);
  }
}

/**
 * Dışarıdan çözülecek/reddedilecek bir promise oluşturur.
 * @template T
 * @returns {{ promise: Promise<T>, resolve: (value: T | PromiseLike<T>) => void, reject: (reason?: unknown) => void }}
 */
export function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
