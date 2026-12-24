import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../src/color.js';

const near = (actual, expected, tolerance = 1e-3) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, 'beklenen ' + expected + ', gelen ' + actual);
};

test('parseColor HEX, rgb ve hsl biçimlerini okur', () => {
  assert.deepEqual(C.parseColor('#0ff'), { r: 0, g: 255, b: 255, a: 1 });
  assert.deepEqual(C.parseColor('#00f0ff'), { r: 0, g: 240, b: 255, a: 1 });
  assert.deepEqual(C.parseColor('00F0FF'), { r: 0, g: 240, b: 255, a: 1 });
  assert.deepEqual(C.parseColor('#f008'), { r: 255, g: 0, b: 0, a: 0x88 / 255 });
  const alpha = C.parseColor('#00f0ff80');
  assert.equal(alpha.r, 0);
  assert.equal(alpha.g, 240);
  assert.equal(alpha.b, 255);
  near(alpha.a, 128 / 255);

  assert.deepEqual(C.parseColor('rgb(0, 240, 255)'), { r: 0, g: 240, b: 255, a: 1 });
  assert.deepEqual(C.parseColor('RGBA(255, 43, 214, 0.5)'), { r: 255, g: 43, b: 214, a: 0.5 });
  assert.deepEqual(C.parseColor('rgb(0 240 255 / 50%)'), { r: 0, g: 240, b: 255, a: 0.5 });
  assert.deepEqual(C.parseColor('rgb(300, -10, 0)'), { r: 255, g: 0, b: 0, a: 1 });
  assert.deepEqual(C.parseColor('hsl(184, 100%, 50%)'), { r: 0, g: 238, b: 255, a: 1 });
  assert.deepEqual(C.parseColor('hsla(0, 100%, 50%, 0.25)'), { r: 255, g: 0, b: 0, a: 0.25 });
  assert.deepEqual(C.parseColor('hsl(120deg 100% 50% / 25%)'), { r: 0, g: 255, b: 0, a: 0.25 });

  assert.deepEqual(C.parseColor({ r: 300, g: -5, b: 10, a: 2 }), { r: 255, g: 0, b: 10, a: 1 });
  assert.deepEqual(C.parseColor({ r: 0, g: 240, b: 255 }), { r: 0, g: 240, b: 255, a: 1 });

  for (const bad of ['mavi', '#12', '#12345', '#ggg', 'rgb(1, 2)', 'rgb(1, 2, x)', 'rgba(1, 2, 3, x)', 'hsl(1, 2)', '', '   ', null, undefined, 42, {}, { r: 1 }, { r: 1, g: 2, b: 'x' }]) {
    assert.equal(C.parseColor(bad), null, 'geçersiz olmalı: ' + String(bad));
  }
});

test('toHex, toRgb ve toHsl metin çıktıları', () => {
  assert.equal(C.toHex('#0ff'), '#00ffff');
  assert.equal(C.toHex('rgb(0, 240, 255)'), '#00f0ff');
  assert.equal(C.toHex({ r: 0, g: 240, b: 255 }, { uppercase: true }), '#00F0FF');
  assert.equal(C.toHex('#00f0ff', { includeAlpha: true }), '#00f0ffff');
  assert.equal(C.toHex('#00f0ff80'), '#00f0ff80');
  assert.equal(C.toHex('#00f0ff80', { includeAlpha: false }), '#00f0ff');
  assert.equal(C.toHex('hsl(184, 100%, 50%)'), '#00eeff');
  assert.throws(() => C.toHex('mavi'), TypeError);

  assert.equal(C.toRgb('#00f0ff'), 'rgb(0, 240, 255)');
  assert.equal(C.toRgb('rgba(0, 0, 0, 0.25)'), 'rgba(0, 0, 0, 0.25)');
  assert.equal(C.toRgb('#00f0ff80'), 'rgba(0, 240, 255, 0.502)');
  assert.throws(() => C.toRgb(null), TypeError);

  assert.equal(C.toHsl('#00f0ff'), 'hsl(184, 100%, 50%)');
  assert.equal(C.toHsl('#808080'), 'hsl(0, 0%, 50%)');
  assert.equal(C.toHsl('#ff0000'), 'hsl(0, 100%, 50%)');
  assert.equal(C.toHsl('#00000080'), 'hsla(0, 0%, 0%, 0.502)');
  assert.throws(() => C.toHsl({}), TypeError);
});

