import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/string.js';

test('stripDiacritics Türkçe ve Latin aksanlarını sadeleştirir', () => {
  assert.equal(S.stripDiacritics('İstanbul Işık ÇĞİÖŞÜ'), 'Istanbul Isik CGIOSU');
  assert.equal(S.stripDiacritics('ğüşiöç'), 'gusioc');
  assert.equal(S.stripDiacritics('café crème'), 'cafe creme');
  assert.equal(S.stripDiacritics(null), '');
  assert.equal(S.stripDiacritics(undefined), '');
});

test('slugify Türkçe başlıkları URL dostu kısa ada çevirir', () => {
  assert.equal(S.slugify('Neon Kanban: Çevrimdışı Pano!'), 'neon-kanban-cevrimdisi-pano');
  assert.equal(S.slugify('  Merhaba   Dünya  '), 'merhaba-dunya');
  assert.equal(S.slugify('İstanbul Işık ÇĞİÖŞÜ'), 'istanbul-isik-cgiosu');
  assert.equal(S.slugify('a & b'), 'a-b');
  assert.equal(S.slugify('2026 © Corenya'), '2026-corenya');
  assert.equal(S.slugify('Merhaba Dünya', { separator: '_' }), 'merhaba_dunya');
  assert.equal(S.slugify('Merhaba Dünya', { lower: false }), 'Merhaba-Dunya');
  assert.equal(S.slugify('neon kanban pano', { maxLength: 11 }), 'neon-kanban');
  assert.equal(S.slugify('---'), '');
  assert.equal(S.slugify(''), '');
});

test('capitalize ve titleCase yerel harf kurallarını uygular', () => {
  assert.equal(S.capitalize('rush flex'), 'Rush flex');
  assert.equal(S.capitalize('ışık'), 'Işık');
  assert.equal(S.capitalize('çetin'), 'Çetin');
  assert.equal(S.capitalize(''), '');
  assert.equal(S.titleCase('NEON KANBAN'), 'Neon Kanban');
  assert.equal(S.titleCase('ışık gülü'), 'Işık Gülü');
  assert.equal(S.titleCase('  çok   boşluklu  '), 'Çok Boşluklu');
  assert.equal(S.titleCase(''), '');
});

test('case dönüştürücüleri kelimeleri doğru ayırır', () => {
  assert.equal(S.camelCase('Neon Kanban Pano'), 'neonKanbanPano');
  assert.equal(S.camelCase('neon-kanban'), 'neonKanban');
  assert.equal(S.camelCase('Çok güzel iş'), 'cokGuzelIs');
  assert.equal(S.camelCase('myURL'), 'myUrl');
  assert.equal(S.camelCase(''), '');
  assert.equal(S.pascalCase('neon kanban'), 'NeonKanban');
  assert.equal(S.pascalCase('HTMLParser'), 'HtmlParser');
  assert.equal(S.kebabCase('NeonKanban Pano'), 'neon-kanban-pano');
  assert.equal(S.snakeCase('NeonKanban Pano'), 'neon_kanban_pano');
  assert.equal(S.constantCase('neon kanban'), 'NEON_KANBAN');
});

test('truncate Unicode kod noktalarını korur', () => {
  assert.equal(S.truncate('Neon Hava Durumu', 10), 'Neon Hava…');
  assert.equal(S.truncate('kısa', 10), 'kısa');
  assert.equal(S.truncate('abcdef', 6), 'abcdef');
  assert.equal(S.truncate('abc', 2, '...'), '..');
  assert.equal(S.truncate('abc', 0), '');
  assert.equal(S.truncate('abc', -3), '');
  assert.equal(S.truncate('abc', 2, ''), 'ab');
  assert.equal(S.truncate('😀😀😀😀', 3), '😀😀…');
});

test('escapeHtml ve unescapeHtml gidiş-dönüş çalışır', () => {
  const raw = '<a href="x" title=\'t\'>&</a>';
  const escaped = '&lt;a href=&quot;x&quot; title=&#39;t&#39;&gt;&amp;&lt;/a&gt;';
  assert.equal(S.escapeHtml(raw), escaped);
  assert.equal(S.unescapeHtml(escaped), raw);
  assert.equal(S.unescapeHtml('&#x1F600; &#304; &nbsp; &unknown; &amp'), '😀 İ \u00A0 &unknown; &amp');
  assert.equal(S.escapeHtml(null), '');
});

