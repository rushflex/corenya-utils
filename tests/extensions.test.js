import test from 'node:test';
import assert from 'node:assert/strict';
import {
  escapeRegExp, stripHtml, truncateMiddle,
  take, drop, slidingWindow, indexBy,
  gcd, lcm, isPrime, standardDeviation,
  pickBy, omitBy, flattenObject, unflattenObject,
  isBefore, isAfter, isBetween, getISOWeek,
  isPhoneTR, isDateString, isPort, isPositiveInt,
  toRgbaString, invertColor, colorFromString,
  joinURL, removeQueryParam, isAbsoluteURL,
  objectId, prefixedId
} from '../src/index.js';

test('string: escapeRegExp, stripHtml ve truncateMiddle', () => {
  assert.equal(escapeRegExp('a.b? [x]'), 'a\\.b\\? \\[x\\]');
  assert.equal(stripHtml('<b>Merhaba</b> &amp; hoş geldin'), 'Merhaba & hoş geldin');
  assert.equal(stripHtml('<script>alert(1)</script><p>Güvenli</p>'), 'Güvenli');
  assert.equal(truncateMiddle('rushflex-portfolyo-2026', 14), 'rushfle…o-2026');
  assert.equal(truncateMiddle('kısa', 14), 'kısa');
  assert.equal(truncateMiddle('abcdefghij', 5, '..'), 'ab..j');
});

test('array: take, drop, slidingWindow ve indexBy', () => {
  assert.deepEqual(take([1, 2, 3], 2), [1, 2]);
  assert.deepEqual(take([1, 2], -3), []);
  assert.deepEqual(drop([1, 2, 3], 1), [2, 3]);
  assert.deepEqual(drop([1, 2, 3], 99), []);
  assert.deepEqual(slidingWindow([1, 2, 3, 4], 2), [[1, 2], [2, 3], [3, 4]]);
  assert.deepEqual(slidingWindow([1, 2, 3, 4, 5], 2, 2), [[1, 2], [3, 4]]);
  assert.throws(() => slidingWindow([1], 0), RangeError);
  const indexed = indexBy([{ id: 'a', n: 1 }, { id: 'b', n: 2 }], 'id');
  assert.equal(indexed.a.n, 1);
  assert.equal(indexed.b.n, 2);
});

test('number: gcd, lcm, isPrime ve standardDeviation', () => {
  assert.equal(gcd(24, 18), 6);
  assert.equal(gcd(-24, 18), 6);
  assert.equal(lcm(4, 6), 12);
  assert.equal(lcm(0, 6), 0);
  assert.equal(isPrime(2), true);
  assert.equal(isPrime(1), false);
  assert.equal(isPrime(97), true);
  assert.equal(isPrime(100), false);
  assert.equal(isPrime(2.5), false);
  assert.equal(standardDeviation([2, 4, 4, 4, 5, 5, 7, 9]), 2);
  assert.equal(standardDeviation([]), 0);
});

test('object: pickBy, omitBy, flattenObject ve unflattenObject', () => {
  assert.deepEqual(pickBy({ a: 1, b: 0, c: 3 }, (value) => value > 0), { a: 1, c: 3 });
  assert.deepEqual(omitBy({ a: 1, b: 0, c: 3 }, (value) => value === 0), { a: 1, c: 3 });
  assert.deepEqual(flattenObject({ a: { b: 1, c: { d: 2 } }, e: [1, 2] }), { 'a.b': 1, 'a.c.d': 2, e: [1, 2] });
  assert.deepEqual(unflattenObject({ 'a.b': 1, 'a.c.d': 2, e: 3 }), { a: { b: 1, c: { d: 2 } }, e: 3 });
  assert.deepEqual(unflattenObject({ '__proto__.x': 1, safe: 2 }), { safe: 2 });
});

test('date: isBefore, isAfter, isBetween ve getISOWeek', () => {
  assert.equal(isBefore('2026-01-01', '2026-01-02'), true);
  assert.equal(isBefore('2026-01-02', '2026-01-02'), false);
  assert.equal(isAfter('2026-01-03', '2026-01-02'), true);
  assert.equal(isBetween('2026-06-15', '2026-06-01', '2026-06-30'), true);
  assert.equal(isBetween('2026-06-01', '2026-06-01', '2026-06-30', { inclusive: false }), false);
  assert.equal(getISOWeek('2026-01-01'), 1);
  assert.equal(getISOWeek('2025-12-29'), 1);
  assert.equal(getISOWeek('geçersiz'), null);
});

test('validate: isPhoneTR, isDateString, isPort ve isPositiveInt', () => {
  assert.equal(isPhoneTR('0532 123 45 67'), true);
  assert.equal(isPhoneTR('+90 (532) 123-45-67'), true);
  assert.equal(isPhoneTR('00905321234567'), true);
  assert.equal(isPhoneTR('5321234567'), true);
  assert.equal(isPhoneTR('02121234567'), false);
  assert.equal(isPhoneTR('532123'), false);
  assert.equal(isDateString('2024-02-29'), true);
  assert.equal(isDateString('2025-02-29'), false);
  assert.equal(isDateString('2026-13-01'), false);
  assert.equal(isPort(443), true);
  assert.equal(isPort('8080'), true);
  assert.equal(isPort(0), false);
  assert.equal(isPort(70000), false);
  assert.equal(isPositiveInt(5), true);
  assert.equal(isPositiveInt('12'), true);
  assert.equal(isPositiveInt(0), false);
  assert.equal(isPositiveInt('1.5'), false);
});

test('color: toRgbaString, invertColor ve colorFromString', () => {
  assert.equal(toRgbaString('#00F0FF', 0.5), 'rgba(0, 240, 255, 0.5)');
  assert.equal(toRgbaString('#ff000080'), 'rgba(255, 0, 0, 0.502)');
  assert.deepEqual(invertColor('#000000'), { r: 255, g: 255, b: 255, a: 1 });
  const first = colorFromString('Rush Flex');
  assert.match(first, /^#[0-9a-f]{6}$/);
  assert.equal(colorFromString('Rush Flex'), first);
  assert.notEqual(colorFromString('Neon Kanban'), first);
});

test('url: joinURL, removeQueryParam ve isAbsoluteURL', () => {
  assert.equal(joinURL('https://site.com/', '/api', 'v1'), 'https://site.com/api/v1');
  assert.equal(joinURL('/kök/', '/alt', 'sayfa'), '/kök/alt/sayfa');
  assert.equal(joinURL('a', 'b'), 'a/b');
  assert.equal(removeQueryParam('https://site.com/ara?q=neon&sayfa=2#sonuc', 'sayfa'), 'https://site.com/ara?q=neon#sonuc');
  assert.equal(removeQueryParam('https://site.com/ara?q=neon&sayfa=2', ['q', 'sayfa']), 'https://site.com/ara');
  assert.equal(removeQueryParam('/yol', 'x'), '/yol');
  assert.equal(isAbsoluteURL('https://site.com'), true);
  assert.equal(isAbsoluteURL('/yol'), false);
  assert.equal(isAbsoluteURL('javascript:alert(1)'), true);
});

test('id: objectId ve prefixedId', () => {
  const oid = objectId();
  assert.match(oid, /^[0-9a-f]{24}$/);
  assert.match(prefixedId('görev no', 8), /^g-rev-no_[A-Za-z0-9_-]{8}$/);
  assert.match(prefixedId('', 4), /^id_[A-Za-z0-9_-]{4}$/);
  assert.throws(() => prefixedId('x', 0), RangeError);
});
