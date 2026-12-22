/**
 * Dữ liệu chỉ dùng để trình bày lá số: ngũ hành của sao (màu chữ), độ sáng viết tắt,
 * nạp âm, vòng Tràng Sinh, nhãn cung đại vận / lưu niên, tứ hóa theo vận.
 * Không ảnh hưởng tới thuật toán an sao.
 */
import { NAYIN_ELEMENTS, SI_HUA_TABLE } from './constants';
import { boshiReverse } from './shier-shen';
import type { Star, ZiweiChart } from './types';

export type Element = 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho';
export type PeriodView = 'natal' | 'decade' | 'year';

export const ELEMENT_VI: Record<Element, string> = { kim: 'Kim', moc: 'Mộc', thuy: 'Thủy', hoa: 'Hỏa', tho: 'Thổ' };
const HAN_ELEMENT: Record<string, Element> = { 金: 'kim', 木: 'moc', 水: 'thuy', 火: 'hoa', 土: 'tho' };

/** Ngũ hành của sao theo cách ghi quen dùng ở Việt Nam. Sao không có trong bảng giữ màu chữ thường. */
const STAR_GROUPS: Record<Element, string> = {
  kim: '武曲 七杀 文昌 擎羊 陀罗 台辅 华盖',
  moc: '天机 天梁 八座 恩光 解神 年解 咸池',
  thuy: '太阴 天同 贪狼 巨门 天相 破军 文曲 右弼 红鸾 天喜 天姚 三台 龙池 天哭 天虚 天使 龙德',
  hoa: '太阳 廉贞 天魁 天钺 天马 火星 铃星 地空 地劫 天刑 天官 天月 天德 月德 破碎 天空 劫煞 大耗 蜚廉',
  tho: '紫微 天府 左辅 禄存 封诰 天贵 凤阁 天才 天寿 天福 孤辰 寡宿 天伤 天厨',
};
const STAR_ELEMENT = new Map<string, Element>(
  (Object.entries(STAR_GROUPS) as [Element, string][]).flatMap(([e, names]) =>
    names.split(' ').map(n => [n, e] as [string, Element])),
);
export const starElement = (name: string): Element | undefined => STAR_ELEMENT.get(name);

/** Ngũ hành của địa chi, Tý = 0. */
export const BRANCH_ELEMENT: Element[] = ['thuy', 'tho', 'moc', 'moc', 'tho', 'hoa', 'hoa', 'tho', 'kim', 'kim', 'tho', 'thuy'];

export const BRIGHTNESS: Record<string, { short: string; label: string }> = {
  庙: { short: 'M', label: 'Miếu' }, 旺: { short: 'V', label: 'Vượng' }, 得: { short: 'Đ', label: 'Đắc địa' },
  地: { short: 'Đ', label: 'Đắc địa' }, 利: { short: 'L', label: 'Lợi' }, 平: { short: 'B', label: 'Bình hòa' },
  闲: { short: 'B', label: 'Bình hòa' }, 不: { short: 'K', label: 'Kém sáng' }, 陷: { short: 'H', label: 'Hãm địa' },
};

/** Sao quan trọng ngoài chính tinh: lục cát, Lộc Mã, lục sát. */
const KEY_STARS = new Set('左辅 右弼 文昌 文曲 天魁 天钺 禄存 天马 擎羊 陀罗 火星 铃星 地空 地劫'.split(' '));
export const isKeyStar = (name: string): boolean => KEY_STARS.has(name);

const GOOD_MINOR = new Set(['天厨', '龙德']);

export interface StarGroups { major: Star[]; good: Star[]; bad: Star[] }
/** Chia sao của một cung thành chính tinh, cột trái (cát) và cột phải (hung, tạp); sao quan trọng đứng trước. */
export function groupStars(stars: Star[]): StarGroups {
  const byWeight = (a: Star, b: Star) => Number(isKeyStar(b.name)) - Number(isKeyStar(a.name));
  const isGood = (s: Star) => s.type === 'lucky' || (s.type === 'minor' && GOOD_MINOR.has(s.name));
  return {
    major: stars.filter(s => s.type === 'major'),
    good: stars.filter(s => s.type !== 'major' && isGood(s)).sort(byWeight),
    bad: stars.filter(s => s.type !== 'major' && !isGood(s)).sort(byWeight),
  };
}

