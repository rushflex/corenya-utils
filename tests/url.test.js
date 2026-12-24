import test from 'node:test';
import assert from 'node:assert/strict';
import * as Q from '../src/url.js';

test('buildQuery parametreleri kodlayarak yazar', () => {
  assert.equal(Q.buildQuery({ q: 'neon hava', sayfa: 2 }), 'q=neon+hava&sayfa=2');
  assert.equal(Q.buildQuery({ t: ['a', 'b'], x: null, y: undefined, z: 0, f: false }), 't=a&t=b&z=0&f=false');
  assert.equal(Q.buildQuery({ a: 1 }, { prefix: '?' }), '?a=1');
  assert.equal(Q.buildQuery({ a: null }, { prefix: '?' }), '');
  assert.equal(Q.buildQuery({ q: 'a&b=c?/ğ' }), 'q=a%26b%3Dc%3F%2F%C4%9F');
  assert.equal(Q.buildQuery({ 'boşluk lu': 'değer' }), 'bo%C5%9Fluk+lu=de%C4%9Fer');
  assert.equal(Q.buildQuery('?a=1&b=2', { prefix: '?' }), '?a=1&b=2');
  assert.equal(Q.buildQuery('a=1'), 'a=1');
  assert.equal(Q.buildQuery(new URLSearchParams({ a: '1', b: 'x y' })), 'a=1&b=x+y');
  assert.equal(Q.buildQuery(null), '');
  assert.equal(Q.buildQuery(undefined), '');
  assert.equal(Q.buildQuery(42), '');
  assert.equal(Q.buildQuery({}), '');
});

test('parseQuery sorgu dizesini nesneye çevirir', () => {
  assert.deepEqual(Q.parseQuery('?a=1&a=2&q=neon+hava'), { a: ['1', '2'], q: 'neon hava' });
  assert.deepEqual(Q.parseQuery('a=1'), { a: '1' });
  assert.deepEqual(Q.parseQuery('?a=1&a=2&a=3'), { a: ['1', '2', '3'] });
  assert.deepEqual(Q.parseQuery('?q=%C3%A7ok+%C4%B1%C5%9F%C4%B1k&bos='), { q: 'çok ışık', bos: '' });
  assert.deepEqual(Q.parseQuery(''), {});
  assert.deepEqual(Q.parseQuery('?'), {});
  assert.deepEqual(Q.parseQuery(null), {});

  const special = Q.parseQuery('__proto__=x&constructor=evil&a=1');
  assert.equal(Object.prototype.hasOwnProperty.call(special, '__proto__'), true);
  assert.equal(special['__proto__'], 'x');
  assert.equal(special.constructor, 'evil');
  assert.equal(Object.getPrototypeOf(special), Object.prototype);
  assert.equal({}.x, undefined);
});

test('appendQuery mevcut sorgu ve hash\'i korur', () => {
  assert.equal(Q.appendQuery('https://site.com/ara', { q: 'neon' }), 'https://site.com/ara?q=neon');
  assert.equal(Q.appendQuery('https://site.com/ara?q=neon#sonuc', { sayfa: 2 }), 'https://site.com/ara?q=neon&sayfa=2#sonuc');
  assert.equal(Q.appendQuery('https://site.com/?a=1', { b: 2 }), 'https://site.com/?a=1&b=2');
  assert.equal(Q.appendQuery('https://site.com/?', { b: 2 }), 'https://site.com/?b=2');
  assert.equal(Q.appendQuery('https://site.com/#bolum', { q: 'a b' }), 'https://site.com/?q=a+b#bolum');
  assert.equal(Q.appendQuery('https://site.com/?a=1', { b: null }), 'https://site.com/?a=1');
  assert.equal(Q.appendQuery('https://site.com/yol', null), 'https://site.com/yol');
  assert.equal(Q.appendQuery('https://site.com/ara?q=a?b', { x: 1 }), 'https://site.com/ara?q=a?b&x=1');
});
