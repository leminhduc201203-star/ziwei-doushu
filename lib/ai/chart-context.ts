/**
 * Chuyển lá số (ZiweiChart) thành văn bản để đưa cho mô hình AI.
 *
 * Lá số do trình duyệt gửi lên nên coi là dữ liệu không tin cậy: chỉ đọc các trường
 * đã biết, ép kiểu, cắt độ dài, và không bao giờ chèn nguyên chuỗi tự do dài vào prompt.
 * Mỗi tên sao/cung ghi cả âm Hán-Việt lẫn chữ Hán, để mô hình đối chiếu được với tài liệu gốc.
 */
import type { ZiweiChart, Palace, Star } from '@/lib/ziwei/types';
import { detectPatterns } from '@/lib/ziwei/patterns';
import { getLiuNianSiHua } from '@/lib/ziwei/sihua';
import { vi, palaceVi, ganzhiVi, BRANCHES_VI } from '@/lib/i18n/vi';

const HAN = /^[一-鿿]{1,6}$/;

/** Chỉ nhận tên thuật ngữ chữ Hán ngắn (tên sao, tên cung); chuỗi lạ bị bỏ. */
function term(s: unknown): string {
  if (typeof s !== 'string' || !HAN.test(s)) return '';
  const v = vi(s);
  return v === s ? s : `${v} (${s})`;
}

function int(n: unknown, min: number, max: number): number | null {
  return typeof n === 'number' && Number.isInteger(n) && n >= min && n <= max ? n : null;
}

const SIHUA_VI: Record<string, string> = { 禄: 'Hóa Lộc', 权: 'Hóa Quyền', 科: 'Hóa Khoa', 忌: 'Hóa Kỵ' };
const TYPE_VI: Record<string, string> = { major: 'chính tinh', lucky: 'cát tinh', sha: 'sát tinh', minor: 'tạp diệu' };

function starText(s: Star): string {
  const name = term(s?.name);
  if (!name) return '';
  const parts = [name];
  if (typeof s.brightnessRaw === 'string' && HAN.test(s.brightnessRaw)) parts.push(`[${vi(s.brightnessRaw)}]`);
  if (typeof s.siHua === 'string' && SIHUA_VI[s.siHua]) parts.push(`sinh niên ${SIHUA_VI[s.siHua]}`);
  return parts.join(' ');
}

function palaceText(p: Palace): string {
  const branch = int(p?.branch, 0, 11);
  const stem = int(p?.stem, 0, 9);
  const name = typeof p?.name === 'string' && HAN.test(p.name) ? `Cung ${palaceVi(p.name)} (${p.name})` : 'Cung ?';
  const head = [name, branch !== null && stem !== null ? `tại ${ganzhiVi(stem, branch)}` : ''];
  if (p.isMingGong) head.push('[cung Mệnh]');
  if (p.isShenGong) head.push('[cung Thân cư tại đây]');
  if (Array.isArray(p.daXianAge) && p.daXianAge.length === 2) {
    const [a, b] = p.daXianAge.map(n => int(n, 0, 200));
    if (a !== null && b !== null) head.push(`đại hạn ${a}–${b} tuổi`);
  }
  if (p.isCurrentDaXian) head.push('[ĐẠI HẠN HIỆN TẠI]');

  const stars = Array.isArray(p.stars) ? p.stars.slice(0, 40) : [];
  const groups: string[] = [];
  for (const type of ['major', 'lucky', 'sha', 'minor'] as const) {
    const list = stars.filter(s => s?.type === type).map(starText).filter(Boolean);
    if (list.length) groups.push(`  ${TYPE_VI[type]}: ${list.join(', ')}`);
  }
  if (!stars.some(s => s?.type === 'major')) {
    const borrowed = Array.isArray(p.borrowedStars) ? p.borrowedStars.map(term).filter(Boolean) : [];
    groups.push(`  vô chính diệu${borrowed.length ? `, mượn sao cung đối: ${borrowed.join(', ')}` : ''}`);
  }
  if (Array.isArray(p.selfSihua) && p.selfSihua.length) {
    const self = p.selfSihua
      .map(x => (SIHUA_VI[x?.siHua] && term(x?.starName) ? `${term(x.starName)} tự ${SIHUA_VI[x.siHua]}` : ''))
      .filter(Boolean);
    if (self.length) groups.push(`  tự hóa (can cung): ${self.join(', ')}`);
  }
  return [head.filter(Boolean).join(' · '), ...groups].join('\n');
}

