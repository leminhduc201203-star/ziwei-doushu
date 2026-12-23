/** Âm lịch Việt Nam: đối chiếu ngày Tết đã biết, độ chính xác công thức, và lá số lập theo lịch này. */
import assert from 'node:assert/strict';
import { Solar } from 'lunar-javascript';
import { generateChart } from '../../lib/ziwei/algorithm';
import { solarToVnLunar } from '../../lib/ziwei/vn-lunar';

const show = (l: ReturnType<typeof solarToVnLunar>) => `${l.day}/${l.month}${l.isLeap ? 'n' : ''}/${l.year}`;

// Mùng 1 Tết ở Việt Nam. Dòng đầu là những năm khác Trung Quốc.
const TET: [number, number, number][] = [
  [1968, 1, 29], [1969, 2, 16], [1985, 1, 21], [2007, 2, 17], [2030, 2, 2], [2053, 2, 18],
  [1975, 2, 11], [1984, 2, 2], [1986, 2, 9], [1990, 1, 27], [1995, 1, 31], [2000, 2, 5], [2010, 2, 14],
  [2020, 1, 25], [2023, 1, 22], [2024, 2, 10], [2025, 1, 29], [2026, 2, 17],
];
for (const [y, m, d] of TET) {
  assert.equal(show(solarToVnLunar(y, m, d)), `1/1/${y}`, `Tết ${y}`);
  const eve = new Date(Date.UTC(y, m - 1, d - 1));
  const l = solarToVnLunar(eve.getUTCFullYear(), eve.getUTCMonth() + 1, eve.getUTCDate());
  assert.deepEqual([l.month, l.year], [12, y - 1], `giao thừa ${y}`);
}

// Tháng nhuận khác Trung Quốc: Việt Nam nhuận tháng 2 năm 1985 và tháng 7 năm 1987.
const leaps = (y: number) => {
  const s = new Set<number>();
  for (let t = Date.UTC(y, 0, 1); t < Date.UTC(y + 1, 1, 20); t += 864e5) {
    const x = new Date(t);
    const l = solarToVnLunar(x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate());
    if (l.isLeap && l.year === y) s.add(l.month);
  }
  return [...s];
};
assert.deepEqual(leaps(1984), []);
assert.deepEqual(leaps(1985), [2]);
assert.deepEqual(leaps(1987), [7]);
assert.deepEqual(leaps(2023), [2]);
assert.deepEqual(leaps(2025), [6]);

// Chạy cùng công thức ở UTC+8 phải ra đúng lịch Trung Quốc; đồng thời đếm số ngày hai lịch lệch nhau.
let bad = 0, differ = 0, total = 0;
const badMonths = new Set<string>();
for (let t = Date.UTC(1930, 0, 1); t < Date.UTC(2031, 0, 1); t += 864e5) {
  const x = new Date(t);
  const [y, m, d] = [x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate()];
  const c = Solar.fromYmd(y, m, d).getLunar();
  const cn = `${c.getDay()}/${Math.abs(c.getMonth())}${c.getMonth() < 0 ? 'n' : ''}/${c.getYear()}`;
  total++;
  if (show(solarToVnLunar(y, m, d, 8)) !== cn) { bad++; badMonths.add(cn.slice(cn.indexOf('/') + 1)); }
  if (show(solarToVnLunar(y, m, d)) !== cn) differ++;
}
console.log(`Âm lịch: ${TET.length} ngày Tết khớp; UTC+8 lệch ${bad}/${total} ngày (${[...badMonths].join(', ') || 'không có'}); Việt Nam khác Trung Quốc ${(differ / total * 100).toFixed(1)}% số ngày`);

// Lá số: chỉ đổi khi hai lịch lệch nhau, và sao đặt đúng theo ngày âm Việt Nam.
const stars = (c: ReturnType<typeof generateChart>) => JSON.stringify(c.palaces.map(p => [p.branch, p.stem, p.name, p.daXianAge, p.stars.map(s => s.name + (s.siHua ?? '')).sort()]));
const mk = (year: number, month: number, day: number, calendar: 'vn' | 'cn' = 'vn', hour = 5) =>
  generateChart({ year, month, day, hour, gender: 'female' }, { calendar });

// Ngày hai lịch trùng nhau: lá số y nguyên (gồm cả tháng nhuận 6/2025).
for (const [y, m, d] of [[1990, 6, 15], [1972, 9, 3], [2001, 12, 30], [2025, 8, 1], [2025, 8, 20]]) {
  assert.deepEqual(show(solarToVnLunar(y, m, d)), show(solarToVnLunar(y, m, d, 8)));
  assert.equal(stars(mk(y, m, d)), stars(mk(y, m, d, 'cn')), `${d}/${m}/${y}`);
}
// 21/1/1985 là mùng 1 Tết Ất Sửu ở Việt Nam; ở Trung Quốc ngày đó là 20/2/1985.
assert.equal(stars(mk(1985, 1, 21)), stars(mk(1985, 2, 20, 'cn')));
assert.notEqual(stars(mk(1985, 1, 21)), stars(mk(1985, 1, 21, 'cn')));
assert.equal(mk(1985, 1, 21).lunarInfo.lunarYear, 1985);
assert.equal(mk(1985, 1, 21).yinYangGender, '阴女');
// Mọi ngày trong giai đoạn lệch của 1985, 1987, 2007 đều lập được, kể cả ngày 30 và tháng nhuận.
let n = 0;
for (const [a, b] of [[Date.UTC(1984, 11, 20), Date.UTC(1985, 4, 22)], [Date.UTC(1987, 6, 24), Date.UTC(1987, 8, 25)], [Date.UTC(2007, 1, 15), Date.UTC(2007, 2, 20)]]) {
  for (let t = a; t < b; t += 864e5) {
    const x = new Date(t);
    const [y, m, d] = [x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate()];
    const c = mk(y, m, d);
    const v = solarToVnLunar(y, m, d);
    assert.deepEqual(c.lunarInfo.birthLunar, v);
    assert.equal(c.palaces.flatMap(p => p.stars).filter(s => s.type === 'major').length, 14);
    // Mệnh an theo tháng và giờ: tháng Giêng khởi ở Dần, tiến theo tháng, lùi theo giờ.
    const month = v.isLeap && v.day > 15 ? v.month + 1 : v.month;
    assert.equal(c.mingGongBranch, ((2 + month - 1 - 5) % 12 + 12) % 12, `Mệnh ${d}/${m}/${y}`);
    n++;
  }
}
console.log(`Lá số theo âm lịch Việt Nam: ${n} ngày trong giai đoạn lệch đều đúng`);
