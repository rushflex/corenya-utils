import test from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../src/date.js';

const local = (y, m, d, h = 0, min = 0, s = 0, ms = 0) => new Date(y, m - 1, d, h, min, s, ms);
const iso = (date) => D.toISODate(date);

test('parseISODate yerel gece yarısı üretir ve geçersiz tarihleri reddeder', () => {
  const date = D.parseISODate('2026-12-25');
  assert.equal(date.getFullYear(), 2026);
  assert.equal(date.getMonth(), 11);
  assert.equal(date.getDate(), 25);
  assert.equal(date.getHours(), 0);
  assert.equal(date.getMinutes(), 0);
  assert.equal(D.parseISODate(' 2024-02-29 ').getDate(), 29);
  assert.equal(D.parseISODate('2026-02-29'), null);
  assert.equal(D.parseISODate('2026-13-01'), null);
  assert.equal(D.parseISODate('2026-00-10'), null);
  assert.equal(D.parseISODate('2026-04-31'), null);
  assert.equal(D.parseISODate('2026-1-5'), null);
  assert.equal(D.parseISODate('abc'), null);
  assert.equal(D.parseISODate(20261225), null);
});

test('toDate, toISODate ve isValidDate', () => {
  const source = local(2026, 12, 25, 14, 30);
  const clone = D.toDate(source);
  assert.notEqual(clone, source);
  assert.equal(clone.getTime(), source.getTime());
  assert.equal(D.toDate(0).getTime(), 0);
  assert.equal(D.toDate('2026-12-25').getHours(), 0);
  assert.equal(D.toDate('2026-12-25').getDate(), 25);
  const dateTime = D.toDate('2026-12-25T10:15:00');
  assert.equal(dateTime.getHours(), 10);
  assert.equal(dateTime.getMinutes(), 15);
  for (const bad of ['', '   ', 'x', '2026-02-30', NaN, Infinity, null, undefined, {}, true]) {
    assert.equal(D.toDate(bad), null, 'geçersiz: ' + String(bad));
  }
  assert.equal(iso(local(2026, 1, 5)), '2026-01-05');
  assert.equal(D.toISODate('2026-12-25T23:59:59'), '2026-12-25');
  assert.equal(D.toISODate('geçersiz'), '');
  assert.equal(D.isValidDate('2026-12-25'), true);
  assert.equal(D.isValidDate('2026-02-30'), false);
  assert.equal(D.isValidDate(new Date('x')), false);
});

test('addDays ve addMonths', () => {
  assert.equal(iso(D.addDays('2026-12-25', 7)), '2027-01-01');
  assert.equal(iso(D.addDays('2026-12-25', -1)), '2026-12-24');
  assert.equal(iso(D.addDays('2026-12-25', 2.9)), '2026-12-27');
  const source = local(2026, 3, 28, 12, 0);
  const next = D.addDays(source, 1);
  assert.equal(iso(next), '2026-03-29');
  assert.equal(next.getHours(), 12);
  assert.equal(iso(source), '2026-03-28');
  assert.equal(D.addDays('x', 1), null);
  assert.equal(D.addDays('2026-12-25', Infinity), null);

  assert.equal(iso(D.addMonths(local(2026, 1, 31), 1)), '2026-02-28');
  assert.equal(iso(D.addMonths(local(2024, 1, 31), 1)), '2024-02-29');
  assert.equal(iso(D.addMonths(local(2026, 12, 15), 1)), '2027-01-15');
  assert.equal(iso(D.addMonths(local(2026, 3, 31), -1)), '2026-02-28');
  assert.equal(iso(D.addMonths(local(2026, 1, 15), 13)), '2027-02-15');
  const timed = D.addMonths(local(2026, 1, 15, 10, 30), 2);
  assert.equal(timed.getMonth(), 2);
  assert.equal(timed.getHours(), 10);
  assert.equal(timed.getMinutes(), 30);
  assert.equal(D.addMonths('x', 1), null);
});

