import test from 'node:test';
import assert from 'node:assert/strict';
import * as A from '../src/array.js';

test('groupBy fonksiyon ve özellik adıyla gruplar', () => {
  assert.deepEqual(A.groupBy([1, 2, 3, 4], (n) => (n % 2 ? 'tek' : 'cift')), { tek: [1, 3], cift: [2, 4] });
  const items = [{ tur: 'a', v: 1 }, { tur: 'b', v: 2 }, { tur: 'a', v: 3 }];
  assert.deepEqual(A.groupBy(items, 'tur'), { a: [items[0], items[2]], b: [items[1]] });
  assert.deepEqual(A.groupBy([], 'x'), {});

  const special = A.groupBy([{ k: '__proto__', v: 1 }], 'k');
  assert.equal(Object.prototype.hasOwnProperty.call(special, '__proto__'), true);
  assert.deepEqual(Object.getOwnPropertyDescriptor(special, '__proto__').value, [{ k: '__proto__', v: 1 }]);
  assert.equal(Object.getPrototypeOf(special), Object.prototype);
  assert.equal({}.v, undefined);
  assert.throws(() => A.groupBy([1], null), TypeError);
  assert.deepEqual(A.groupBy([[1, 'a'], [2, 'b']], 0), { 1: [[1, 'a']], 2: [[2, 'b']] });
});

test('countBy her anahtarın adedini sayar', () => {
  assert.deepEqual(A.countBy(['a', 'b', 'a']), { a: 2, b: 1 });
  assert.deepEqual(A.countBy([1, 2, 3, 4], (n) => (n % 2 ? 'tek' : 'cift')), { tek: 2, cift: 2 });
  assert.deepEqual(A.countBy([]), {});
});