test('rgbToHsl ve hslToRgb dönüşümleri', () => {
  assert.deepEqual(C.rgbToHsl(255, 0, 0), { h: 0, s: 100, l: 50 });
  assert.deepEqual(C.rgbToHsl(0, 255, 0), { h: 120, s: 100, l: 50 });
  assert.deepEqual(C.rgbToHsl(0, 0, 255), { h: 240, s: 100, l: 50 });
  assert.deepEqual(C.rgbToHsl(255, 0, 255), { h: 300, s: 100, l: 50 });
  assert.deepEqual(C.rgbToHsl(255, 255, 255), { h: 0, s: 0, l: 100 });
  assert.deepEqual(C.rgbToHsl(0, 0, 0), { h: 0, s: 0, l: 0 });
  const cyan = C.rgbToHsl(0, 240, 255);
  near(cyan.h, 183.5294, 1e-3);
  near(cyan.s, 100);
  near(cyan.l, 50);
  near(C.rgbToHsl(128, 128, 128).l, 50.196, 1e-3);

  assert.deepEqual(C.hslToRgb(0, 100, 50), { r: 255, g: 0, b: 0 });
  assert.deepEqual(C.hslToRgb(120, 100, 50), { r: 0, g: 255, b: 0 });
  assert.deepEqual(C.hslToRgb(240, 100, 50), { r: 0, g: 0, b: 255 });
  assert.deepEqual(C.hslToRgb(0, 0, 50), { r: 128, g: 128, b: 128 });
  assert.deepEqual(C.hslToRgb(360, 100, 50), { r: 255, g: 0, b: 0 });
  assert.deepEqual(C.hslToRgb(-60, 100, 50), { r: 255, g: 0, b: 255 });
  assert.deepEqual(C.hslToRgb(180, 100, 50), { r: 0, g: 255, b: 255 });

  for (const hex of ['#00f0ff', '#ff2bd6', '#7c3aed', '#070a12', '#e6edf3', '#3df5a5', '#808080']) {
    const rgb = C.parseColor(hex);
    const hsl = C.rgbToHsl(rgb.r, rgb.g, rgb.b);
    const back = C.hslToRgb(hsl.h, hsl.s, hsl.l);
    assert.ok(Math.abs(back.r - rgb.r) <= 1 && Math.abs(back.g - rgb.g) <= 1 && Math.abs(back.b - rgb.b) <= 1, hex);
  }
});

test('mix, lighten, darken ve withAlpha', () => {
  assert.deepEqual(C.mix('#000000', '#ffffff'), { r: 128, g: 128, b: 128, a: 1 });
  assert.deepEqual(C.mix('#000000', '#ffffff', 0), { r: 0, g: 0, b: 0, a: 1 });
  assert.deepEqual(C.mix('#000000', '#ffffff', 1), { r: 255, g: 255, b: 255, a: 1 });
  assert.deepEqual(C.mix('#000000', '#ffffff', 0.25), { r: 64, g: 64, b: 64, a: 1 });
  assert.deepEqual(C.mix('rgba(0, 0, 0, 0)', '#000000', 0.5), { r: 0, g: 0, b: 0, a: 0.5 });
  assert.deepEqual(C.mix('#00f0ff', '#ff2bd6', 9), { r: 255, g: 43, b: 214, a: 1 });
  assert.throws(() => C.mix('x', '#fff'), TypeError);
  assert.throws(() => C.mix('#000', '#fff', NaN), TypeError);

  assert.equal(C.toHex(C.lighten('#000000', 0.5)), '#808080');
  assert.equal(C.toHex(C.darken('#ffffff', 0.5)), '#808080');
  assert.equal(C.toHex(C.lighten('#ff0000', 0.5)), '#ff8080');
  assert.equal(C.toHex(C.darken('#ff0000', 0.5)), '#800000');
  assert.equal(C.toHex(C.lighten('#00f0ff', 0)), '#00f0ff');
  assert.equal(C.toHex(C.darken('#00f0ff', 2)), '#000000');
  near(C.lighten('#00f0ff80', 0.2).a, 128 / 255, 1e-9);
  assert.equal(C.toHex(C.lighten('#000', -1)), '#000000');

  assert.deepEqual(C.withAlpha('#00f0ff', 0.25), { r: 0, g: 240, b: 255, a: 0.25 });
  assert.equal(C.withAlpha('#00f0ff', 5).a, 1);
  assert.equal(C.withAlpha('#00f0ff', -2).a, 0);
  assert.throws(() => C.withAlpha('#00f0ff', 'x'), TypeError);
});

test('WCAG parlaklık, kontrast ve okunabilir metin rengi', () => {
  near(C.luminance('#000000'), 0, 1e-12);
  near(C.luminance('#ffffff'), 1, 1e-12);
  near(C.luminance('#00f0ff'), 0.6954, 1e-3);
  near(C.luminance('#808080'), 0.2159, 1e-3);

  near(C.contrastRatio('#000000', '#ffffff'), 21, 1e-9);
  near(C.contrastRatio('#ffffff', '#000000'), 21, 1e-9);
  near(C.contrastRatio('#00f0ff', '#00f0ff'), 1, 1e-12);
  assert.ok(C.contrastRatio('#00f0ff', '#070A12') > 7);
  assert.ok(C.contrastRatio('#E6EDF3', '#070A12') > 15);

  assert.equal(C.isLight('#ffffff'), true);
  assert.equal(C.isLight('#00f0ff'), true);
  assert.equal(C.isLight('#000000'), false);
  assert.equal(C.isDark('#070A12'), true);
  assert.equal(C.isDark('#E6EDF3'), false);

  assert.equal(C.readableText('#00f0ff'), '#070A12');
  assert.equal(C.readableText('#070a12'), '#ffffff');
  assert.equal(C.readableText('#ffffff'), '#070A12');
  assert.equal(C.readableText('#000000'), '#ffffff');
  assert.equal(C.readableText('#00f0ff', { dark: '#111111' }), '#111111');
  assert.equal(C.readableText('#ff2bd6'), '#070A12');
});