test('startOfDay, startOfWeek ve startOfMonth', () => {
  const day = D.startOfDay(local(2026, 12, 25, 14, 30, 15, 500));
  assert.equal(day.getHours(), 0);
  assert.equal(day.getMinutes(), 0);
  assert.equal(day.getSeconds(), 0);
  assert.equal(day.getMilliseconds(), 0);
  assert.equal(iso(day), '2026-12-25');
  assert.equal(D.startOfDay('x'), null);

  // 25 Aralık 2026 Cuma
  assert.equal(iso(D.startOfWeek(local(2026, 12, 25, 14, 30))), '2026-12-21');
  assert.equal(iso(D.startOfWeek(local(2026, 12, 25), { weekStartsOn: 0 })), '2026-12-20');
  assert.equal(iso(D.startOfWeek(local(2026, 12, 27, 9))), '2026-12-21');
  assert.equal(iso(D.startOfWeek(local(2026, 12, 27), { weekStartsOn: 0 })), '2026-12-27');
  assert.equal(D.startOfWeek(local(2026, 12, 25, 14, 30)).getHours(), 0);
  assert.equal(D.startOfWeek('x'), null);

  const month = D.startOfMonth(local(2026, 12, 25, 14, 30));
  assert.equal(iso(month), '2026-12-01');
  assert.equal(month.getHours(), 0);
  assert.equal(D.startOfMonth('x'), null);
});

test('diffDays, daysInMonth, isLeapYear, isWeekend ve isSameDay', () => {
  assert.equal(D.diffDays('2026-12-25', '2027-01-01'), 7);
  assert.equal(D.diffDays('2027-01-01', '2026-12-25'), -7);
  assert.equal(D.diffDays(local(2026, 12, 25, 1), local(2026, 12, 25, 23)), 0);
  assert.equal(D.diffDays(local(2026, 3, 28), local(2026, 3, 30)), 2);
  assert.equal(D.diffDays('x', '2026-01-01'), null);

  assert.equal(D.daysInMonth(2024, 2), 29);
  assert.equal(D.daysInMonth(2026, 2), 28);
  assert.equal(D.daysInMonth(2000, 2), 29);
  assert.equal(D.daysInMonth(1900, 2), 28);
  assert.equal(D.daysInMonth(2026, 4), 30);
  assert.equal(D.daysInMonth(2026, 12), 31);
  assert.ok(Number.isNaN(D.daysInMonth(2026, 0)));
  assert.ok(Number.isNaN(D.daysInMonth(2026, 13)));
  assert.ok(Number.isNaN(D.daysInMonth(2026.5, 2)));

  assert.equal(D.isLeapYear(2024), true);
  assert.equal(D.isLeapYear(2026), false);
  assert.equal(D.isLeapYear(1900), false);
  assert.equal(D.isLeapYear(2000), true);
  assert.equal(D.isLeapYear(NaN), false);

  assert.equal(D.isWeekend(local(2026, 12, 26)), true);
  assert.equal(D.isWeekend(local(2026, 12, 27)), true);
  assert.equal(D.isWeekend(local(2026, 12, 25)), false);
  assert.equal(D.isWeekend('x'), false);

  assert.equal(D.isSameDay(local(2026, 12, 25, 1), local(2026, 12, 25, 23, 59)), true);
  assert.equal(D.isSameDay('2026-12-25', '2026-12-26'), false);
  assert.equal(D.isSameDay('x', '2026-12-25'), false);
});

test('age tam yıl hesaplar', () => {
  assert.equal(D.age('2000-06-15', '2026-06-14'), 25);
  assert.equal(D.age('2000-06-15', '2026-06-15'), 26);
  assert.equal(D.age('2000-06-15', '2026-12-25'), 26);
  assert.equal(D.age('2000-06-15', '2027-01-01'), 26);
  assert.equal(D.age('2026-12-31', '2026-01-01'), -1);
  assert.equal(D.age('x', '2026-01-01'), null);
});

