/**
 * Âm lịch Việt Nam (múi giờ UTC+7).
 *
 * Cùng quy tắc với lịch Trung Quốc, nhưng thời điểm sóc và trung khí được xét theo ngày ở Hà Nội,
 * nên một số tháng bắt đầu lệch một ngày, và vài năm lệch hẳn một tháng (Tết 1985, tháng nhuận 1987).
 * Công thức: thuật toán âm lịch của Hồ Ngọc Đức, dựa trên Jean Meeus, "Astronomical Algorithms" (1998).
 */

export interface VnLunarDate {
  year: number;
  month: number;
  day: number;
  isLeap: boolean;
}

const VN_TZ = 7;
const DR = Math.PI / 180;

/** Số ngày Julius của một ngày dương lịch (Gregory). */
function julianDay(y: number, m: number, d: number): number {
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy
    + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}

/** Ngày (theo múi giờ tz) chứa điểm sóc thứ k kể từ 1/1/1900. */
function newMoonDay(k: number, tz: number): number {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const mean = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3
    + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * DR);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  const s = (x: number) => Math.sin(x * DR);
  const c = (0.1734 - 0.000393 * T) * s(M) + 0.0021 * s(2 * M)
    - 0.4068 * s(Mpr) + 0.0161 * s(2 * Mpr) - 0.0004 * s(3 * Mpr)
    + 0.0104 * s(2 * F) - 0.0051 * s(M + Mpr) - 0.0074 * s(M - Mpr)
    + 0.0004 * s(2 * F + M) - 0.0004 * s(2 * F - M) - 0.0006 * s(2 * F + Mpr)
    + 0.0010 * s(2 * F - Mpr) + 0.0005 * s(2 * Mpr + M);
  const deltaT = T < -11
    ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
    : -0.000278 + 0.000265 * T + 0.000262 * T2;
  return Math.floor(mean + c - deltaT + 0.5 + tz / 24);
}

/** Cung hoàng đạo thứ mấy (0–11) của Mặt Trời lúc 0 giờ ngày jdn. */
function sunSector(jdn: number, tz: number): number {
  const T = (jdn - 0.5 - tz / 24 - 2451545) / 36525;
  const T2 = T * T;
  const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  const DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(M * DR)
    + (0.019993 - 0.000101 * T) * Math.sin(2 * M * DR) + 0.000290 * Math.sin(3 * M * DR);
  const L = (((L0 + DL) % 360) + 360) % 360;
  return Math.floor(L / 30);
}

/** Ngày mùng 1 của tháng 11 âm (tháng chứa Đông chí) trong năm dương y. */
function month11Start(y: number, tz: number): number {
  const k = Math.floor((julianDay(y, 12, 31) - 2415021) / 29.530588853);
  const nm = newMoonDay(k, tz);
  return sunSector(nm, tz) >= 9 ? newMoonDay(k - 1, tz) : nm;
}

/** Tháng thứ mấy sau tháng 11 là tháng nhuận (tháng đầu tiên không có trung khí). */
function leapOffset(a11: number, tz: number): number {
  const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let i = 1;
  let last: number;
  let arc = sunSector(newMoonDay(k + i, tz), tz);
  do {
    last = arc;
    i += 1;
    arc = sunSector(newMoonDay(k + i, tz), tz);
  } while (arc !== last && i < 14);
  return i - 1;
}

/** `tz` chỉ để kiểm thử công thức; trang luôn dùng giờ Việt Nam. */
export function solarToVnLunar(y: number, m: number, d: number, tz = VN_TZ): VnLunarDate {
  const jd = julianDay(y, m, d);
  const k = Math.floor((jd - 2415021.076998695) / 29.530588853);
  let monthStart = newMoonDay(k + 1, tz);
  if (monthStart > jd) monthStart = newMoonDay(k, tz);
  // Ước lượng k có thể hụt một tháng quanh điểm sóc
  if (monthStart > jd) monthStart = newMoonDay(k - 1, tz);

  let a11 = month11Start(y, tz);
  let b11 = a11;
  let year: number;
  if (a11 >= monthStart) {
    year = y;
    a11 = month11Start(y - 1, tz);
  } else {
    year = y + 1;
    b11 = month11Start(y + 1, tz);
  }

  const diff = Math.floor((monthStart - a11) / 29);
  let month = diff + 11;
  let isLeap = false;
  if (b11 - a11 > 365) {
    const leap = leapOffset(a11, tz);
    if (diff >= leap) {
      month = diff + 10;
      isLeap = diff === leap;
    }
  }
  if (month > 12) month -= 12;
  if (month >= 11 && diff < 4) year -= 1;
  return { year, month, day: jd - monthStart + 1, isLeap };
}
