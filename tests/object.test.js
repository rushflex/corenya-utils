import test from 'node:test';
import assert from 'node:assert/strict';
import * as O from '../src/object.js';

test('get iç içe yolları güvenle okur', () => {
  const data = { a: { b: [{ c: 5 }] }, 'nokta.li': { x: 1 }, t: null, u: undefined };
  assert.equal(O.get(data, 'a.b[0].c'), 5);
  assert.equal(O.get(data, ['a', 'b', 0, 'c']), 5);
  assert.equal(O.get(data, '["nokta.li"].x'), 1);
  assert.equal(O.get(data, "['nokta.li'].x"), 1);
  assert.equal(O.get(data, 'a.x', 'yok'), 'yok');
  assert.equal(O.get(data, 'a.b[1].c', 'yok'), 'yok');
  assert.equal(O.get(data, 't.x', 'yok'), 'yok');
  assert.equal(O.get(data, 'u', 'yok'), 'yok');
  assert.equal(O.get(data, 'toString'), undefined);
  assert.equal(O.get(data, 'a.constructor', 'yok'), 'yok');
  assert.equal(O.get(null, 'a', 'x'), 'x');
  assert.equal(O.get([10, 20], 1), 20);
  assert.equal(O.get([10, 20], 'length'), 2);
  assert.equal(O.get(data, '', 'yok'), data);
  assert.equal(O.get({ a: { b: undefined } }, 'a.b', 'varsayılan'), 'varsayılan');
});

test('has yalnızca kendi özelliklerine bakar', () => {
  assert.equal(O.has({ a: { b: undefined } }, 'a.b'), true);
  assert.equal(O.has({ a: { b: 0 } }, ['a', 'b']), true);
  assert.equal(O.has({ a: 1 }, 'a.b'), false);
  assert.equal(O.has({}, 'toString'), false);
  assert.equal(O.has(null, 'a'), false);
  assert.equal(O.has([1, 2], '[1]'), true);
  assert.equal(O.has([1, 2], 5), false);
});

test('set değiştirmeden yeni kopya üretir', () => {
  const base = { a: { b: 1 }, c: { d: 2 } };
  const next = O.set(base, 'a.b', 9);
  assert.deepEqual(next, { a: { b: 9 }, c: { d: 2 } });
  assert.deepEqual(base, { a: { b: 1 }, c: { d: 2 } });
  assert.notEqual(next, base);
  assert.notEqual(next.a, base.a);
  assert.equal(next.c, base.c);

  assert.deepEqual(O.set(null, 'a.b', 1), { a: { b: 1 } });
  assert.deepEqual(O.set({ a: 5 }, 'a.b', 1), { a: { b: 1 } });
  assert.deepEqual(O.set({}, 'a[0].b', true), { a: [{ b: true }] });
  assert.deepEqual(O.set({ a: [1, 2] }, 'a[2]', 3), { a: [1, 2, 3] });
  assert.deepEqual(O.set({ a: 1 }, 'a', 2), { a: 2 });
  assert.deepEqual(O.set(undefined, ['x', 0, 'y'], 'z'), { x: [{ y: 'z' }] });

  const sparse = O.set({}, 'liste[1]', 'x');
  assert.equal(Array.isArray(sparse.liste), true);
  assert.equal(sparse.liste.length, 2);
  assert.equal(sparse.liste[1], 'x');
  assert.equal(0 in sparse.liste, false);

  const arr = { a: [1] };
  assert.deepEqual(O.set(arr, 'a[5]', 2).a.length, 6);
  assert.deepEqual(arr, { a: [1] });

  assert.throws(() => O.set({}, '__proto__.polluted', true), TypeError);
  assert.throws(() => O.set({}, 'a.constructor.prototype.x', true), TypeError);
  assert.throws(() => O.set({}, ['prototype', 'x'], true), TypeError);
  assert.throws(() => O.set({}, '', 1), TypeError);
  assert.throws(() => O.set({ a: [1] }, 'a.length', 5), TypeError);
  assert.equal({}.polluted, undefined);
});

test('pick, omit, invert, mapValues ve mapKeys', () => {
  assert.deepEqual(O.pick({ a: 1, b: 2, c: 3 }, ['a', 'c', 'yok']), { a: 1, c: 3 });
  assert.deepEqual(O.pick(null, ['a']), {});
  assert.deepEqual(O.pick({ a: 1 }, []), {});

  assert.deepEqual(O.omit({ a: 1, b: 2, c: 3 }, ['b', 'yok']), { a: 1, c: 3 });
  assert.deepEqual(O.omit(null, ['a']), {});

  assert.deepEqual(O.invert({ a: 'x', b: 'y' }), { x: 'a', y: 'b' });
  assert.deepEqual(O.invert({ a: 1 }), { 1: 'a' });
  assert.deepEqual(O.invert(null), {});

  assert.deepEqual(O.mapValues({ a: 1, b: 2 }, (value, key) => key + value), { a: 'a1', b: 'b2' });
  assert.deepEqual(O.mapKeys({ a: 1, b: 2 }, (value, key) => key.toUpperCase()), { A: 1, B: 2 });
  assert.deepEqual(O.mapKeys({ a: 1, b: 2 }, (value) => value * 10), { 10: 1, 20: 2 });
  assert.throws(() => O.mapValues({}, 'x'), TypeError);
  assert.throws(() => O.mapKeys({}, null), TypeError);
});