test('chunk diziyi sabit boyutlu parçalara böler', () => {
  assert.deepEqual(A.chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
  assert.deepEqual(A.chunk([1, 2, 3, 4], 2), [[1, 2], [3, 4]]);
  assert.deepEqual(A.chunk([], 3), []);
  assert.deepEqual(A.chunk([1, 2, 3], 2.9), [[1, 2], [3]]);
  assert.throws(() => A.chunk([1], 0), RangeError);
  assert.throws(() => A.chunk([1], -1), RangeError);
});

test('unique, uniqueBy ve compact', () => {
  assert.deepEqual(A.unique([1, 2, 2, 3, 1]), [1, 2, 3]);
  assert.equal(A.unique([NaN, NaN]).length, 1);
  const a = { id: 1 };
  const b = { id: 1 };
  assert.deepEqual(A.unique([a, b, a]), [a, b]);
  assert.deepEqual(A.uniqueBy([{ id: 1, v: 'a' }, { id: 1, v: 'b' }, { id: 2, v: 'c' }], 'id').map((x) => x.v), ['a', 'c']);
  assert.deepEqual(A.compact([0, 1, false, 2, '', 3, null, undefined, NaN]), [1, 2, 3]);
});

test('flatten farklı derinliklerde düzleştirir', () => {
  const nested = [1, [2, [3, [4]]]];
  assert.deepEqual(A.flatten(nested), [1, 2, [3, [4]]]);
  assert.deepEqual(A.flatten(nested, 2), [1, 2, 3, [4]]);
  assert.deepEqual(A.flatten(nested, Infinity), [1, 2, 3, 4]);
  assert.deepEqual(A.flatten(nested, 0), nested);
  assert.throws(() => A.flatten(nested, -1), RangeError);
});

test('shuffle, sample ve sampleMany deterministik rng ile test edilir', () => {
  const input = [1, 2, 3, 4];
  assert.deepEqual(A.shuffle(input, () => 0), [2, 3, 4, 1]);
  assert.deepEqual(input, [1, 2, 3, 4]);
  assert.deepEqual(A.shuffle([1, 2, 3, 4, 5, 6]).slice().sort(), [1, 2, 3, 4, 5, 6]);

  assert.equal(A.sample([7]), 7);
  assert.equal(A.sample([], () => 0), undefined);
  assert.equal(A.sample([1, 2, 3, 4], () => 0), 1);
  assert.equal(A.sample([1, 2, 3, 4], () => 0.999999), 4);

  assert.deepEqual(A.sampleMany([1, 2, 3, 4], 2, () => 0), [2, 3]);
  assert.equal(A.sampleMany([1, 2, 3], 10).length, 3);
  assert.equal(A.unique(A.sampleMany([1, 2, 3], 2)).length, 2);
  assert.deepEqual(A.sampleMany([1, 2, 3], 0), []);
  assert.deepEqual(input, [1, 2, 3, 4]);
  assert.throws(() => A.sampleMany([1], -1), RangeError);
});

test('sortBy Türkçe alfabe, sayı, tarih ve kararlılık', () => {
  const names = ['Zeynep', 'Çetin', 'Cem', 'İpek', 'Işık', 'Ömer', 'Şule', 'Oğuz'];
  assert.deepEqual(A.sortBy(names), ['Cem', 'Çetin', 'Işık', 'İpek', 'Oğuz', 'Ömer', 'Şule', 'Zeynep']);
  assert.deepEqual(names[0], 'Zeynep');

  assert.deepEqual(A.sortBy(['urun 10', 'urun 2', 'urun 1']), ['urun 1', 'urun 2', 'urun 10']);
  assert.deepEqual(A.sortBy([10, 2, 33, 4], undefined, { order: 'desc' }), [33, 10, 4, 2]);
  assert.deepEqual(A.sortBy(['ankara', 'Bursa', 'çorum']), ['ankara', 'Bursa', 'çorum']);

  const rows = [{ n: 2 }, { n: null }, { n: 1 }, { n: null }, { n: 3 }];
  assert.deepEqual(A.sortBy(rows, 'n').map((r) => r.n), [1, 2, 3, null, null]);
  assert.deepEqual(A.sortBy(rows, 'n', { order: 'desc' }).map((r) => r.n), [3, 2, 1, null, null]);

  const stable = [{ k: 'b', i: 1 }, { k: 'a', i: 2 }, { k: 'b', i: 3 }, { k: 'a', i: 4 }];
  assert.deepEqual(A.sortBy(stable, (row) => row.k).map((row) => row.i), [2, 4, 1, 3]);
  assert.deepEqual(A.sortBy(stable, 'k', { order: 'desc' }).map((row) => row.i), [1, 3, 2, 4]);

  const dated = [{ d: new Date(2026, 11, 25) }, { d: new Date(2025, 0, 1) }, { d: new Date(2026, 0, 1) }];
  assert.deepEqual(A.sortBy(dated, 'd').map((row) => row.d.getFullYear() + '-' + (row.d.getMonth() + 1)), ['2025-1', '2026-1', '2026-12']);
  assert.deepEqual(rows[0], { n: 2 });
});

test('partition, intersection, difference, union ve zip', () => {
  assert.deepEqual(A.partition([1, 2, 3, 4], (n) => n % 2 === 0), [[2, 4], [1, 3]]);
  assert.throws(() => A.partition([1], 'x'), TypeError);
  assert.deepEqual(A.intersection([1, 2, 2, 3, 4], [2, 4, 5]), [2, 4]);
  assert.deepEqual(A.difference([1, 2, 3, 2], [2]), [1, 3]);
  assert.deepEqual(A.union([1, 2], [2, 3], [3, 1, 4]), [1, 2, 3, 4]);
  assert.deepEqual(A.zip([1, 2, 3], ['a', 'b']), [[1, 'a'], [2, 'b'], [3, undefined]]);
  assert.deepEqual(A.zip(), []);
});

test('move öğeyi değiştirmeden taşır', () => {
  const list = ['a', 'b', 'c', 'd'];
  assert.deepEqual(A.move(list, 0, 2), ['b', 'c', 'a', 'd']);
  assert.deepEqual(A.move(list, 3, 0), ['d', 'a', 'b', 'c']);
  assert.deepEqual(A.move(list, -1, 0), ['d', 'a', 'b', 'c']);
  assert.deepEqual(A.move(list, 0, 99), ['b', 'c', 'd', 'a']);
  assert.deepEqual(A.move(list, 1, 1), list);
  assert.deepEqual(A.move(list, 9, 0), list);
  assert.deepEqual(A.move(list, 0, -5), ['a', 'b', 'c', 'd']);
  assert.deepEqual(list, ['a', 'b', 'c', 'd']);
  assert.throws(() => A.move(list, 1.5, 0), TypeError);
});
