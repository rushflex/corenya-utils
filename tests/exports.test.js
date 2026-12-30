import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as root from '../src/index.js';

const here = dirname(fileURLToPath(import.meta.url));
const srcDir = join(here, '..', 'src');
const rootDir = join(here, '..');
const modules = ['string', 'number', 'array', 'object', 'color', 'date', 'validate', 'url', 'id', 'async'];
const packageJson = JSON.parse(readFileSync(join(rootDir, 'package.json'), 'utf8'));

test('her modülün dışa aktarımları .d.ts tanımlarıyla birebir eşleşir', async () => {
  for (const name of modules) {
    const mod = await import('../src/' + name + '.js');
    const runtime = Object.keys(mod).filter((key) => typeof mod[key] === 'function').sort();
    const declaration = readFileSync(join(srcDir, name + '.d.ts'), 'utf8');
    const declared = Array.from(new Set(Array.from(declaration.matchAll(/export function (\w+)/g), (match) => match[1]))).sort();
    assert.deepEqual(declared, runtime, name + ' .d.ts uyuşmuyor');
    assert.ok(runtime.length > 0, name + ' boş');
  }
});

test('kök giriş noktası tüm fonksiyonları düz ve ad alanı olarak sunar', async () => {
  let flatCount = 0;
  for (const name of modules) {
    const mod = await import('../src/' + name + '.js');
    assert.ok(root[name], 'ad alanı yok: ' + name);
    for (const [key, value] of Object.entries(mod)) {
      if (typeof value !== 'function') continue;
      flatCount += 1;
      assert.equal(root[key], value, 'düz dışa aktarım yok veya farklı: ' + key);
      assert.equal(root[name][key], value, 'ad alanı üyesi farklı: ' + name + '.' + key);
    }
  }
  const namespaceNames = modules.slice();
  const exportedFunctions = Object.keys(root).filter((key) => typeof root[key] === 'function');
  assert.equal(exportedFunctions.length, flatCount, 'düz fonksiyon sayısı beklenenden farklı');
  assert.equal(flatCount >= 120, true, 'beklenen en az 120 yardımcı');
  for (const key of Object.keys(root)) {
    if (typeof root[key] !== 'function') assert.ok(namespaceNames.includes(key), 'beklenmeyen ad alanı: ' + key);
  }
});

test('kaynak dosyalar tarayıcı uyumludur (Node\'a özel API içermez)', () => {
  for (const file of readdirSync(srcDir).filter((name) => name.endsWith('.js'))) {
    const code = readFileSync(join(srcDir, file), 'utf8');
    assert.equal(/\bfrom\s+['"]node:/.test(code), false, file + ' node: modülü içe aktarıyor');
    assert.equal(/\brequire\s*\(/.test(code), false, file + ' require kullanıyor');
    assert.equal(/\bprocess\./.test(code), false, file + ' process kullanıyor');
    assert.equal(/\bBuffer\b/.test(code), false, file + ' Buffer kullanıyor');
  }
});

test('package.json dışa aktarım haritası ve dosyaları tutarlıdır', () => {
  assert.equal(packageJson.type, 'module');
  assert.equal(packageJson.main, './src/index.js');
  assert.equal(packageJson.types, './index.d.ts');
  assert.equal(existsSync(join(rootDir, packageJson.types)), true);
  assert.equal(existsSync(join(rootDir, packageJson.main)), true);

  const exportKeys = Object.keys(packageJson.exports);
  assert.deepEqual(exportKeys, ['.', ...modules.map((name) => './' + name), './package.json']);
  for (const key of exportKeys) {
    const target = packageJson.exports[key];
    if (typeof target === 'string') {
      assert.equal(existsSync(join(rootDir, target)), true, key);
      continue;
    }
    assert.equal(existsSync(join(rootDir, target.default)), true, key + ' default');
    assert.equal(existsSync(join(rootDir, target.types)), true, key + ' types');
  }
  assert.equal(Object.keys(packageJson.exports).some((key) => key.includes('internal')), false);
  assert.deepEqual(packageJson.dependencies || {}, {});
  assert.deepEqual(packageJson.devDependencies || {}, {});
  for (const file of ['LICENSE', 'README.md', 'index.d.ts']) assert.equal(existsSync(join(rootDir, file)), true, file);
});
