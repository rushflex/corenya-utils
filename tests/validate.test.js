import test from 'node:test';
import assert from 'node:assert/strict';
import * as V from '../src/validate.js';

function makeTCKN(first9) {
  const digits = first9.split('').map(Number);
  const odd = digits[0] + digits[2] + digits[4] + digits[6] + digits[8];
  const even = digits[1] + digits[3] + digits[5] + digits[7];
  const tenth = ((odd * 7 - even) % 10 + 10) % 10;
  const eleventh = (digits.reduce((total, digit) => total + digit, 0) + tenth) % 10;
  return first9 + tenth + eleventh;
}

test('isEmail pratik kuralları uygular', () => {
  for (const good of ['rush@corenya.com', 'a.b+etiket@alt.alan.com', '  rush@corenya.com  ', 'çetin@örnek.com', 'x@a.bc']) {
    assert.equal(V.isEmail(good), true, 'geçerli: ' + good);
  }
  const longLocal = 'a'.repeat(65) + '@corenya.com';
  const longLabel = 'a@' + 'b'.repeat(64) + '.com';
  for (const bad of ['rush@corenya', 'rush@@corenya.com', 'rush@corenya..com', '@corenya.com', 'rush@', 'rush@-corenya.com', 'rush@corenya-.com', 'rush@corenya.c', 'rush@corenya.123', 'rush@corenya.com.', 'a b@c.com', 'a..b@c.com', '.a@c.com', 'a.@c.com', longLocal, longLabel, 'rush@corenya.c0m-', '', null, 42]) {
    assert.equal(V.isEmail(bad), false, 'geçersiz: ' + String(bad));
  }
});

test('isURL protokol ve alan adı kuralları', () => {
  for (const good of ['https://corenyavanilla.com', 'http://localhost:3000/yol?x=1#a', 'https://rushflex.github.io/neon-kanban/', 'http://127.0.0.1:8080', 'https://[::1]:8080/', 'https://örnek.com/yol']) {
    assert.equal(V.isURL(good), true, 'geçerli: ' + good);
  }
  for (const bad of ['corenyavanilla.com', 'ftp://ornek.com', 'https://', 'https://.com', 'https://a..b.com', 'https://exa mple.com', 'javascript:alert(1)', 'mailto:rush@corenya.com', 'https://example', 'https://example.com:99999', '', null, 42]) {
    assert.equal(V.isURL(bad), false, 'geçersiz: ' + String(bad));
  }
  assert.equal(V.isURL('ftp://ornek.com', { protocols: ['ftp:'] }), true);
  assert.equal(V.isURL('mailto:rush@corenya.com', { protocols: ['mailto:'] }), true);
  assert.equal(V.isURL('https://ornek.com', { protocols: ['ftp:'] }), false);
});

test('isUUID sürüm 1–8 ve sıfır UUID kabul eder', () => {
  for (const good of ['550e8400-e29b-41d4-a716-446655440000', '550E8400-E29B-41D4-A716-446655440000', '550e8400-e29b-71d4-a716-446655440000', '00000000-0000-0000-0000-000000000000', ' 550e8400-e29b-41d4-a716-446655440000 ']) {
    assert.equal(V.isUUID(good), true, good);
  }
  for (const bad of ['550e8400-e29b-91d4-a716-446655440000', '550e8400-e29b-41d4-1716-446655440000', '12345678-1234-1234-1234-123456789012', '550e8400e29b41d4a716446655440000', 'x', '', null, 42]) {
    assert.equal(V.isUUID(bad), false, String(bad));
  }
});

test('isHexColor HEX biçimlerini doğrular', () => {
  for (const good of ['#fff', 'fff', '#abcd', '#00F0FF', '#00f0ff80', '  #123456 ']) assert.equal(V.isHexColor(good), true, good);
  for (const bad of ['#12', '#12345', '#ggg', '#1234567', 'red', '', null, 123]) assert.equal(V.isHexColor(bad), false, String(bad));
});