const NAYIN_VI = [
  'Hải Trung Kim', 'Lư Trung Hỏa', 'Đại Lâm Mộc', 'Lộ Bàng Thổ', 'Kiếm Phong Kim', 'Sơn Đầu Hỏa',
  'Giản Hạ Thủy', 'Thành Đầu Thổ', 'Bạch Lạp Kim', 'Dương Liễu Mộc', 'Tuyền Trung Thủy', 'Ốc Thượng Thổ',
  'Tích Lịch Hỏa', 'Tùng Bách Mộc', 'Trường Lưu Thủy', 'Sa Trung Kim', 'Sơn Hạ Hỏa', 'Bình Địa Mộc',
  'Bích Thượng Thổ', 'Kim Bạch Kim', 'Phú Đăng Hỏa', 'Thiên Hà Thủy', 'Đại Trạch Thổ', 'Thoa Xuyến Kim',
  'Tang Đố Mộc', 'Đại Khê Thủy', 'Sa Trung Thổ', 'Thiên Thượng Hỏa', 'Thạch Lựu Mộc', 'Đại Hải Thủy',
];
const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Nạp âm (bản mệnh) của năm can chi. */
export function nayin(stem: number, branch: number): { name: string; element: Element } {
  const i = Math.floor(mod(6 * stem - 5 * branch, 60) / 2);
  return { name: NAYIN_VI[i], element: HAN_ELEMENT[NAYIN_ELEMENTS[i]] };
}

const JU_ELEMENT: Record<number, Element> = { 2: 'thuy', 3: 'moc', 4: 'kim', 5: 'tho', 6: 'hoa' };
const CYCLE: Element[] = ['moc', 'hoa', 'tho', 'kim', 'thuy']; // mỗi hành sinh hành kế tiếp
/** Quan hệ Mệnh – Cục, ví dụ "Cục Hỏa sinh Mệnh Thổ". */
export function menhCuc(menh: Element, ju: number): string {
  const cuc = JU_ELEMENT[ju];
  if (!cuc) return '';
  const m = `Mệnh ${ELEMENT_VI[menh]}`, c = `Cục ${ELEMENT_VI[cuc]}`;
  switch (mod(CYCLE.indexOf(cuc) - CYCLE.indexOf(menh), 5)) {
    case 0: return `${m} và ${c} bình hòa`;
    case 1: return `${m} sinh ${c}`;
    case 2: return `${m} khắc ${c}`;
    case 3: return `${c} khắc ${m}`;
    default: return `${c} sinh ${m}`;
  }
}

const TRANG_SINH = ['Tràng Sinh', 'Mộc Dục', 'Quan Đới', 'Lâm Quan', 'Đế Vượng', 'Suy', 'Bệnh', 'Tử', 'Mộ', 'Tuyệt', 'Thai', 'Dưỡng'];
const TRANG_SINH_START: Record<number, number> = { 2: 8, 3: 11, 4: 5, 5: 8, 6: 2 };
/** Vòng Tràng Sinh: khởi theo cục; dương nam âm nữ đi thuận, âm nam dương nữ đi nghịch. */
export function trangSinh(ju: number, yearStem: number, gender: 'male' | 'female', branch: number): string {
  const d = branch - (TRANG_SINH_START[ju] ?? 0);
  return TRANG_SINH[mod(boshiReverse(yearStem, gender) ? -d : d, 12)];
}

const PALACE_SHORT = ['MỆNH', 'HUYNH', 'PHỐI', 'TỬ', 'TÀI', 'TẬT', 'DI', 'NÔ', 'QUAN', 'ĐIỀN', 'PHÚC', 'PHỤ'];
/** Khi cung Mệnh của một vận nằm ở `ming` thì địa chi `branch` là cung gì của vận đó. */
export const periodPalace = (ming: number, branch: number): string => PALACE_SHORT[mod(ming - branch, 12)];

export const yearStem = (year: number): number => mod(year - 4, 10);
export const yearBranch = (year: number): number => mod(year - 4, 12);

