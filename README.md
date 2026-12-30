<div align="center">

# 🧰 corenya-utils

**Sıfır bağımlılıklı, Türkçe odaklı ESM JavaScript yardımcı kütüphanesi.**  
Metin, sayı, dizi, nesne, renk, tarih, doğrulama, URL, kimlik ve asenkron araçları — hepsi tek pakette, hem tarayıcıda hem Node.js'te.

[![Testler](https://github.com/rushflex/corenya-utils/actions/workflows/test.yml/badge.svg)](https://github.com/rushflex/corenya-utils/actions/workflows/test.yml)
[![Node](https://img.shields.io/badge/Node.js-20%20%7C%2022%20%7C%2024-3DF5A5?style=for-the-badge&logo=node.js&logoColor=0D1117&labelColor=0D1117)](#-testler)
[![ESM](https://img.shields.io/badge/ESM-yaln%C4%B1zca-F7DF1E?style=for-the-badge&logo=javascript&logoColor=0D1117&labelColor=0D1117)](#-kurulum)
[![Bağımlılık](https://img.shields.io/badge/ba%C4%9F%C4%B1ml%C4%B1l%C4%B1k-0-00F0FF?style=for-the-badge&labelColor=0D1117)](#-neden-corenya-utils)
[![Sürüm](https://img.shields.io/badge/s%C3%BCr%C3%BCm-v1.1.0-7C3AED?style=for-the-badge&labelColor=0D1117)](#-s%C3%BCr%C3%BCm-notlar%C4%B1)
[![Modül](https://img.shields.io/badge/mod%C3%BCl-10-00F0FF?style=for-the-badge&labelColor=0D1117)](#-mod%C3%BCller)
[![Yardımcı](https://img.shields.io/badge/yard%C4%B1mc%C4%B1-169-FF2BD6?style=for-the-badge&labelColor=0D1117)](#-mod%C3%BCller)
[![Test](https://img.shields.io/badge/test-90%20ge%C3%A7ti-3DF5A5?style=for-the-badge&labelColor=0D1117)](#-testler)
[![Lisans](https://img.shields.io/badge/lisans-MIT-FF2BD6?style=for-the-badge&labelColor=0D1117)](LICENSE)

[📦 GitHub](https://github.com/rushflex/corenya-utils) · [👤 Rush Flex](https://github.com/rushflex) · [🌐 Portfolyo](https://rushflex.github.io/rushflex-portfolio/)

</div>

## ✨ Neden corenya-utils?

- **Sıfır bağımlılık, sıfır build.** Yalnızca standart ESM; `npm install` sonrası ek paket yoktur, derleyici yoktur. `node_modules` boyutu birkaç on kilobayttır.
- **Türkçe gerçekten önemseniyor.** `slugify('İstanbul Işık ÇĞİÖŞÜ')` → `istanbul-isik-cgiosu`, `titleCase('ışık gülü')` → `Işık Gülü`, `lowerTr('İ')` → `i`, `compareText` Türkçe alfabeye göre sıralar (`Cem < Çetin < Işık < İpek`), para/sayı/tarih biçimlendirme `tr-TR` varsayılanlıdır.
- **Güvenli varsayılanlar.** `get`/`has` yalnızca kendi özelliklerini okur (`toString` gibi prototip üyeleri görünmez), `set` ve `mergeDeep` `__proto__` / `constructor` / `prototype` anahtarlarını engeller, `escapeHtml` XSS'e karşı kaçırır, kimlikler `crypto.getRandomValues` ile üretilir.
- **Değiştirmez (immutable).** `set`, `mergeDeep`, `sortBy`, `shuffle`, `move`, `pick`, `omit` girdilerini asla değiştirmez; her zaman yeni kopya döner.
- **40 yeni yardımcıyla 169 fonksiyon, 10 modül.** v1.1.0 ile asenkron modülü (`sleep`, `debounce`, `throttle`, `retry`, `withTimeout`, `pLimit`, `poll`…) ve 31 yeni yardımcı eklendi. İhtiyacın kadarını içe aktar; ağaç sarsma (tree-shaking) ile kullanmadığın modüller pakete girmez.
- **TypeScript dostu.** Her modülün yanında el yazımı `.d.ts` tanımları vardır; testler tanımların çalışma zamanıyla birebir eşleştiğini doğrular.
- **Her yerde çalışır.** Node.js 18+, modern tarayıcılar, Deno, Bun ve bundler'lar. Kaynak kodda `fs`, `path`, `process`, `Buffer` gibi Node'a özel API yoktur; yalnızca standart `Intl`, `URL`, `URLSearchParams`, `crypto` ve zamanlayıcılar kullanılır.
- **Asenkron dayanıklılık.** `retry` üstel geri çekilme ve jitter destekler, `pLimit` eşzamanlılığı sınırlar, `poll` koşul gerçekleşene kadar bekler, `withTimeout` takılan işleri keser; hepsi iptal edilebilir veya durum izlenebilir biçimdedir.

## 📦 Kurulum

### npm / pnpm / yarn (GitHub'dan doğrudan)

```bash
npm install github:rushflex/corenya-utils
# veya sürüm etiketiyle
npm install github:rushflex/corenya-utils#v1.1.0
```

### Tek dosyayı kopyala (build gerekmez)

`src/` klasörünü projene kopyala, `index.js` ve yanındaki modülleri kullan. `package.json` `"type": "module"` içerir; CommonJS projelerinde `import()` ile dinamik yükleme yapılabilir.

### CDN (tarayıcıda doğrudan ESM)

```html
<script type="module">
  import { slugify, color, formatBytes, sleep, retry } from 'https://cdn.jsdelivr.net/gh/rushflex/corenya-utils@v1.1.0/src/index.js';

  console.log(slugify('Neon Kanban: Çevrimdışı Pano!')); // neon-kanban-cevrimdisi-pano
  console.log(color.toHex(color.mix('#00F0FF', '#FF2BD6'))); // #808eeb
  console.log(formatBytes(1536)); // 1,5 KB

  await sleep(150);
  const veri = await retry(() => fetch('/api/veri'), { attempts: 3, delay: 200 });
</script>
```

`esm.sh` üzerinden: `https://esm.sh/gh/rushflex/corenya-utils@v1.1.0`

## 🚀 Hızlı başlangıç

```js
import {
  slugify, titleCase, truncate, template,
  formatBytes, formatPercent, range,
  sortBy, groupBy, uniqueBy, chunk,
  get, set, mergeDeep, cloneDeep,
  color, formatDate, formatRelative, formatDuration,
  isEmail, isStrongPassword, isTurkishIBAN,
  buildQuery, parseQuery, nanoid
} from 'corenya-utils';

slugify('Neon Kanban: Çevrimdışı Pano!');            // 'neon-kanban-cevrimdisi-pano'
titleCase('NEON KANBAN');                             // 'Neon Kanban'
truncate('Neon Hava Durumu', 10);                     // 'Neon Hava…'
template('Merhaba {ad}!', { ad: 'Rush' });            // 'Merhaba Rush!'

formatBytes(1536);                                    // '1,5 KB'
formatPercent(0.256, { decimals: 1 });                // '%25,6'
range(1, 5);                                          // [1, 2, 3, 4, 5]
sortBy(['Zeynep', 'Çetin', 'Cem', 'İpek']);          // ['Cem', 'Çetin', 'İpek', 'Zeynep']
groupBy([1, 2, 3, 4], (n) => (n % 2 ? 'tek' : 'çift')); // { tek: [1, 3], çift: [2, 4] }

const eski = { kullanici: { ad: 'Rush', tema: 'neon' } };
const yeni = set(eski, 'kullanici.tema', 'dark');     // eski değişmez
mergeDeep({ a: { x: 1 } }, { a: { y: 2 } });          // { a: { x: 1, y: 2 } }

color.toHex(color.lighten('#7C3AED', 0.2));           // '#9661f1'
color.readableText('#00F0FF');                        // '#070A12'
formatDate('2026-12-25');                             // '25 Aralık 2026'
formatDuration(3723000);                              // '1 sa 2 dk 3 sn'

isEmail('rush@corenya.com');                          // true
isStrongPassword('NeonKanban1');                      // true
isTurkishIBAN('TR33 0006 1005 1978 6457 8413 26');    // true
buildQuery({ q: 'neon hava', sayfa: 2 });             // 'q=neon+hava&sayfa=2'
parseQuery('?a=1&a=2');                               // { a: ['1', '2'] }
nanoid();                                             // 'V1wQ9m0Kc7pX2sLd4RtYz'
```

İki kullanım biçimi de aynıdır; ad alanları düzenli kod için idealdir:

```js
import { color, date, string } from 'corenya-utils';

color.toRgb(color.mix('#00F0FF', '#FF2BD6', 0.5));
date.formatRelative(Date.now() - 5 * 60 * 1000); // '5 dakika önce'
string.kebabCase('Neon Kanban Pano');            // 'neon-kanban-pano'
```

## 🧩 Modüller

| Modül | Yardımcı | Neler var? |
| --- | ---: | --- |
| [`string`](#-metin-string) | 26 | `slugify`, `stripDiacritics`, `capitalize`, `titleCase`, `camelCase`, `pascalCase`, `kebabCase`, `snakeCase`, `constantCase`, `truncate`, `escapeHtml`, `unescapeHtml`, `countWords`, `normalizeWhitespace`, `initials`, `reverse`, `isBlank`, `mask`, `containsInsensitive`, `template`, `compareText`, `lowerTr`, `upperTr`, `escapeRegExp`, `stripHtml`, `truncateMiddle` |
| [`number`](#-sayı-number) | 28 | `clamp`, `lerp`, `inverseLerp`, `mapRange`, `roundTo`, `sum`, `sumBy`, `mean`, `median`, `mode`, `percentChange`, `percentOf`, `formatNumber`, `formatCompact`, `formatPercent`, `formatCurrency`, `formatBytes`, `range`, `isEven`, `isOdd`, `randomInt`, `randomFloat`, `toRoman`, `fromRoman`, `gcd`, `lcm`, `isPrime`, `standardDeviation` |
| [`array`](#-dizi-array) | 21 | `groupBy`, `countBy`, `chunk`, `unique`, `uniqueBy`, `compact`, `flatten`, `shuffle`, `sample`, `sampleMany`, `sortBy`, `partition`, `intersection`, `difference`, `union`, `zip`, `move`, `take`, `drop`, `slidingWindow`, `indexBy` |
| [`object`](#-nesne-object) | 18 | `get`, `has`, `set`, `pick`, `omit`, `invert`, `mapValues`, `mapKeys`, `mergeDeep`, `cloneDeep`, `isEqual`, `deepFreeze`, `isEmpty`, `isPlainObject`, `pickBy`, `omitBy`, `flattenObject`, `unflattenObject` |
| [`color`](#-renk-color) | 18 | `parseColor`, `toHex`, `toRgb`, `toHsl`, `rgbToHsl`, `hslToRgb`, `mix`, `lighten`, `darken`, `withAlpha`, `luminance`, `contrastRatio`, `isLight`, `isDark`, `readableText`, `toRgbaString`, `invertColor`, `colorFromString` |
| [`date`](#-tarih-date) | 23 | `toDate`, `parseISODate`, `toISODate`, `isValidDate`, `addDays`, `addMonths`, `startOfDay`, `startOfWeek`, `startOfMonth`, `diffDays`, `daysInMonth`, `isLeapYear`, `isWeekend`, `isSameDay`, `age`, `formatDate`, `formatTime`, `formatRelative`, `formatDuration`, `isBefore`, `isAfter`, `isBetween`, `getISOWeek` |
| [`validate`](#-doğrulama-validate) | 15 | `isEmail`, `isURL`, `isUUID`, `isHexColor`, `isStrongPassword`, `isTCKimlik`, `isTurkishIBAN`, `isCreditCard`, `isJSON`, `isSlug`, `isNumeric`, `isPhoneTR`, `isDateString`, `isPort`, `isPositiveInt` |
| [`url`](#-url-url) | 6 | `buildQuery`, `parseQuery`, `appendQuery`, `joinURL`, `removeQueryParam`, `isAbsoluteURL` |
| [`id`](#-kimlik-id) | 5 | `uuid`, `nanoid`, `shortId`, `objectId`, `prefixedId` |
| [`async`](#-asenkron-async) | 9 | `sleep`, `debounce`, `throttle`, `retry`, `withTimeout`, `once`, `pLimit`, `poll`, `deferred` |
| **Toplam** | **169** | On modülün tamamı kök giriş noktasından düz isimle de erişilebilir. |

Alt yol içe aktarımı: `import { slugify } from 'corenya-utils/string';` veya `import { retry } from 'corenya-utils/async';`

## 🔤 Metin (`string`)

```js
import * as S from 'corenya-utils/string';

S.stripDiacritics('İstanbul Işık ÇĞİÖŞÜ'); // 'Istanbul Isik CGIOSU'
S.slugify('Neon Kanban: Çevrimdışı Pano!'); // 'neon-kanban-cevrimdisi-pano'
S.slugify('Merhaba Dünya', { separator: '_' }); // 'merhaba_dunya'
S.slugify('neon kanban pano', { maxLength: 11 }); // 'neon-kanban'
S.camelCase('Neon Kanban Pano');   // 'neonKanbanPano'
S.pascalCase('HTMLParser');        // 'HtmlParser'
S.kebabCase('NeonKanban Pano');    // 'neon-kanban-pano'
S.snakeCase('NeonKanban Pano');    // 'neon_kanban_pano'
S.constantCase('neon kanban');     // 'NEON_KANBAN'
S.truncate('Neon Hava Durumu', 10); // 'Neon Hava…' (Unicode kod noktasına göre)
S.escapeHtml('<b>"tırnak"</b>');   // '&lt;b&gt;&quot;tırnak&quot;&lt;/b&gt;'
S.initials('Rush Flex');            // 'RF'
S.mask('12345678901', { visibleStart: 2, visibleEnd: 2 }); // '12*******01'
S.containsInsensitive('Işık Hızı', 'IŞIK'); // true
S.template('Merhaba {ad}', { ad: 'Rush' }); // 'Merhaba Rush'
S.lowerTr('İSTANBUL IŞIK');        // 'istanbul ışık'
S.upperTr('istanbul ışık');        // 'İSTANBUL IŞIK'
```

- **`slugify`** Türkçe harfleri ASCII karşılığına çevirir (`ı→i`, `İ→i`, `ş→s`, `ğ→g`, `ü→u`, `ö→o`, `ç→c`), `&` ve noktalama işaretlerini ayırıcıya dönüştürür, baştaki/sondaki ayırıcıları temizler.
- **`truncate`** ek dahil azami uzunluğu kod noktası cinsinden uygular; `maxLength` ekin uzunluğundan küçükse ek kırpılır.
- **`mask`** kısa değerlerde güvenli tarafta kalır: görünür kısımlar tüm metni kapsıyorsa metnin tamamı maskelenir.
- **`template`** yalnızca nesnenin kendi özelliklerini kullanır (`{toString}` gibi yer tutucular değişmez), bilinmeyen yer tutucuları olduğu gibi bırakır.
- **`compareText`** `Intl.Collator('tr')` kullanır (sayısal sıralama açık, varsayılan `sensitivity: 'base'`). Doğrudan `dizi.sort(S.compareText)` biçiminde kullanılabilir.

### v1.1.0 eklemeleri

```js
S.escapeRegExp('a.b? [x]');                        // 'a\\.b\\? \\[x\\]'
S.stripHtml('<b>Merhaba</b> &amp; hoş geldin');    // 'Merhaba & hoş geldin'
S.stripHtml('<script>alert(1)</script><p>Güvenli</p>'); // 'Güvenli'
S.truncateMiddle('rushflex-portfolyo-2026', 14);   // 'rushfle…o-2026'
S.truncateMiddle('kısa', 14);                      // 'kısa'
S.truncateMiddle('abcdefghij', 5, '..');           // 'ab..j'
```

- **`escapeRegExp`** düzenli ifade kuracağın kullanıcı girdilerini güvenle kaçırır.
- **`stripHtml`** `<script>` / `<style>` bloklarını ve yorumları içerikleriyle birlikte atar, etiketleri boşluğa çevirir, yaygın HTML varlıklarını (`&amp;`, `&#39;` dahil) çözer ve boşlukları normalize eder. Zengin HTML ayrıştırıcı değildir; düz metin özetleri içindir.
- **`truncateMiddle`** baş ve sonu koruyarak ortadan kısaltır; ek (varsayılan `…`) sığmıyorsa ek kırpılır, Unicode kod noktalarına göre çalışır.

## 🔢 Sayı (`number`)

```js
import * as N from 'corenya-utils/number';

N.clamp(15, 0, 10);          // 10
N.lerp(10, 20, 0.25);        // 12.5
N.mapRange(5, 0, 10, 0, 100); // 50
N.roundTo(2.675, 2);         // 2.68  (yarımı sıfırdan uzağa)
N.sum([1, 2, 3.5]);          // 6.5
N.sumBy([{ fiyat: 10 }, { fiyat: 5 }], 'fiyat'); // 15
N.mean([2, 4, 6]);           // 4
N.median([4, 1, 3, 2]);      // 2.5
N.mode([1, 2, 2, 3, 3]);     // [2, 3]  (tüm modlar sıralı)
N.percentChange(200, 250);   // 25
N.formatNumber(1234567.891, { maximumFractionDigits: 2 }); // '1.234.567,89'
N.formatCompact(1500);       // '1,5 B'
N.formatCompact(2500000);    // '2,5 Mn'
N.formatPercent(0.256, { decimals: 1 }); // '%25,6'
N.formatCurrency(1234.5);    // '₺1.234,50'
N.formatBytes(1536);         // '1,5 KB'
N.formatBytes(1500, { base: 1000 }); // '1,5 KB'
N.range(5);                  // [0, 1, 2, 3, 4]
N.range(1, 5);               // [1, 2, 3, 4, 5]
N.range(0, 10, 2);           // [0, 2, 4, 6, 8, 10]
N.range(5, 0, -2);           // [5, 3, 1]
N.toRoman(2026);             // 'MMXXVI'
N.fromRoman('MCMXCIV');      // 1994
N.randomInt(1, 6);           // 1–6 (uçlar dahil)
```

- Biçimlendirme fonksiyonları `{ locale: 'tr-TR', ...IntlOptions }` alır; `locale` vererek başka dillere geçebilirsin.
- `formatPercent` oran bekler (`0.256` → `%26`); `decimals` ondalık basamak sayısını sabitler.
- `range` tek argümanlı çağrıda sonu hariç tutar (`range(5)` → `0..4`), iki argümanlı çağrıda iki ucu da dahil eder. `step` 0 ise `RangeError`, sonlu olmayan değerde `TypeError` fırlatır.
- `toRoman` 1–3999 arası tam sayı kabul eder; `fromRoman` yalnızca kanonik Roma rakamlarını (`IIII` veya `VX` değil) çözer ve geçersizde `TypeError` fırlatır.
- Rastgele fonksiyonlar test edilebilirlik için son parametre olarak `rng` (0 ≤ rng() < 1) alır: `randomInt(1, 6, () => 0.5)`.

### v1.1.0 eklemeleri

```js
N.gcd(24, 18);                 // 6 (negatifler mutlak değerle alınır)
N.lcm(4, 6);                   // 12
N.lcm(0, 6);                   // 0
N.isPrime(97);                 // true
N.isPrime(1);                  // false
N.standardDeviation([2, 4, 4, 4, 5, 5, 7, 9]); // 2 (ana kütle / popülasyon)
N.standardDeviation([]);       // 0
```

- `gcd` ve `lcm` tam sayıya yuvarlar; sonlu olmayan girdide `NaN` döner. `lcm(0, x)` sıfırdır.
- `isPrime` yalnızca 2 ve üzeri tam sayıları kabul eder; 2, 3 ve 6k±1 elemesiyle hızlı çalışır.
- `standardDeviation` boş dizide 0, sonlu olmayan değerleri atlayarak popülasyon standart sapması döndürür.

## 📚 Dizi (`array`)

```js
import * as A from 'corenya-utils/array';

A.groupBy([1, 2, 3, 4], (n) => (n % 2 ? 'tek' : 'çift')); // { tek: [1, 3], 'çift': [2, 4] }
A.countBy(['a', 'b', 'a']);                  // { a: 2, b: 1 }
A.chunk([1, 2, 3, 4, 5], 2);                 // [[1, 2], [3, 4], [5]]
A.unique([1, 2, 2, 3]);                      // [1, 2, 3]
A.uniqueBy([{ id: 1 }, { id: 1 }, { id: 2 }], 'id'); // [{ id: 1 }, { id: 2 }]
A.compact([0, 1, false, 2, '', 3, null]);    // [1, 2, 3]
A.flatten([1, [2, [3]]]);                    // [1, 2, [3]]
A.flatten([1, [2, [3]]], Infinity);          // [1, 2, 3]
A.shuffle([1, 2, 3, 4]);                     // rastgele sıralı yeni dizi
A.sample([1, 2, 3, 4]);                      // rastgele tek öğe
A.sampleMany([1, 2, 3, 4], 2);               // tekrarsız 2 öğe
A.sortBy(['Zeynep', 'Çetin', 'Cem', 'İpek', 'Işık', 'Ömer', 'Şule', 'Oğuz']);
// ['Cem', 'Çetin', 'Işık', 'İpek', 'Oğuz', 'Ömer', 'Şule', 'Zeynep']
A.sortBy([10, 2, 33, 4], undefined, { order: 'desc' }); // [33, 10, 4, 2]
A.sortBy([{ ad: 'Neon', puan: 2 }, { ad: 'Hava', puan: 5 }], 'puan', { order: 'desc' });
A.partition([1, 2, 3, 4], (n) => n % 2 === 0); // [[2, 4], [1, 3]]
A.intersection([1, 2, 2, 3, 4], [2, 4, 5]);  // [2, 4]
A.difference([1, 2, 3, 2], [2]);             // [1, 3]
A.union([1, 2], [2, 3], [3, 1, 4]);          // [1, 2, 3, 4]
A.zip([1, 2, 3], ['a', 'b']);                // [[1, 'a'], [2, 'b'], [3, undefined]]
A.move(['a', 'b', 'c', 'd'], 0, 2);          // ['b', 'c', 'a', 'd']
```

- **`sortBy`** kararlıdır (eşit anahtarlarda özgün sıra korunur), Türkçe alfabeye göre sıralar, sayıları ve `Date` nesnelerini sayısal karşılaştırır; `null`/`undefined` değerler her iki yönde de sona gider. Seçici fonksiyon ya da özellik adı olabilir.
- **`groupBy` ve `countBy`** sonucu düz nesne olarak döner; `__proto__` gibi özel anahtarlar prototipi kirletmeden kendi özelliği olarak tanımlanır.
- **`shuffle` / `sample` / `sampleMany`** Fisher–Yates kullanır, `rng` parametresiyle deterministik test edilebilir ve girdi dizisini değiştirmez.
- **`move`** negatif indeksleri destekler; aralık dışı kaynak indekste dizinin kopyasını olduğu gibi döner.

### v1.1.0 eklemeleri

```js
A.take([1, 2, 3], 2);                 // [1, 2]
A.drop([1, 2, 3], 1);                 // [2, 3]
A.slidingWindow([1, 2, 3, 4], 2);     // [[1, 2], [2, 3], [3, 4]]
A.slidingWindow([1, 2, 3, 4, 5], 2, 2); // [[1, 2], [3, 4]]
A.indexBy([{ id: 'a', n: 1 }, { id: 'b', n: 2 }], 'id');
// { a: { id: 'a', n: 1 }, b: { id: 'b', n: 2 } }
```

- `take` / `drop` negatif veya sayısal olmayan sayıları 0 kabul eder; her zaman yeni dizi döner.
- `slidingWindow(items, size, step = 1)` kayan pencere dilimleri üretir; `size` veya `step` 1'den küçükse `RangeError` fırlatır. `step > size` iken pencereler arasında boşluk bırakır.
- `indexBy` seçici fonksiyon veya özellik adı kabul eder; anahtarlar `defineOwn` ile tanımlanır, `__proto__` gibi anahtarlar prototipi kirletmez.

## 🧱 Nesne (`object`)

```js
import * as O from 'corenya-utils/object';

const veri = { kullanici: { adresler: [{ sehir: 'İstanbul' }] } };
O.get(veri, 'kullanici.adresler[0].sehir');        // 'İstanbul'
O.get(veri, ['kullanici', 'adresler', 0, 'sehir']); // 'İstanbul'
O.get(veri, 'kullanici.yok', 'varsayılan');        // 'varsayılan'
O.get(veri, 'toString');                           // undefined (prototip okunmaz)
O.has(veri, 'kullanici.adresler[0]');              // true

const guncel = O.set(veri, 'kullanici.adresler[0].sehir', 'Ankara');
// veri değişmedi; guncel yeni kopya (yol dışındaki dallar paylaşılır)

O.set({}, 'liste[1]', 'x');          // { liste: [<1 boş>, 'x'] }
O.pick({ a: 1, b: 2, c: 3 }, ['a', 'c']); // { a: 1, c: 3 }
O.omit({ a: 1, b: 2, c: 3 }, ['b']);      // { a: 1, c: 3 }
O.invert({ a: 'x', b: 'y' });             // { x: 'a', y: 'b' }
O.mapValues({ a: 1, b: 2 }, (v) => v * 10); // { a: 10, b: 20 }
O.mapKeys({ a: 1, b: 2 }, (v, k) => k.toUpperCase()); // { A: 1, B: 2 }

O.mergeDeep({ a: { x: 1, y: 2 }, dizi: [1] }, { a: { y: 3, z: 4 }, dizi: [2] });
// { a: { x: 1, y: 3, z: 4 }, dizi: [2] }

const kopya = O.cloneDeep({ tarih: new Date(), liste: [1, { a: 2 }] });
O.isEqual({ a: [1, { b: NaN }] }, { a: [1, { b: NaN }] }); // true
O.deepFreeze({ a: { b: [1] } });   // tümü dondurulur, aynı referans döner
O.isEmpty({});                     // true
O.isPlainObject(Object.create(null)); // true
```

- **`get` / `has`** yalnızca kendi özelliklerine bakar; `constructor`, `toString`, `__proto__` gibi prototip üyeleri asla okunmaz.
- **`set`** değiştirmez: yol boyunca düz kopyalar alır, yol dışındaki alt nesneleri paylaşır. `__proto__`, `constructor`, `prototype` anahtarlarında ve dizilerde `length` üzerinde `TypeError` fırlatır. Ara değerler yoksa veya ilkel (sayı, metin…) ise uygun kapsayıcıyı (nesne/dizi) kendisi oluşturur.
- **`mergeDeep`** düz nesneleri derinlemesine birleştirir; `undefined` değerleri yok sayar, dizileri birleştirmez (kopyasıyla değiştirir), `Date`/`Map`/`Set` değerlerini klonlar, tehlikeli anahtarları atlar ve girdileri değiştirmez. Düz olmayan (dizi, sınıf örneği, ilkel…) kaynaklarda `TypeError` fırlatır.
- **`cloneDeep`** düz nesne, dizi, `Date`, `RegExp`, `Map`, `Set`, `ArrayBuffer`, tipli diziler ve `DataView` için derin kopya üretir; döngüsel referansları korur. Sınıf örnekleri, fonksiyonlar ve DOM düğümleri referans olarak bırakılır.
- **`isEqual`** SameValueZero kullanır (`NaN === NaN`, `+0 === -0`); dizi, düz nesne, `Date`, `RegExp`, `Map`, `Set`, `ArrayBuffer` ve tipli dizileri derinlemesine karşılaştırır, döngüsel yapıları destekler. `Map` ve `Set` anahtarları referansla karşılaştırılır.
- **`isEmpty`** `null`, `undefined`, boş metin/dizi/`Map`/`Set`/düz nesne, sıfır uzunluklu `ArrayBuffer`/tipli dizi ve sayı/boolean değerlerde `true` döner; `Date`, `RegExp` ve sınıf örnekleri boş sayılmaz.

### v1.1.0 eklemeleri

```js
O.pickBy({ a: 1, b: 0, c: 3 }, (deger) => deger > 0);   // { a: 1, c: 3 }
O.omitBy({ a: 1, b: 0, c: 3 }, (deger) => deger === 0); // { a: 1, c: 3 }
O.flattenObject({ a: { b: 1, c: { d: 2 } }, e: [1, 2] });
// { 'a.b': 1, 'a.c.d': 2, e: [1, 2] }
O.unflattenObject({ 'a.b': 1, 'a.c.d': 2, e: 3 });
// { a: { b: 1, c: { d: 2 } }, e: 3 }
O.unflattenObject({ '__proto__.x': 1, safe: 2 }); // { safe: 2 }
```

- `pickBy` / `omitBy` yalnızca kendi özelliklerini gezer; predicate `(deger, anahtar)` alır, hedef ilkel veya boşsa `{}` döner.
- `flattenObject` düz nesneleri özyinelemeli olarak noktalı (veya özel ayırıcılı) anahtarlara indirger; dizileri, `Date`/`Map` gibi değerleri ve boş nesneleri yaprak olarak korur.
- `unflattenObject` tersini yapar; `__proto__`, `constructor`, `prototype` içeren yolları güvenlik için atlar. Çakışan yollarda sonraki değer öncekini geçersiz kılar.

## 🎨 Renk (`color`)

```js
import * as C from 'corenya-utils/color';

C.parseColor('#0ff');                 // { r: 0, g: 255, b: 255, a: 1 }
C.parseColor('rgb(0 240 255 / 50%)'); // { r: 0, g: 240, b: 255, a: 0.5 }
C.parseColor('hsl(184, 100%, 50%)');  // { r: 0, g: 238, b: 255, a: 1 }
C.parseColor('mavi');                 // null (fırlatmaz)

C.toHex('rgb(0, 240, 255)');          // '#00f0ff'
C.toHex('#00f0ff80');                 // '#00f0ff80' (alfa < 1 ise otomatik)
C.toHex('#00f0ff80', { includeAlpha: false }); // '#00f0ff'
C.toHex({ r: 0, g: 240, b: 255 }, { uppercase: true }); // '#00F0FF'
C.toRgb('#00f0ff');                   // 'rgb(0, 240, 255)'
C.toHsl('#00f0ff');                   // 'hsl(184, 100%, 50%)'

C.mix('#000000', '#ffffff');          // { r: 128, g: 128, b: 128, a: 1 }
C.mix('#000000', '#ffffff', 0.25);    // { r: 64, g: 64, b: 64, a: 1 }
C.lighten('#000000', 0.5);            // { r: 128, g: 128, b: 128, a: 1 }
C.darken('#ff0000', 0.5);             // { r: 128, g: 0, b: 0, a: 1 }
C.withAlpha('#00f0ff', 0.25);         // { r: 0, g: 240, b: 255, a: 0.25 }
C.toHex(C.lighten('#7c3aed', 0.2));   // '#9661f1'

C.luminance('#00f0ff');               // ≈ 0.695
C.contrastRatio('#000000', '#ffffff'); // 21
C.isLight('#00f0ff');                 // true
C.isDark('#070a12');                  // true
C.readableText('#00f0ff');            // '#070A12'
C.readableText('#070a12');            // '#ffffff'
```

- **Dönüşüm fonksiyonları** (`mix`, `lighten`, `darken`, `withAlpha`) `{ r, g, b, a }` kanal nesnesi döndürür; bu nesneler diğer fonksiyonlara doğrudan girdi olarak verilebilir. Metin çıktısı için `toHex`, `toRgb`, `toHsl` kullanılır. Geçersiz girdide bu fonksiyonlar `TypeError` fırlatır; yalnızca `parseColor` sessizce `null` döner.
- **Desteklenen girdiler:** `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()`/`rgba()` (virgül veya boşluk + `/` sözdizimi, yüzde alfa dahil), `hsl()`/`hsla()`, `{ r, g, b, a? }`. Renk adları (`red` gibi) desteklenmez.
- **`lighten` / `darken`** HSL açıklığını hedefe doğru oransal olarak değiştirir (`amount` 0–1), alfa korunur.
- **`luminance`, `contrastRatio`, `isLight`, `isDark`, `readableText`** WCAG 2.x formüllerini kullanır. `isLight` eşiği bağıl parlaklık 0.179'dur; `readableText` koyu (`#070A12`) ve açık (`#ffffff`) metinden kontrastı yüksek olanı seçer, `{ dark, light }` ile değiştirilebilir.

### v1.1.0 eklemeleri

```js
C.toRgbaString('#00F0FF', 0.5);     // 'rgba(0, 240, 255, 0.5)'
C.toRgbaString('#ff000080');        // 'rgba(255, 0, 0, 0.502)' (alfa 3 ondalığa yuvarlanır)
C.toRgbaString({ r: 0, g: 240, b: 255 }, 2); // 'rgba(0, 240, 255, 1)' (alfa 0–1 aralığına kırpılır)
C.invertColor('#000000');           // { r: 255, g: 255, b: 255, a: 1 }
C.colorFromString('Rush Flex');     // '#rrggbb' (deterministik; aynı metin hep aynı renk)
C.colorFromString('Neon Kanban');   // farklı bir renk
```

- `toRgbaString` CSS `rgba()` metni döndürür; alfa verilmezse rengin kendi alfası kullanılır, verilirse 0–1 aralığına kırpılır ve 3 ondalığa yuvarlanır.
- `invertColor` RGB kanallarını ters çevirir (255 − değer), alfayı korur ve `{ r, g, b, a }` nesnesi döndürür.
- `colorFromString` FNV-1a 32-bit karmasıyla metinden deterministik, okunaklı bir HEX renk türetir; avatar, etiket veya grafik renklendirmede kullanışlıdır. Boş metin dahil her girdide geçerli bir renk döner.

## 📅 Tarih (`date`)

Tüm işlemler **yerel saat dilimine** göre yapılır. `"YYYY-MM-DD"` metinleri UTC'ye kaymadan yerel gece yarısı olarak yorumlanır.

```js
import * as D from 'corenya-utils/date';

D.toDate('2026-12-25');                // 25 Aralık 2026 00:00 (yerel)
D.parseISODate('2026-02-29');          // null
D.toISODate(new Date(2026, 0, 5));     // '2026-01-05'
D.addDays('2026-12-25', 7);            // 1 Ocak 2027
D.addMonths(new Date(2026, 0, 31), 1); // 28 Şubat 2026 (ay sonu kırpılır)
D.addMonths(new Date(2024, 0, 31), 1); // 29 Şubat 2024
D.startOfDay(new Date());              // 00:00:00.000
D.startOfWeek(new Date(2026, 11, 25)); // 21 Aralık 2026 Pazartesi
D.startOfWeek(new Date(2026, 11, 25), { weekStartsOn: 0 }); // 20 Aralık 2026 Pazar
D.diffDays('2026-12-25', '2027-01-01'); // 7
D.daysInMonth(2024, 2);                // 29 (ay 1–12)
D.isLeapYear(2024);                    // true
D.isWeekend('2026-12-26');             // true
D.age('2000-06-15', '2026-12-25');     // 26

D.formatDate('2026-12-25');            // '25 Aralık 2026'
D.formatDate('2026-12-25', { day: 'numeric', month: 'short', year: 'numeric' }); // '25 Ara 2026'
D.formatTime(new Date(2026, 11, 25, 9, 5)); // '09:05'
D.formatRelative(Date.now() - 5 * 60 * 1000); // '5 dakika önce'
D.formatDuration(3723000);             // '1 sa 2 dk 3 sn'
D.formatDuration(3723000, { long: true }); // '1 saat 2 dakika 3 saniye'
```

- Geçersiz tarihlerde dönüşüm fonksiyonları `null`, biçimlendirme fonksiyonları boş metin (`''`) döner; fırlatmaz.
- `diffDays` yaz saati geçişlerinden etkilenmez (tam gün farkı).
- `formatRelative` eşikleri: < 45 sn `az önce`; < 60 dk `X dakika önce/sonra`; < 24 sa `X saat önce/sonra`; 1 gün `dün`/`yarın`; < 30 gün `X gün`; < 12 ay `X ay`; üzeri `X yıl`. Çıktı Türkçedir.
- `formatDuration` negatif sürelerde `-` öneki kullanır; 1 saniyeden kısa süreler `0 sn` olur.
- `formatDate` / `formatTime` `Intl.DateTimeFormat` kullanır; `{ locale: 'en-US', ... }` ile başka dile geçilebilir.

### v1.1.0 eklemeleri

```js
D.isBefore('2026-01-01', '2026-06-01');                 // true
D.isAfter('2026-06-01', '2026-01-01');                  // true
D.isBetween('2026-06-15', '2026-06-01', '2026-06-30');  // true (sınırlar dahil)
D.getISOWeek('2026-12-31');                             // 53 (ISO 8601 hafta numarası)
D.getISOWeek('2024-12-30');                             // 1 (2025'in ilk haftası)
```

- `isBefore`, `isAfter`, `isBetween` milisaniye hassasiyetinde karşılaştırır; geçersiz tarihte `false` döner. `isBetween` sınırları varsayılan olarak dahil eder (`{ inclusive: false }` ile dışlar) ve başlangıç > bitişse aralığı otomatik olarak daraltır.
- `getISOWeek` haftaların pazartesi başladığı ISO 8601 kuralını uygular; yılın ilk perşembesini içeren hafta 1'dir, yıl sonu günleri 53. haftaya veya sonraki yılın 1. haftasına düşebilir. Geçersiz tarihte `null` döner.

## ✅ Doğrulama (`validate`)

```js
import * as V from 'corenya-utils/validate';

V.isEmail('rush@corenya.com');          // true
V.isURL('https://corenyavanilla.com');  // true
V.isURL('ftp://ornek.com');             // false
V.isURL('ftp://ornek.com', { protocols: ['ftp:'] }); // true
V.isUUID('550e8400-e29b-41d4-a716-446655440000'); // true
V.isHexColor('#00F0FF');                // true
V.isStrongPassword('NeonKanban1');      // true
V.isStrongPassword('NeonKanban1', { requireSymbol: true }); // false
V.isTCKimlik('10000000146');            // true (algoritma kontrolü)
V.isTurkishIBAN('TR33 0006 1005 1978 6457 8413 26'); // true
V.isCreditCard('4539 1488 0343 6467');  // true (Luhn)
V.isJSON('{"a":1}');                    // true
V.isSlug('neon-kanban-2');              // true
V.isNumeric(' -3.5 ');                  // true
```

| Fonksiyon | Kural özeti |
| --- | --- |
| `isEmail` | Tek `@`, boşluk yok, yerel kısım ≤ 64, alan adı en az iki etiket, etiketler 1–63 karakter, tire başta/sonda olamaz, sayısal TLD reddedilir. Türkçe harfler kabul edilir. RFC 5322'nin tüm uç durumlarını kapsamaz. |
| `isURL` | `new URL` ile ayrıştırılır; varsayılan olarak yalnızca `http:` / `https:` kabul edilir. Alan adı nokta içermeli (veya `localhost`, IP, IPv6 olmalı). `{ protocols }` ile `ftp:`, `mailto:` gibi protokoller eklenebilir. |
| `isUUID` | Sürüm 1–8 biçimi veya sıfır UUID; büyük/küçük harf duyarsız. |
| `isHexColor` | `#` isteğe bağlı; 3, 4, 6 veya 8 haneli HEX. |
| `isStrongPassword` | Varsayılan: ≥ 8 karakter, büyük + küçük harf + rakam (`requireSymbol` varsayılan `false`). Türkçe harfler Unicode özellikleriyle sınıflandırılır. |
| `isTCKimlik` | 11 hane, ilk hane 0 olamaz; 10. ve 11. hane sağlaması. Yalnızca algoritma kontrolüdür, resmî kayıt doğrulaması değildir. |
| `isTurkishIBAN` | `TR` + 24 hane; boşluklar yok sayılır; ISO 7064 mod 97-10 sonucu 1 olmalı. |
| `isCreditCard` | 13–19 hane, boşluk/tire yok sayılır; Luhn sağlaması. Kart numarasının var olup olmadığını doğrulamaz. |
| `isJSON` | Yalnızca geçerli JSON metinleri (boş metin ve JSON olmayan ilkeller reddedilir). |
| `isSlug` | Küçük harf, rakam ve tek tirelerden oluşur; tire başta/sonda veya ardışık olamaz. |
| `isNumeric` | Sonlu sayılar ve ondalık/bilimsel gösterimli metinler (`0x10` ve `12,5` kabul edilmez). |

### v1.1.0 eklemeleri

```js
V.isPhoneTR('0532 123 45 67');   // true ('5' ile başlayan 10 hane; +90/0 kabul)
V.isPhoneTR('+90 (532) 123 45 67'); // true
V.isPhoneTR('0212 123 45 67');   // false (sabit hat değil, cep numarası beklenir)
V.isDateString('2026-02-29');    // false (artık yıl değil)
V.isDateString('2024-02-29');    // true
V.isPort('443');                 // true (1–65535 tam sayı)
V.isPort(0);                     // false
V.isPositiveInt(42);             // true
V.isPositiveInt('42');           // true (rakamlardan oluşan metin de kabul edilir)
```

| Fonksiyon | Kural özeti |
| --- | --- |
| `isPhoneTR` | Yalnızca metin kabul eder; boşluk/tire/nokta/parantez yok sayılır; `+90`, `0090` veya `0` öneki kabul edilir; gövde `5` ile başlayan 10 hanedir. |
| `isDateString` | `YYYY-MM-DD` biçimini ve gerçek takvim gününü doğrular; `2026-13-01` veya `2025-02-29` reddedilir. |
| `isPort` | 1–65535 arası tam sayı (`number` veya yalnızca rakamlardan oluşan metin). |
| `isPositiveInt` | Pozitif tam sayı; `number` veya rakam metni kabul edilir (`0`, ondalıklı ve negatif değerler reddedilir). |

## 🔗 URL (`url`)

```js
import * as Q from 'corenya-utils/url';

Q.buildQuery({ q: 'neon hava', sayfa: 2 });            // 'q=neon+hava&sayfa=2'
Q.buildQuery({ t: ['a', 'b'], bos: null }, { prefix: '?' }); // '?t=a&t=b'
Q.parseQuery('?a=1&a=2&q=neon+hava');                  // { a: ['1', '2'], q: 'neon hava' }
Q.appendQuery('https://site.com/ara?q=neon#sonuc', { sayfa: 2 });
// 'https://site.com/ara?q=neon&sayfa=2#sonuc'
```

- `buildQuery` dizi değerlerini tekrarlanan anahtar olarak yazar, `null`/`undefined` değerleri atlar, `URLSearchParams` ve hazır sorgu metinlerini kabul eder.
- `parseQuery` tüm değerleri metin olarak döndürür, tekrarlanan anahtarları diziye çevirir, `__proto__=x` gibi girdilerde prototipi kirletmez.
- `appendQuery` mevcut sorguyu ve `#hash` bölümünü korur.

### v1.1.0 eklemeleri

```js
Q.joinURL('https://site.com/', '/blog/', 'neon-kanban'); // 'https://site.com/blog/neon-kanban'
Q.joinURL('/kök/', '/alt', 'sayfa');                      // '/kök/alt/sayfa'
Q.removeQueryParam('https://site.com/ara?q=neon&sayfa=2#sonuc', 'sayfa');
// 'https://site.com/ara?q=neon#sonuc'
Q.removeQueryParam('https://site.com/ara?q=neon&sayfa=2', ['q', 'sayfa']);
// 'https://site.com/ara'
Q.isAbsoluteURL('/blog');                                // false
Q.isAbsoluteURL('https://site.com');                     // true
```

- `joinURL` parçaların başındaki/sonundaki eğik çizgileri kırpar, aralarına tek `/` koyar ve boş parçaları atlar; `.` / `..` gibi yol çözümlemesi yapmaz. Dizi de kabul eder, sorgu/hash parçasını olduğu gibi korur.
- `removeQueryParam` tek veya dizi anahtar kaldırır, sorguyu `URLSearchParams` ile yeniden kodlar; tüm parametreler kalkarsa `?` işaretini de atar, `#hash` korunur. Sorgu yoksa metni değiştirmeden döner.
- `isAbsoluteURL` `new URL` ile ayrıştırılabilen ve şeması olan her metinde `true` döner (`https:`, `mailto:`, `javascript:` dahil); protokol-göreli (`//site.com`) ve göreli yollar `false`'dur. Yalnızca güvenlik filtresi olarak tek başına kullanılmamalıdır.

## 🆔 Kimlik (`id`)

```js
import * as I from 'corenya-utils/id';

I.uuid();              // '6f1c2a4e-9b7d-4c3e-8a21-5d0f9e6b7c12' (RFC 4122 sürüm 4)
I.nanoid();            // 21 karakter, URL güvenli (A–Z a–z 0–9 - _)
I.nanoid(8);           // 8 karakter
I.shortId('gorev');    // 'gorev_k3x9ab2q1m' (küçük harf + rakam)
I.shortId('', 6);      // 6 karakter, öneksiz
```

- Rastgelelik `globalThis.crypto.getRandomValues` ile alınır; yoksa `Math.random`'a düşülür.
- `nanoid` alfabesi 64 karakterdir ve bayt maskesiyle yanlılık oluşmaz; `shortId` 36 karakterli alfabe için reddetme örneklemesi kullanır.
- Çakışma olasılığını düşürmek için `nanoid(21)` yaklaşık 126 bit entropi sunar.

### v1.1.0 eklemeleri

```js
I.objectId();                     // '664f1a2b3c4d5e6f7a8b9c0d' (24 haneli onaltılık, 12 bayt)
I.prefixedId('usr');              // 'usr_3f9a1c2e4b5d' (önek + 12 karakterlik gövde)
I.prefixedId('görev no', 8);      // 'g-rev-no_A1b2C3d4' (önek güvenli karakterlere indirgenir)
I.prefixedId('', 4);              // 'id_9xK2' (boş önek 'id' olur)
```

- `objectId` ilk 4 baytı saniye zaman damgası, kalan 8 baytı rastgele olacak şekilde 24 haneli küçük harf onaltılık üretir. MongoDB ObjectId biçimine benzer; zamanla kaba sıralama sağlar ancak sayaç içermez, aynı saniyedeki kimlikler rastgeledir.
- `prefixedId(prefix = 'id', size = 12)` öneki `[A-Za-z0-9_-]` dışındaki karakterlerden arındırır, boş kalırsa `id` kullanır ve `nanoid(size)` gövdesini `_` ile ekler. `size` 1–128 arası tam sayı değilse `RangeError` fırlatır.

## ⏳ Asenkron (`async`)

```js
import * as As from 'corenya-utils/async';

await As.sleep(250);                                      // 250 ms bekler (negatif süre 0 sayılır)

const ara = As.debounce((q) => console.log('ara:', q), 300);
ara('neon'); ara('neon k'); ara('neon kanban');           // yalnızca son çağrı çalışır
ara.cancel();                                             // bekleyen çağrıyı iptal et
ara.flush();                                              // bekleyen çağrıyı hemen çalıştır

const kaydet = As.throttle(() => console.log('kaydet'), 500);
kaydet.flush();
kaydet.cancel();

const veri = await As.retry(() => fetch('/api/veri'), {
  attempts: 4, delay: 200, factor: 2, maxDelay: 5000, jitter: true,
  onRetry: (hata, deneme, bekleme) => console.warn(deneme, bekleme),
});

const zamaninda = await As.withTimeout(yavasIs, 1000, 'İstek zaman aşımına uğradı');
const limitli = As.pLimit(3);
const sonuclar = await Promise.all(kayitlar.map((k) => limitli(() => isle(k))));
const durum = await As.poll(() => hazirMi(), { interval: 100, timeout: 5000 });

const { promise, resolve, reject } = As.deferred();
```

- **`sleep(ms)`** `ms` kadar bekler; geçersiz veya negatif süre 0 sayılır. İptal sinyali kabul etmez.
- **`debounce(fn, wait, { leading, trailing })`** `cancel()` ve `flush()` yardımcılarıyla döner; `this` ve son argümanlar korunur. Varsayılan olarak yalnızca son çağrı gecikme sonunda çalışır (`trailing: true`); `leading: true` ile ilk çağrı hemen çalıştırılır.
- **`throttle(fn, wait, { leading, trailing })`** pencere başına en fazla bir çağrı yapar; varsayılan olarak ilk çağrı hemen, son çağrı bekleme süresinin sonunda çalışır; `cancel()` / `flush()` destekler.
- **`retry(fn, { attempts, delay, factor, maxDelay, jitter, shouldRetry, onRetry })`** başarısız denemeler arasında üstel geri çekilme ile bekler (`delay` 200 ms, `factor` 2, `maxDelay` 30000 ms); `fn(deneme)` 1'den başlayan deneme numarasını alır. `shouldRetry(hata, deneme)` false dönerse erken durur, `onRetry(hata, deneme, bekleme)` her yeniden denemeden önce çağrılır, tüm denemeler tükenirse son hata fırlatılır.
- **`withTimeout(degerVeyaPromise, ms, mesaj)`** süre dolunca verilen mesajla (varsayılan `withTimeout: zaman aşımı`) `Error` fırlatır; işlem zamanında tamamlanırsa veya reddedilirse normal sonucu/hatası korunur ve zamanlayıcı temizlenir.
- **`once(fn)`** fonksiyonu yalnızca ilk çağrıda çalıştırır; sonraki çağrılarda ilk sonucu döndürür. İlk çağrı hata fırlatırsa `called` işaretlendiği için sonraki çağrılar `undefined` döner.
- **`pLimit(es)`** `es >= 1` tam sayı ister (aksi halde `RangeError`); dönen limitleyici fonksiyonun `activeCount` ve `pendingCount` özellikleri canlı durumu gösterir. Görev fonksiyon değilse reddedilen promise döner.
- **`poll(fn, { interval, timeout, until, throwOnTimeout, message })`** `until(sonuç, deneme)` doğru olana kadar (varsayılan: sonuç truthy) `interval` (100 ms) aralıklarla yoklar. `timeout` (varsayılan 5000 ms; `0` sınırsız) dolarsa `throwOnTimeout: false` ise son sonucu döndürür, aksi halde `lastResult` ve `attempts` ekli `Error` fırlatır.
- **`deferred()`** dışarıdan çözülebilen `{ promise, resolve, reject }` üretir.

## 📦 Sürüm notları

### v1.1.0 — 30 Aralık 2026

- **Yeni modül: `async`** — `sleep`, `debounce`, `throttle`, `retry`, `withTimeout`, `once`, `pLimit`, `poll`, `deferred`.
- **40 yeni yardımcı:** metinde `escapeRegExp`, `stripHtml`, `truncateMiddle`; sayıda `gcd`, `lcm`, `isPrime`, `standardDeviation`; dizide `take`, `drop`, `slidingWindow`, `indexBy`; nesnede `pickBy`, `omitBy`, `flattenObject`, `unflattenObject`; renkte `toRgbaString`, `invertColor`, `colorFromString`; tarihte `isBefore`, `isAfter`, `isBetween`, `getISOWeek`; doğrulamada `isPhoneTR`, `isDateString`, `isPort`, `isPositiveInt`; URL'de `joinURL`, `removeQueryParam`, `isAbsoluteURL`; kimlikte `objectId`, `prefixedId`.
- **Testler:** 72 → 90 test; tüm `.d.ts` tanımları ve `package.json` alt yol dışa aktarımları güncellendi.
- **Geriye dönük uyumluluk:** v1.0.0 API'sinde kırıcı değişiklik yoktur.

### v1.0.0 — ilk sürüm

- 9 modül (metin, sayı, dizi, nesne, renk, tarih, doğrulama, URL, kimlik) ve 129 yardımcı; sıfır bağımlılık, ESM ve tam `.d.ts` kapsamı.

## 🛡️ Güvenlik notları

- **Prototip kirlenmesine karşı:** `set` tehlikeli anahtarlarda hata fırlatır; `mergeDeep` tehlikeli anahtarları atlar; `groupBy`, `countBy`, `pick`, `invert`, `mapKeys`, `mapValues` ve `parseQuery` özel anahtarları `Object.defineProperty` ile kendi özelliği olarak tanımlar. `get` / `has` yalnızca kendi özelliklerine bakar.
- **`set` düz veri içindir:** `Date`, `Map`, `Set` veya sınıf örneklerinin içinden yol geçirmek bu nesneleri düz nesneye dönüştürür; bu tür yapılar için `cloneDeep` / `mergeDeep` tercih edilmelidir.
- **`escapeHtml`** metni HTML gövdesine veya çift/single tırnaklı özniteliklere gömmek için tasarlanmıştır (`& < > " '`). `javascript:` URL'leri veya CSS bağlamı için ek doğrulama gerekir; `isURL` yalnızca `http:`/`https:` kabul ederek bu konuda yardımcı olur.
- **Doğrulayıcılar** biçim ve sağlama (checksum) kontrolleridir; T.C. Kimlik No, IBAN veya kart numarasının gerçekten var olduğunu doğrulamaz.

## 🧪 Testler

```bash
node --test
# veya
npm test
```

`node --test` (argümansız) `tests/` klasöründeki tüm `*.test.js` dosyalarını otomatik bulur; Node 20, 22 ve 24'te aynı şekilde çalışır. Tek bir dosyayı çalıştırmak için: `node --test tests/color.test.js`

- **90 test, 169 yardımcı.** `node:test` + `node:assert/strict`; harici test çerçevesi yoktur, testler ağa çıkmaz.
- Kapsam: tüm modüllerin uç durumları (Türkçe büyük/küçük harf, `NaN` / `-0`, döngüsel referanslar, yaz saati, bozuk girdiler, güvenlik senaryoları, 1–3999 arası tüm Roma rakamları, asenkron zamanlayıcılar ve iptal sinyalleri), `.d.ts` ↔ çalışma zamanı dışa aktarım eşitliği, kaynak dosyalarda Node'a özel API bulunmadığı kontrolü ve `package.json` dışa aktarım haritasının dosya varlığı.
- GitHub Actions matrisi: **Node 20, 22 ve 24** (`.github/workflows/test.yml`). Her push ve pull request'te çalışır.

## 🗂️ Dosya yapısı

```
corenya-utils/
├── src/
│   ├── index.js / index.d.ts       # Kök giriş noktası (düz + ad alanı dışa aktarımları)
│   ├── internal.js                 # Dışa aktarılmayan iç yardımcılar
│   ├── string.js / string.d.ts
│   ├── number.js / number.d.ts
│   ├── array.js / array.d.ts
│   ├── object.js / object.d.ts
│   ├── color.js / color.d.ts
│   ├── date.js / date.d.ts
│   ├── validate.js / validate.d.ts
│   ├── url.js / url.d.ts
│   ├── id.js / id.d.ts
│   └── async.js / async.d.ts
├── index.d.ts                      # Paket kökü tip tanımı
├── tests/
│   ├── string.test.js
│   ├── number.test.js
│   ├── array.test.js
│   ├── object.test.js
│   ├── color.test.js
│   ├── date.test.js
│   ├── validate.test.js
│   ├── url.test.js
│   ├── id.test.js
│   ├── extensions.test.js          # v1.1.0 ek fonksiyonları
│   ├── async.test.js               # Asenkron modül testleri
│   └── exports.test.js             # Dışa aktarım / tip / paket tutarlılığı
├── .github/workflows/test.yml      # Node 20 / 22 / 24 test matrisi
├── package.json
├── LICENSE
└── README.md
```

## 🌐 Tarayıcı ve çalışma zamanı desteği

- **Node.js 18+**, Deno, Bun ve modern tarayıcılar (Chrome/Edge 100+, Firefox 100+, Safari 15.4+).
- `Intl.Collator`, `Intl.NumberFormat`, `Intl.DateTimeFormat`, `URL`, `URLSearchParams` ve `crypto.getRandomValues` gerektirir. Eski tarayıcılarda `Intl` için polyfill gerekebilir.
- Kaynak kodunda Node'a özel modül veya global yoktur (`process`, `Buffer`, `require`, `node:*` bulunmaz); bu kural `tests/exports.test.js` ile otomatik denetlenir.
- `structuredClone` yerine kendi `cloneDeep`'i kullanılır; böylece `Map`, `Set`, `RegExp.lastIndex`, döngüsel referanslar ve `DataView` tüm ortamlarda aynı davranır.

## 🤝 Katkı

Hata bildirimi ve öneriler için [GitHub Issues](https://github.com/rushflex/corenya-utils/issues) bölümünü kullanabilirsin. Katkı göndermeden önce `node --test` komutunun geçtiğinden ve yeni fonksiyonların `.d.ts` tanımlarıyla birlikte eklendiğinden emin ol.

## 📄 Lisans

[MIT](LICENSE) © 2026 [Rush Flex](https://github.com/rushflex)