test('mergeDeep derin birleştirir ve girdileri değiştirmez', () => {
  const first = { a: { x: 1, y: 2 }, dizi: [1, { q: 1 }], tarih: new Date(2026, 0, 1) };
  const second = { a: { y: 3, z: 4 }, dizi: [2], tarih: new Date(2026, 0, 1) };
  const merged = O.mergeDeep(first, { a: { y: 3, z: 4 } }, { a: { t: 5 } }, { dizi: [2], yeni: true });
  assert.deepEqual(merged, { a: { x: 1, y: 3, z: 4, t: 5 }, dizi: [2], tarih: new Date(2026, 0, 1), yeni: true });
  assert.deepEqual(first, { a: { x: 1, y: 2 }, dizi: [1, { q: 1 }], tarih: new Date(2026, 0, 1) });
  assert.equal(second.a.y, 3);

  assert.deepEqual(O.mergeDeep({ a: 1 }, { a: undefined }, { b: null }), { a: 1, b: null });
  assert.deepEqual(O.mergeDeep({ a: [1, 2] }, { a: [3] }), { a: [3] });
  assert.deepEqual(O.mergeDeep({ a: { b: 1 } }, { a: null }), { a: null });
  assert.deepEqual(O.mergeDeep(null, undefined, { a: 1 }, {}), { a: 1 });

  const dated = O.mergeDeep({ t: new Date(2026, 0, 1) }, { u: new Set([1, 2]) });
  assert.ok(dated.t instanceof Date);
  assert.ok(dated.u instanceof Set);

  const arrSource = [1, { a: 1 }];
  const cloned = O.mergeDeep({ list: arrSource });
  cloned.list[1].a = 99;
  assert.equal(arrSource[1].a, 1);

  const polluted = O.mergeDeep({}, JSON.parse('{"__proto__":{"polluted":true},"a":1}'), { constructor: { prototype: { x: 1 } } });
  assert.equal({}.polluted, undefined);
  assert.equal(Object.prototype.hasOwnProperty.call(polluted, '__proto__'), false);
  assert.equal(Object.getPrototypeOf(polluted), Object.prototype);

  assert.throws(() => O.mergeDeep({ a: 1 }, [1, 2]), TypeError);
  assert.throws(() => O.mergeDeep({ a: 1 }, 'metin'), TypeError);
});

test('cloneDeep farklı türleri derin kopyalar', () => {
  class Nokta {
    constructor(x) {
      this.x = x;
    }
  }
  const date = new Date(2026, 11, 25);
  const regex = /neon/gi;
  regex.lastIndex = 2;
  const map = new Map([[{ k: 1 }, { v: [1, 2] }]]);
  const set = new Set([{ a: 1 }]);
  const typed = new Uint16Array([1, 2, 300]);
  const buffer = new Uint8Array([9, 8]).buffer;
  const node = new Nokta(3);
  const fn = () => 1;
  const sparse = [1, , 3];
  const source = { date, regex, map, set, typed, buffer, node, fn, sparse, nested: { list: [{ a: 1 }] } };
  source.self = source;

  const copy = O.cloneDeep(source);
  assert.notEqual(copy, source);
  assert.notEqual(copy.date, date);
  assert.equal(copy.date.getTime(), date.getTime());
  assert.notEqual(copy.regex, regex);
  assert.equal(copy.regex.source, 'neon');
  assert.equal(copy.regex.flags, 'gi');
  assert.equal(copy.regex.lastIndex, 2);
  assert.notEqual(copy.map, map);
  assert.notEqual(copy.set, set);
  assert.notEqual(copy.typed, typed);
  assert.deepEqual(Array.from(copy.typed), [1, 2, 300]);
  assert.notEqual(copy.buffer, buffer);
  assert.deepEqual(Array.from(new Uint8Array(copy.buffer)), [9, 8]);
  assert.equal(copy.node, node);
  assert.equal(copy.fn, fn);
  assert.equal(1 in copy.sparse, false);
  assert.equal(copy.self, copy);
  assert.equal(copy.map.keys().next().value.k, 1);
  assert.deepEqual(copy.set.values().next().value, { a: 1 });

  copy.nested.list[0].a = 42;
  assert.equal(source.nested.list[0].a, 1);
  assert.equal(copy.set.values().next().value.a, 1);

  assert.equal(O.cloneDeep(null), null);
  assert.equal(O.cloneDeep(5), 5);
  assert.equal(O.cloneDeep('a'), 'a');

  const dataView = new DataView(new Uint8Array([1, 2, 3, 4, 5]).buffer, 1, 3);
  const viewCopy = O.cloneDeep(dataView);
  assert.notEqual(viewCopy, dataView);
  assert.equal(viewCopy.byteLength, 3);
  assert.equal(viewCopy.getUint8(0), 2);
  assert.equal(viewCopy.getUint8(2), 4);
});