test('formatDate ve formatTime Türkçe biçimlendirir', () => {
  assert.equal(D.formatDate('2026-12-25'), '25 Aralık 2026');
  assert.equal(D.formatDate('2026-12-25', { day: 'numeric', month: 'short', year: 'numeric' }), '25 Ara 2026');
  assert.equal(D.formatDate('2026-01-03', { weekday: 'long', day: 'numeric', month: 'long' }), '3 Ocak Cumartesi');
  assert.equal(D.formatDate('2026-12-25', { locale: 'en-US', day: 'numeric', month: 'long', year: 'numeric' }), 'December 25, 2026');
  assert.equal(D.formatDate('x'), '');
  assert.equal(D.formatDate(null), '');

  assert.equal(D.formatTime(local(2026, 12, 25, 9, 5)), '09:05');
  assert.equal(D.formatTime(local(2026, 12, 25, 14, 30, 7), { seconds: true }), '14:30:07');
  assert.equal(D.formatTime(local(2026, 12, 25, 14, 30)).length, 5);
  assert.equal(D.formatTime('x'), '');
});

test('formatRelative Türkçe göreli zaman üretir', () => {
  const base = local(2026, 12, 25, 12, 0, 0);
  const ago = (ms) => D.formatRelative(new Date(base.getTime() - ms), base);
  const later = (ms) => D.formatRelative(new Date(base.getTime() + ms), base);
  const second = 1000;
  const minute = 60 * second;
  const hour = 60 * minute;
  const day = 24 * hour;

  assert.equal(ago(30 * second), 'az önce');
  assert.equal(later(30 * second), 'az önce');
  assert.equal(ago(44 * second), 'az önce');
  assert.equal(ago(45 * second), '1 dakika önce');
  assert.equal(ago(5 * minute), '5 dakika önce');
  assert.equal(later(5 * minute), '5 dakika sonra');
  assert.equal(ago(60 * minute), '1 saat önce');
  assert.equal(ago(2 * hour), '2 saat önce');
  assert.equal(later(1 * hour), '1 saat sonra');
  assert.equal(ago(23 * hour), '23 saat önce');
  assert.equal(ago(26 * hour), 'dün');
  assert.equal(later(26 * hour), 'yarın');
  assert.equal(ago(3 * day), '3 gün önce');
  assert.equal(later(3 * day), '3 gün sonra');
  assert.equal(ago(20 * day), '20 gün önce');
  assert.equal(ago(29 * day), '29 gün önce');
  assert.equal(ago(30 * day), '1 ay önce');
  assert.equal(ago(40 * day), '1 ay önce');
  assert.equal(ago(45 * day), '2 ay önce');
  assert.equal(later(45 * day), '2 ay sonra');
  assert.equal(ago(90 * day), '3 ay önce');
  assert.equal(ago(200 * day), '7 ay önce');
  assert.equal(ago(400 * day), '1 yıl önce');
  assert.equal(later(800 * day), '2 yıl sonra');
  assert.equal(D.formatRelative('x', base), '');
  assert.equal(D.formatRelative(base, 'x'), '');
});

test('formatDuration süreyi okunur biçime çevirir', () => {
  assert.equal(D.formatDuration(0), '0 sn');
  assert.equal(D.formatDuration(999), '0 sn');
  assert.equal(D.formatDuration(1000), '1 sn');
  assert.equal(D.formatDuration(60000), '1 dk');
  assert.equal(D.formatDuration(3723000), '1 sa 2 dk 3 sn');
  assert.equal(D.formatDuration(3723000, { long: true }), '1 saat 2 dakika 3 saniye');
  assert.equal(D.formatDuration(90061000), '1 gün 1 sa 1 dk 1 sn');
  assert.equal(D.formatDuration(-61000), '-1 dk 1 sn');
  assert.equal(D.formatDuration(86400000), '1 gün');
  assert.equal(D.formatDuration(86400000, { long: true }), '1 gün');
  assert.equal(D.formatDuration(0, { long: true }), '0 saniye');
  assert.equal(D.formatDuration(NaN), '');
  assert.equal(D.formatDuration(Infinity), '');
});