test('countWords ve normalizeWhitespace boşlukları düzenler', () => {
  assert.equal(S.countWords('  Merhaba   dünya\nneon  '), 3);
  assert.equal(S.countWords(''), 0);
  assert.equal(S.countWords('   '), 0);
  assert.equal(S.normalizeWhitespace(' a\t b\n\n c '), 'a b c');
});

test('initials, reverse, isBlank ve mask', () => {
  assert.equal(S.initials('Rush Flex'), 'RF');
  assert.equal(S.initials('Rush Flex', { count: 3 }), 'RF');
  assert.equal(S.initials('neon kanban pano', { count: 3, separator: '.' }), 'N.K.P');
  assert.equal(S.initials('ışık'), 'I');
  assert.equal(S.initials(''), '');
  assert.equal(S.reverse('abc'), 'cba');
  assert.equal(S.reverse('😀a'), 'a😀');
  assert.equal(S.reverse(''), '');
  assert.equal(S.isBlank(''), true);
  assert.equal(S.isBlank('   '), true);
  assert.equal(S.isBlank(null), true);
  assert.equal(S.isBlank(undefined), true);
  assert.equal(S.isBlank('a'), false);
  assert.equal(S.isBlank(0), false);
  assert.equal(S.mask('12345678901', { visibleStart: 2, visibleEnd: 2 }), '12*******01');
  assert.equal(S.mask('ab12', { visibleStart: 2, visibleEnd: 2 }), '****');
  assert.equal(S.mask('abc', { char: '•' }), '•••');
  assert.equal(S.mask('abc', { visibleStart: 10 }), '***');
  assert.equal(S.mask(''), '');
});

test('containsInsensitive Türkçe büyük/küçük harf duyarsızdır', () => {
  assert.equal(S.containsInsensitive('Işık Hızı', 'IŞIK'), true);
  assert.equal(S.containsInsensitive('İSTANBUL', 'istanbul'), true);
  assert.equal(S.containsInsensitive('abc', ''), true);
  assert.equal(S.containsInsensitive('abc', 'z'), false);
  assert.equal(S.containsInsensitive(null, 'a'), false);
});

test('template yer tutucuları güvenle doldurur', () => {
  assert.equal(S.template('Merhaba {ad}, {eksik}!', { ad: 'Rush' }), 'Merhaba Rush, {eksik}!');
  assert.equal(S.template('{a}-{b}', { a: null, b: 0 }), '-0');
  assert.equal(S.template('{toString}', {}), '{toString}');
  assert.equal(S.template('{x}', null), '{x}');
  assert.equal(S.template('selam', { x: 1 }), 'selam');
});

test('compareText Türkçe alfabeye göre sıralar', () => {
  const names = ['Zeynep', 'Çetin', 'Cem', 'İpek', 'Işık', 'Ömer', 'Şule', 'Oğuz'];
  assert.deepEqual(names.slice().sort(S.compareText), ['Cem', 'Çetin', 'Işık', 'İpek', 'Oğuz', 'Ömer', 'Şule', 'Zeynep']);
  assert.ok(S.compareText('urun 2', 'urun 10') < 0);
  assert.equal(S.compareText('a', 'A'), 0);
  assert.ok(S.compareText('Çetin', 'Cem') > 0);
  assert.ok(S.compareText('İpek', 'Işık') > 0);
  assert.ok(S.compareText('a', 'b', { sensitivity: 'case' }) < 0);
  assert.ok(S.compareText('urun 2', 'urun 10', { numeric: false }) > 0);
});

test('lowerTr ve upperTr Türkçe kurallarıyla çalışır', () => {
  assert.equal(S.lowerTr('İSTANBUL IŞIK'), 'istanbul ışık');
  assert.equal(S.upperTr('istanbul ışık'), 'İSTANBUL IŞIK');
  assert.equal(S.upperTr('i'), 'İ');
  assert.equal(S.lowerTr('I'), 'ı');
  assert.equal(S.lowerTr(null), '');
});
