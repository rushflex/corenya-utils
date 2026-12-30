/**
 * corenya-utils · giriş noktası
 * Tüm yardımcılar hem düz isimlerle hem de ad alanları altında dışa aktarılır:
 *   import { slugify, color } from 'corenya-utils';
 *   color.toHex(color.mix('#00F0FF', '#FF2BD6'));
 */

export * from './string.js';
export * from './number.js';
export * from './array.js';
export * from './object.js';
export * from './color.js';
export * from './date.js';
export * from './validate.js';
export * from './url.js';
export * from './id.js';
export * from './async.js';

export * as string from './string.js';
export * as number from './number.js';
export * as array from './array.js';
export * as object from './object.js';
export * as color from './color.js';
export * as date from './date.js';
export * as validate from './validate.js';
export * as url from './url.js';
export * as id from './id.js';
export * as async from './async.js';
