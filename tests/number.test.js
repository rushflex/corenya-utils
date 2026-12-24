import test from 'node:test';
import assert from 'node:assert/strict';
import * as N from '../src/number.js';

test('clamp, lerp, inverseLerp ve mapRange', () => {
  assert.equal(N.clamp(5, 0, 10), 5);
  assert.equal(N.clamp(15, 0, 10), 10);
  assert.equal(N.clamp(-3, 0, 10), 0);
  assert.ok(Number.isNaN(N.clamp(NaN, 0, 10)));

  assert.equal(N.lerp(10, 20, 0.25), 12.5);
  assert.equal(N.lerp(10, 20, 2), 30);
  assert.equal(N.inverseLerp(0, 100, 25), 0.25);
  assert.equal(N.inverseLerp(5, 5, 9), 0);

  assert.equal(N.mapRange(5, 0, 10, 0, 100), 50);
  assert.equal(N.mapRange(15, 0, 10, 0, 100), 100);
  assert.equal(N.mapRange(15, 0, 10, 0, 100, { clamp: false }), 150);
  assert.equal(N.mapRange(0, 10, 20, 100, 0), 100);
  assert.equal(N.mapRange(10, 10, 20, 0, 100, { clamp: false }), 0);
});

test('roundTo yarımı sıfırdan uzağa yuvarlar', () => {
  assert.equal(N.roundTo(1.2345, 2), 1.23);
  assert.equal(N.roundTo(2.675, 2), 2.68);
  assert.equal(N.roundTo(1.005, 2), 1.01);
  assert.equal(N.roundTo(-1.5), -2);
  assert.equal(N.roundTo(1234, -2), 1200);
  assert.equal(N.roundTo(1.5), 2);
  assert.equal(N.roundTo(-2.5), -3);
  assert.ok(Object.is(N.roundTo(-0.4), 0));
  assert.ok(Number.isNaN(N.roundTo('abc')));
});

test('sum, sumBy, mean, median ve mode', () => {
  assert.equal(N.sum([1, 2, 3.5]), 6.5);
  assert.equal(N.sum([]), 0);
  assert.equal(N.sumBy([{ fiyat: 10 }, { fiyat: 5 }], 'fiyat'), 15);
  assert.equal(N.sumBy([{ fiyat: 10 }, { fiyat: 5 }], (item, index) => item.fiyat * index), 5);

  assert.equal(N.mean([2, 4, 6]), 4);
  assert.ok(Number.isNaN(N.mean([])));

  const input = [3, 1, 2];
  assert.equal(N.median(input), 2);
  assert.deepEqual(input, [3, 1, 2]);
  assert.equal(N.median([4, 1, 3, 2]), 2.5);
  assert.ok(Number.isNaN(N.median([])));

  assert.deepEqual(N.mode([1, 2, 2, 3, 3]), [2, 3]);
  assert.deepEqual(N.mode([5]), [5]);
  assert.deepEqual(N.mode([]), []);
  assert.deepEqual(N.mode(['2', '2', 3]), [2]);
});

test('percentChange ve percentOf', () => {
  assert.equal(N.percentChange(200, 250), 25);
  assert.equal(N.percentChange(100, 50), -50);
  assert.equal(N.percentChange(200, 200), 0);
  assert.equal(N.percentChange(0, 5), null);
  assert.equal(N.percentOf(25, 200), 12.5);
  assert.equal(N.percentOf(1, 0), null);
});

test('Türkçe sayı, yüzde ve para biçimlendirme', () => {
  assert.equal(N.formatNumber(1234567.891, { maximumFractionDigits: 2 }), '1.234.567,89');
  assert.equal(N.formatNumber(1234567.891, { locale: 'en-US', maximumFractionDigits: 2 }), '1,234,567.89');

  const compact = (value) => N.formatCompact(value).replace(/\u00a0/g, ' ');
  assert.equal(compact(1500), '1,5 B');
  assert.equal(compact(2500000), '2,5 Mn');
  assert.equal(compact(999), '999');

  assert.equal(N.formatPercent(0.256), '%26');
  assert.equal(N.formatPercent(0.256, { decimals: 1 }), '%25,6');
  assert.equal(N.formatPercent(1), '%100');

  const currency = N.formatCurrency(1234.5).replace(/\u00a0/g, ' ');
  assert.ok(currency.includes('1.234,50'));
  assert.ok(currency.includes('₺'));
  assert.equal(N.formatCurrency(10, 'USD', { locale: 'en-US' }), '$10.00');
  const euro = N.formatCurrency(10, 'EUR', { locale: 'de-DE' }).replace(/\u00a0/g, ' ');
  assert.ok(euro.includes('10,00') && euro.includes('€'));
});

