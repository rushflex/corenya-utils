import test from 'node:test';
import assert from 'node:assert/strict';
import { sleep, debounce, throttle, retry, withTimeout, once, pLimit, poll, deferred } from '../src/index.js';

test('sleep verilen süreyi bekler', async () => {
  const start = Date.now();
  await sleep(25);
  assert.ok(Date.now() - start >= 15);
  await sleep(-10);
});

test('debounce son çağrıyı geciktirir; cancel ve flush çalışır', async () => {
  let calls = [];
  const fn = debounce((value) => {
    calls.push(value);
    return value * 2;
  }, 20);
  fn(1);
  fn(2);
  fn(3);
  assert.deepEqual(calls, []);
  await sleep(45);
  assert.deepEqual(calls, [3]);

  fn(4);
  fn.cancel();
  await sleep(35);
  assert.deepEqual(calls, [3]);

  fn(5);
  assert.equal(fn.flush(), 10);
  assert.deepEqual(calls, [3, 5]);

  const leadingCalls = [];
  const leading = debounce((value) => leadingCalls.push(value), 20, { leading: true });
  leading(1);
  leading(2);
  assert.deepEqual(leadingCalls, [1]);
  await sleep(45);
  assert.deepEqual(leadingCalls, [1, 2]);
});

test('throttle ilk çağrıyı hemen, son çağrıyı bekleme sonunda çalıştırır', async () => {
  const calls = [];
  const fn = throttle((value) => {
    calls.push(value);
    return value;
  }, 30);
  fn(1);
  fn(2);
  fn(3);
  assert.deepEqual(calls, [1]);
  await sleep(55);
  assert.deepEqual(calls, [1, 3]);
  assert.equal(fn.flush(), 3);
});

test('retry başarısız denemeleri tekrar dener ve son hatayı fırlatır', async () => {
  let attempts = 0;
  const result = await retry(async (attempt) => {
    attempts = attempt;
    if (attempt < 3) throw new Error('geçici');
    return 'tamam';
  }, { attempts: 4, delay: 1 });
  assert.equal(result, 'tamam');
  assert.equal(attempts, 3);

  const onRetry = [];
  await assert.rejects(
    retry(async () => { throw new Error('kalıcı'); }, { attempts: 2, delay: 1, onRetry: (error, attempt) => onRetry.push(attempt) }),
    /kalıcı/
  );
  assert.deepEqual(onRetry, [1]);

  let calls = 0;
  await assert.rejects(
    retry(async () => { calls += 1; throw new Error('dur'); }, { attempts: 5, delay: 1, shouldRetry: () => false }),
    /dur/
  );
  assert.equal(calls, 1);
});

test('withTimeout süre aşımında reddeder ve normal değeri korur', async () => {
  assert.equal(await withTimeout(Promise.resolve(42), 50), 42);
  await assert.rejects(withTimeout(sleep(50), 5, 'çok yavaş'), /çok yavaş/);
});

test('once yalnızca ilk çağrıda çalışır', () => {
  let count = 0;
  const init = once((value) => {
    count += 1;
    return value + 1;
  });
  assert.equal(init(1), 2);
  assert.equal(init(10), 2);
  assert.equal(count, 1);
});

test('pLimit eşzamanlılığı sınırlar ve durum sayaçlarını günceller', async () => {
  const limit = pLimit(2);
  let active = 0;
  let peak = 0;
  const jobs = Array.from({ length: 6 }, (_, index) => limit(async () => {
    active += 1;
    peak = Math.max(peak, active);
    await sleep(10);
    active -= 1;
    return index;
  }));
  assert.ok(limit.activeCount <= 2);
  assert.ok(limit.pendingCount >= 0);
  const results = await Promise.all(jobs);
  assert.deepEqual(results, [0, 1, 2, 3, 4, 5]);
  assert.equal(peak, 2);
  assert.equal(limit.activeCount, 0);
  assert.equal(limit.pendingCount, 0);
  assert.throws(() => pLimit(0), RangeError);
  await assert.rejects(limit(123), TypeError);
});

test('poll koşul sağlanınca döner, zaman aşımında hata fırlatır', async () => {
  let count = 0;
  const value = await poll(() => {
    count += 1;
    return count >= 3 ? 'hazır' : null;
  }, { interval: 2, timeout: 200 });
  assert.equal(value, 'hazır');
  assert.equal(count, 3);

  await assert.rejects(poll(() => false, { interval: 2, timeout: 15, message: 'olmadı' }), /olmadı/);
  assert.equal(await poll(() => 'son', { interval: 1, timeout: 5, until: () => false, throwOnTimeout: false }), 'son');

  let attempts = 0;
  await assert.rejects(poll(() => { attempts += 1; return false; }, { interval: 5, timeout: 12 }), (error) => {
    assert.equal(error.attempts, attempts);
    return true;
  });
});

test('deferred dışarıdan çözülebilir promise üretir', async () => {
  const d = deferred();
  d.resolve('tamam');
  assert.equal(await d.promise, 'tamam');
  const failed = deferred();
  failed.reject(new Error('hata'));
  await assert.rejects(failed.promise, /hata/);
});