/** Tứ hóa theo thiên can: tên sao → 禄/权/科/忌. */
export function siHuaOf(stem: number): Record<string, string> {
  const s = SI_HUA_TABLE[stem];
  return s ? { [s[0]]: '禄', [s[1]]: '权', [s[2]]: '科', [s[3]]: '忌' } : {};
}

/** Tam phương tứ chính: bản cung, đối cung, hai cung tam hợp. */
export const tamPhuong = (b: number): [number, number, number, number] => [b, (b + 6) % 12, (b + 4) % 12, (b + 8) % 12];

export interface Period {
  view: PeriodView;
  /** Chỉ số đại vận đang xem, -1 nếu chưa vào đại vận nào. */
  decade: number;
  year: number;
}
/** Can dùng để phi tứ hóa, và địa chi làm cung Mệnh, của vận đang xem. */
export function periodInfo(chart: ZiweiChart, p: Period) {
  const dx = chart.daXians[p.decade];
  const decadeBranch = p.view !== 'natal' && dx ? dx.palaceBranch : null;
  const yearMing = p.view === 'year' ? yearBranch(p.year) : null;
  const stem = p.view === 'year'
    ? yearStem(p.year)
    : p.view === 'decade' && dx
    ? chart.palaces.find(x => x.branch === dx.palaceBranch)?.stem ?? null
    : null;
  return { decadeBranch, yearMing, stem, siHua: stem === null ? {} : siHuaOf(stem) };
}

export const MAJOR_STAR_NOTE: Record<string, string> = {
  紫微: 'Sao đế vương: uy tín, khả năng lãnh đạo, tự trọng cao.',
  天机: 'Sao mưu trí: nhanh nhạy, giỏi tính toán, hay thay đổi.',
  太阳: 'Mặt trời: danh tiếng, rộng rãi, lo cho người khác.',
  武曲: 'Sao tài chính: cương quyết, thực tế, giỏi làm ra tiền.',
  天同: 'Sao phúc: hiền hòa, thích an nhàn, được lòng người.',
  廉贞: 'Vừa kỷ luật vừa đào hoa: sắc sảo, nguyên tắc, nhiều cảm xúc.',
  天府: 'Kho của: vững vàng, biết giữ gìn, quản lý tốt.',
  太阴: 'Mặt trăng: tinh tế, giàu tình cảm, duyên với nhà đất.',
  贪狼: 'Sao ham muốn: đa tài, giỏi giao tiếp, thích trải nghiệm.',
  巨门: 'Sao ăn nói: biện luận tốt, đa nghi, dễ vướng thị phi.',
  天相: 'Ấn tín: công bằng, chu đáo, hợp vai trò phò tá.',
  天梁: 'Sao che chở: chín chắn, thích giúp người, gặp dữ hóa lành.',
  七杀: 'Tướng xông trận: quyết liệt, độc lập, chịu áp lực giỏi.',
  破军: 'Phá cũ dựng mới: táo bạo, nhiều biến động, thích khai phá.',
};

export const PALACE_NOTE: Record<string, string> = {
  命: 'Con người, tính cách và hướng đi chung của cả đời.',
  兄弟: 'Anh chị em, bạn thân và người hùn hạp.',
  夫妻: 'Tình cảm, hôn nhân và người phối ngẫu.',
  子女: 'Con cái, học trò và cấp dưới thân cận.',
  财帛: 'Cách kiếm tiền, giữ tiền và tiêu tiền.',
  疾厄: 'Sức khỏe, thể chất và những chỗ dễ đau ốm.',
  迁移: 'Việc đi xa, môi trường bên ngoài và cách người khác nhìn bạn.',
  仆役: 'Bạn bè, đồng nghiệp và các mối quan hệ xã hội.',
  官禄: 'Công việc, học hành và đường sự nghiệp.',
  田宅: 'Nhà cửa, đất đai và nếp sống gia đình.',
  福德: 'Đời sống tinh thần, sở thích và phúc phần.',
  父母: 'Cha mẹ, cấp trên và giấy tờ, học vấn.',
};
export const palaceKey = (name: string): string => name.replace(/宫$/, '').replace(/^(交友|奴仆)$/, '仆役');