test('formatBytes boyutları okunur biçime çevirir', () => {
  assert.equal(N.formatBytes(0), '0 B');
  assert.equal(N.formatBytes(512), '512 B');
  assert.equal(N.formatBytes(1024), '1 KB');
  assert.equal(N.formatBytes(1536), '1,5 KB');
  assert.equal(N.formatBytes(1048576), '1 MB');
  assert.equal(N.formatBytes(123456789), '117,7 MB');
  assert.equal(N.formatBytes(-2048), '-2 KB');
  assert.equal(N.formatBytes(1500, { base: 1000 }), '1,5 KB');
  assert.equal(N.formatBytes(1536, { decimals: 0 }), '2 KB');
  assert.equal(N.formatBytes(1500, { locale: 'en-US' }), '1.5 KB');
  assert.equal(N.formatBytes(NaN), '');
});

test('range farklı adım ve yönlerde çalışır', () => {
  assert.deepEqual(N.range(5), [0, 1, 2, 3, 4]);
  assert.deepEqual(N.range(1, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(N.range(0, 10, 2), [0, 2, 4, 6, 8, 10]);
  assert.deepEqual(N.range(5, 0, -2), [5, 3, 1]);
  assert.deepEqual(N.range(0, 1, 0.25), [0, 0.25, 0.5, 0.75, 1]);
  assert.deepEqual(N.range(5, 1), []);
  assert.deepEqual(N.range(0, -3), []);
  assert.throws(() => N.range(0, 5, 0), RangeError);
  assert.throws(() => N.range(0, Infinity), TypeError);
});

test('isEven ve isOdd yalnızca tam sayılarda doğrudur', () => {
  assert.equal(N.isEven(4), true);
  assert.equal(N.isEven(0), true);
  assert.equal(N.isEven(-2), true);
  assert.equal(N.isEven(4.5), false);
  assert.equal(N.isOdd(-3), true);
  assert.equal(N.isOdd(4), false);
  assert.equal(N.isOdd(3.1), false);
});

test('randomInt ve randomFloat uçlar dahil/özel rng ile deterministik', () => {
  assert.equal(N.randomInt(1, 6, () => 0), 1);
  assert.equal(N.randomInt(1, 6, () => 0.999999), 6);
  assert.equal(N.randomInt(5, 5, () => 0.4), 5);
  const value = N.randomInt(10, 2, () => 0.5);
  assert.ok(value >= 2 && value <= 10 && Number.isInteger(value));
  for (let i = 0; i < 200; i += 1) {
    const roll = N.randomInt(1, 6);
    assert.ok(roll >= 1 && roll <= 6 && Number.isInteger(roll));
  }
  assert.throws(() => N.randomInt(1.2, 1.8), RangeError);

  assert.equal(N.randomFloat(10, 20, () => 0), 10);
  assert.equal(N.randomFloat(10, 20, () => 0.5), 15);
  const fraction = N.randomFloat();
  assert.ok(fraction >= 0 && fraction < 1);
  assert.throws(() => N.randomFloat(NaN, 1), TypeError);
});

test('toRoman ve fromRoman tüm aralıkta gidiş-dönüş sağlar', () => {
  assert.equal(N.toRoman(2026), 'MMXXVI');
  assert.equal(N.toRoman(1994), 'MCMXCIV');
  assert.equal(N.toRoman(4), 'IV');
  assert.equal(N.toRoman(3999), 'MMMCMXCIX');
  assert.equal(N.fromRoman('MMXXVI'), 2026);
  assert.equal(N.fromRoman(' mcmxciv '), 1994);
  for (let n = 1; n <= 3999; n += 1) assert.equal(N.fromRoman(N.toRoman(n)), n);

  for (const bad of [0, 4000, 1.5, -5, 'abc']) assert.throws(() => N.toRoman(bad), RangeError);
  for (const bad of ['IIII', 'VX', '', 5, null]) assert.throws(() => N.fromRoman(bad), TypeError);
});