/** Mô tả đầy đủ một lá số, dùng làm ngữ cảnh cho mô hình. */
export function chartToText(chart: ZiweiChart, label = 'LÁ SỐ'): string {
  const b = chart?.birthInfo ?? ({} as ZiweiChart['birthInfo']);
  const l = chart?.lunarInfo ?? ({} as ZiweiChart['lunarInfo']);
  const lines: string[] = [`=== ${label} ===`];

  const gender = b.gender === 'female' ? 'Nữ' : 'Nam';
  const y = int(b.year, 1800, 2200), m = int(b.month, 1, 12), d = int(b.day, 1, 31);
  const hour = int(b.hour, 0, 11);
  lines.push(`Giới tính: ${gender}${chart?.yinYangGender ? ` (${term(chart.yinYangGender)})` : ''}`);
  if (y && m && d) lines.push(`Ngày sinh dương lịch (ngày dùng để an sao): ${d}/${m}/${y}`);
  if (hour !== null) lines.push(`Giờ sinh: giờ ${BRANCHES_VI[hour]}`);
  const ly = int(l.lunarYear, 1800, 2200), lm = int(Math.abs(Number(l.lunarMonth)), 1, 12), ld = int(l.lunarDay, 1, 30);
  const ys = int(l.yearStem, 0, 9), yb = int(l.yearBranch, 0, 11);
  if (ly && lm && ld) lines.push(`Âm lịch: ngày ${ld} tháng ${lm}${l.isLeapMonth ? ' (nhuận)' : ''} năm ${ly}${ys !== null && yb !== null ? ` (${ganzhiVi(ys, yb)})` : ''}`);
  if (Array.isArray(l.fourPillars) && l.fourPillars.every(p => typeof p === 'string' && /^[一-鿿]{2}$/.test(p))) {
    lines.push(`Tứ trụ: ${l.fourPillars.map(p => vi(p)).join(' | ')}`);
  }
  if (typeof chart?.wuxingJuName === 'string') lines.push(`Ngũ hành cục: ${term(chart.wuxingJuName)}`);
  if (chart?.mingZhu) lines.push(`Mệnh chủ: ${term(chart.mingZhu)}`);
  if (chart?.shenZhu) lines.push(`Thân chủ: ${term(chart.shenZhu)}`);
  const mg = int(chart?.mingGongBranch, 0, 11), sg = int(chart?.shenGongBranch, 0, 11);
  if (mg !== null) lines.push(`Cung Mệnh tại ${BRANCHES_VI[mg]}; cung Thân tại ${sg !== null ? BRANCHES_VI[sg] : '?'}`);
  const age = int(chart?.currentAge, 0, 200);
  if (age !== null) lines.push(`Tuổi mụ hiện tại: ${age}`);

  const dx = Array.isArray(chart?.daXians) ? chart.daXians[chart.currentDaXianIndex] : undefined;
  if (dx) {
    lines.push(`Đại hạn hiện tại: ${int(dx.startAge, 0, 200)}–${int(dx.endAge, 0, 200)} tuổi, tại ${term(dx.palaceName)}`);
    if (dx.siHua) {
      const s = dx.siHua;
      lines.push(`Tứ Hóa đại hạn: ${[`${term(s.lu)} Hóa Lộc`, `${term(s.quan)} Hóa Quyền`, `${term(s.ke)} Hóa Khoa`, `${term(s.ji)} Hóa Kỵ`].join(', ')}`);
    }
  }
  const thisYear = new Date().getFullYear();
  const ln = getLiuNianSiHua(thisYear);
  lines.push(`Lưu niên ${thisYear} (can ${vi(ln.stemName)}): ${term(ln.transforms['禄'])} Hóa Lộc, ${term(ln.transforms['权'])} Hóa Quyền, ${term(ln.transforms['科'])} Hóa Khoa, ${term(ln.transforms['忌'])} Hóa Kỵ`);

  lines.push('', '--- 12 cung ---');
  const palaces = Array.isArray(chart?.palaces) ? chart.palaces.slice(0, 12) : [];
  for (const p of palaces) lines.push(palaceText(p));

  try {
    const patterns = detectPatterns(chart).slice(0, 20);
    if (patterns.length) {
      lines.push('', '--- Cách cục do bộ máy an sao phát hiện (mô tả gốc chữ Hán) ---');
      const LEVEL: Record<string, string> = { excellent: 'rất tốt', good: 'tốt', neutral: 'trung tính', caution: 'cần lưu ý' };
      for (const pt of patterns) {
        lines.push(`- ${vi(pt.name)} (${pt.name}) [${LEVEL[pt.level] ?? pt.level}]: ${String(pt.description).slice(0, 300)}`);
      }
    }
  } catch {
    // Lá số gửi lên thiếu trường: bỏ qua phần cách cục, phần còn lại vẫn dùng được.
  }
  return lines.join('\n');
}