test('isEqual derin karşılaştırma yapar', () => {
  assert.equal(O.isEqual(1, 1), true);
  assert.equal(O.isEqual(NaN, NaN), true);
  assert.equal(O.isEqual(0, -0), true);
  assert.equal(O.isEqual(1, '1'), false);
  assert.equal(O.isEqual({ a: 1, b: [1, 2, { c: 3 }] }, { b: [1, 2, { c: 3 }], a: 1 }), true);
  assert.equal(O.isEqual({ a: 1 }, { a: 2 }), false);
  assert.equal(O.isEqual({ a: 1 }, { a: 1, b: undefined }), false);
  assert.equal(O.isEqual({ a: undefined }, { a: undefined }), true);
  assert.equal(O.isEqual([1, , 3], [1, undefined, 3]), false);
  assert.equal(O.isEqual(new Date(0), new Date(0)), true);
  assert.equal(O.isEqual(new Date(0), new Date(1)), false);
  assert.equal(O.isEqual(/a/gi, /a/gi), true);
  assert.equal(O.isEqual(/a/g, /a/i), false);
  assert.equal(O.isEqual(new Map([[1, { x: 1 }]]), new Map([[1, { x: 1 }]])), true);
  assert.equal(O.isEqual(new Map([[1, 1]]), new Map([[2, 1]])), false);
  assert.equal(O.isEqual(new Set([1, 2]), new Set([2, 1])), true);
  assert.equal(O.isEqual(new Set([1, 2]), new Set([1, 3])), false);
  assert.equal(O.isEqual(new Uint8Array([1, 2]), new Uint8Array([1, 2])), true);
  assert.equal(O.isEqual(new Uint8Array([1, 2]), new Uint8Array([1, 3])), false);
  assert.equal(O.isEqual(new Uint8Array([1, 2]), new Int8Array([1, 2])), false);
  assert.equal(O.isEqual(new Uint8Array([1, 2, 3]).buffer, new Uint8Array([1, 2, 3]).buffer), true);
  assert.equal(O.isEqual(new Uint8Array([1, 2, 3]).buffer, new Uint8Array([1, 2, 4]).buffer), false);

  const a = { name: 'a' };
  const b = { name: 'a' };
  a.self = a;
  b.self = b;
  assert.equal(O.isEqual(a, b), true);
  b.name = 'c';
  assert.equal(O.isEqual(a, b), false);

  const left = new Map();
  const right = new Map();
  left.set('self', left);
  right.set('self', right);
  assert.equal(O.isEqual(left, right), true);

  class Nokta {
    constructor(x) {
      this.x = x;
    }
  }
  const point = new Nokta(1);
  assert.equal(O.isEqual(point, new Nokta(1)), false);
  assert.equal(O.isEqual(point, point), true);
});

test('deepFreeze, isEmpty ve isPlainObject', () => {
  const nested = { a: { b: [1, { c: 2 }] } };
  const frozen = O.deepFreeze(nested);
  assert.equal(frozen, nested);
  assert.equal(Object.isFrozen(nested), true);
  assert.equal(Object.isFrozen(nested.a), true);
  assert.equal(Object.isFrozen(nested.a.b), true);
  assert.equal(Object.isFrozen(nested.a.b[1]), true);
  const cyclic = { name: 'döngü' };
  cyclic.self = cyclic;
  assert.equal(O.deepFreeze(cyclic), cyclic);
  assert.equal(Object.isFrozen(cyclic), true);
  const date = new Date();
  assert.equal(O.deepFreeze(date), date);
  assert.equal(Object.isFrozen(date), false);
  assert.equal(O.deepFreeze(5), 5);

  for (const empty of [null, undefined, '', [], {}, new Map(), new Set(), 0, false, 42, new Uint8Array(0), new ArrayBuffer(0)]) {
    assert.equal(O.isEmpty(empty), true, 'boş olmalı: ' + String(empty));
  }
  for (const full of ['a', [1], { a: 1 }, new Map([[1, 2]]), new Set([1]), new Uint8Array(1), new Date(), new ArrayBuffer(1)]) {
    assert.equal(O.isEmpty(full), false, 'boş olmamalı: ' + String(full));
  }

  class Nokta {}
  assert.equal(O.isPlainObject({}), true);
  assert.equal(O.isPlainObject(Object.create(null)), true);
  assert.equal(O.isPlainObject(new Date()), false);
  assert.equal(O.isPlainObject([]), false);
  assert.equal(O.isPlainObject(null), false);
  assert.equal(O.isPlainObject('a'), false);
  assert.equal(O.isPlainObject(new Nokta()), false);
});
