import test from 'node:test';
import assert from 'node:assert/strict';
import * as I from '../src/id.js';

test('uuid RFC 4122 sürüm 4 biçimindedir', () => {
  const pattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  const seen = new Set();
  for (let i = 0; i < 300; i += 1) {
    const value = I.uuid();
    assert.match(value, pattern);
    seen.add(value);
  }
  assert.equal(seen.size, 300);
});

test('nanoid istenen uzunlukta ve URL güvenli alfabeyle üretir', () => {
  assert.match(I.nanoid(), /^[A-Za-z0-9_-]{21}$/);
  assert.match(I.nanoid(8), /^[A-Za-z0-9_-]{8}$/);
  assert.match(I.nanoid(1), /^[A-Za-z0-9_-]$/);
  assert.match(I.nanoid('5'), /^[A-Za-z0-9_-]{5}$/);
  const seen = new Set();
  for (let i = 0; i < 500; i += 1) seen.add(I.nanoid(12));
  assert.equal(seen.size, 500);
  for (const bad of [0, -1, 1.5, 1025, 'abc', NaN, Infinity]) {
    assert.throws(() => I.nanoid(bad), RangeError, 'geçersiz boyut: ' + String(bad));
  }
});

test('shortId küçük harf, rakam ve isteğe bağlı önek kullanır', () => {
  assert.match(I.shortId(), /^[a-z0-9]{10}$/);
  assert.match(I.shortId('gorev'), /^gorev_[a-z0-9]{10}$/);
  assert.match(I.shortId('gorev', 6), /^gorev_[a-z0-9]{6}$/);
  assert.match(I.shortId('', 7), /^[a-z0-9]{7}$/);
  assert.match(I.shortId(null, 4), /^[a-z0-9]{4}$/);
  assert.match(I.shortId(42, 4), /^42_[a-z0-9]{4}$/);
  const seen = new Set();
  for (let i = 0; i < 500; i += 1) seen.add(I.shortId('', 8));
  assert.equal(seen.size, 500);
  for (const bad of [0, -1, 65, 2.5, 'abc', NaN]) {
    assert.throws(() => I.shortId('x', bad), RangeError, 'geçersiz uzunluk: ' + String(bad));
  }
});