test('isStrongPassword seçeneklerle çalışır', () => {
  assert.equal(V.isStrongPassword('NeonKanban1'), true);
  assert.equal(V.isStrongPassword('IşıkGüzel1'), true);
  assert.equal(V.isStrongPassword('ÇokGizliŞifre9'), true);
  assert.equal(V.isStrongPassword('neonkanban1'), false);
  assert.equal(V.isStrongPassword('NEONKANBAN1'), false);
  assert.equal(V.isStrongPassword('NeonKanban'), false);
  assert.equal(V.isStrongPassword('Neon1'), false);
  assert.equal(V.isStrongPassword('Neon1', { minLength: 5 }), true);
  assert.equal(V.isStrongPassword('NeonKanban1!', { requireSymbol: true }), true);
  assert.equal(V.isStrongPassword('NeonKanban1', { requireSymbol: true }), false);
  assert.equal(V.isStrongPassword('NeonKanban1😀', { requireSymbol: true }), true);
  assert.equal(V.isStrongPassword('NeonKanban1', { requireUpper: false, requireLower: false, requireNumber: false }), true);
  assert.equal(V.isStrongPassword('neonkanban1', { requireUpper: false }), true);
  assert.equal(V.isStrongPassword('ışıkgüzel1'), false);
  assert.equal(V.isStrongPassword('12345678', { requireUpper: false, requireLower: false }), true);
  assert.equal(V.isStrongPassword(null), false);
  assert.equal(V.isStrongPassword(12345678), false);
});

test('isTCKimlik algoritma kontrolü', () => {
  assert.equal(V.isTCKimlik('10000000146'), true);
  assert.equal(V.isTCKimlik(10000000146), true);
  assert.equal(V.isTCKimlik(' 10000000146 '), true);
  for (const seed of ['123456789', '987654321', '111111111', '555555555', '900000000']) {
    const valid = makeTCKN(seed);
    assert.equal(V.isTCKimlik(valid), true, 'üretilen: ' + valid);
    const broken = valid.slice(0, 10) + String((Number(valid[10]) + 1) % 10);
    assert.equal(V.isTCKimlik(broken), false, 'bozuk: ' + broken);
  }
  assert.equal(V.isTCKimlik('10000000147'), false);
  assert.equal(V.isTCKimlik('10000000156'), false);
  for (const bad of ['00000000000', '01234567890', '1234567890', '123456789012', 'abcdefghijk', '', null, undefined, 123]) {
    assert.equal(V.isTCKimlik(bad), false, String(bad));
  }
});

test('isTurkishIBAN mod 97-10 kontrolü', () => {
  assert.equal(V.isTurkishIBAN('TR33 0006 1005 1978 6457 8413 26'), true);
  assert.equal(V.isTurkishIBAN('tr330006100519786457841326'), true);
  assert.equal(V.isTurkishIBAN('TR330006100519786457841327'), false);
  assert.equal(V.isTurkishIBAN('TR340006100519786457841326'), false);
  assert.equal(V.isTurkishIBAN('TR123'), false);
  assert.equal(V.isTurkishIBAN('DE89370400440532013000'), false);
  assert.equal(V.isTurkishIBAN('TR3300061005197864578413261'), false);
  assert.equal(V.isTurkishIBAN(null), false);
  assert.equal(V.isTurkishIBAN(123), false);
});

test('isCreditCard Luhn ve biçim kontrolü', () => {
  for (const good of ['4539 1488 0343 6467', '4539-1488-0343-6467', '4222 2222 2222 2', '378282246310005', 4111111111111111]) {
    assert.equal(V.isCreditCard(good), true, String(good));
  }
  for (const bad of ['4222222222223', '4539148803436468', '79927398713', '1234', '4111abcd1111', '41111111111111111111', '', null, {}]) {
    assert.equal(V.isCreditCard(bad), false, String(bad));
  }
});

test('isJSON, isSlug ve isNumeric', () => {
  for (const good of ['{"a":1}', '[1,2]', '"metin"', 'true', '123']) assert.equal(V.isJSON(good), true, good);
  for (const bad of ['', '   ', '{a:1}', '{', "{'a':1}", 5, null]) assert.equal(V.isJSON(bad), false, String(bad));

  for (const good of ['neon-kanban', 'a', 'neon-kanban-2', '2026']) assert.equal(V.isSlug(good), true, good);
  for (const bad of ['Neon', 'neon_kanban', '-neon', 'neon--kanban', 'neon-kəban', '', 'neon-kanban-', null]) assert.equal(V.isSlug(bad), false, String(bad));

  for (const good of [42, 3.14, '42', ' -3.5 ', '1e5', '.5', '1.']) assert.equal(V.isNumeric(good), true, String(good));
  for (const bad of [NaN, Infinity, '0x10', '', 'abc', '12,5', '   ', true, null, undefined, {}]) assert.equal(V.isNumeric(bad), false, String(bad));
});
