/**
 * Tách một đoạn luận giải (tiếng Trung) thành "câu khung" + các giá trị thay đổi
 * (tên sao, tên cung, Tứ Hóa, con số, danh sách sao), để dịch câu khung một lần
 * rồi dùng lại cho mọi lá số.
 *
 *   「你的夫妻宫除主星「天府」外还同坐：左辅、右弼。」
 *   → khung  「你的⟨T⟩除主星「⟨T⟩」外还同坐：⟨L⟩。」
 *   → giá trị [夫妻宫, 天府, [左辅, 右弼]]
 *
 * Bản dịch của khung dùng {1}, {2}… theo thứ tự giá trị, ví dụ
 *   「Ngoài chính tinh 「{2}」, cung {1} của bạn còn có: {3}.」
 *
 * Module này được dùng ở cả script gom câu khung lẫn máy chủ: đổi quy tắc tách
 * thì phải gom và dịch lại (khóa sẽ khác).
 */
import { VI_TERMS, VI_SINGLE, vi } from '@/lib/i18n/vi';

/** Từ vừa là tên sao vừa là từ thường trong văn xuôi: không tách khi đứng một mình. */
const AMBIGUOUS = new Set([
  // tên cung không có chữ 宫 (父母 = cha mẹ, 子女 = con cái…)
  '兄弟', '夫妻', '子女', '财帛', '疾厄', '迁移', '交友', '仆役', '官禄', '田宅', '福德', '父母',
  // thời gian, khái niệm chung
  '大限', '流年', '小限', '本命', '命盘', '空宫', '三方四正', '对宫', '命主', '身主', '五行局', '自化',
  // tạp diệu, thần sát trùng từ thường
  '天才', '天空', '将军', '博士', '天使', '官府', '力士', '喜神', '青龙', '白虎', '天德', '月德',
  '龙德', '空亡', '病符', '小耗', '大耗', '天福', '天官', '天哭', '天虚', '天寿', '天月', '天伤',
  '息神', '亡神', '将星', '指背', '晦气', '丧门', '吊客', '官符', '岁建', '岁破', '劫杀', '劫煞',
  '灾煞', '天煞', '月煞', '奏书', '伏兵', '飞廉', '蜚廉', '华盖', '解神', '天巫', '天厨', '年解',
]);

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ALL_TERMS = Object.keys(VI_TERMS).filter(t => t.length >= 2).sort((a, b) => b.length - a.length);
const SINGLE_TERMS = ALL_TERMS.filter(t => !AMBIGUOUS.has(t));

const BRIGHT = '(?:\\[[庙旺得利平不闲陷]+\\])?';
const ANY = `(?:${ALL_TERMS.map(escape).join('|')})${BRIGHT}`;
const ONE = `(?:${SINGLE_TERMS.map(escape).join('|')})${BRIGHT}`;
/** Danh sách ≥ 2 thuật ngữ ngăn bởi 、 hoặc dấu phẩy. */
const LIST = `${ANY}(?:\\s*[、，,]\\s*${ANY})+`;
const TOKEN_RE = new RegExp(`(${LIST})|(${ONE})|(\\d+(?:\\.\\d+)?)`, 'g');
const ITEM_RE = new RegExp(ANY, 'g');

export type Slot =
  | { kind: 'T'; value: string }
  | { kind: 'N'; value: string }
  | { kind: 'L'; value: string[] };

export interface Split {
  /** Khung với ⟨T⟩ ⟨N⟩ ⟨L⟩ */
  frame: string;
  slots: Slot[];
}

const MARK = { T: '⟨T⟩', N: '⟨N⟩', L: '⟨L⟩' } as const;

export function splitTemplate(paragraph: string): Split {
  const slots: Slot[] = [];
  const frame = paragraph.replace(TOKEN_RE, (m, list: string | undefined, one: string | undefined) => {
    if (list) {
      slots.push({ kind: 'L', value: list.match(ITEM_RE) ?? [list] });
      return MARK.L;
    }
    if (one) { slots.push({ kind: 'T', value: one }); return MARK.T; }
    slots.push({ kind: 'N', value: m });
    return MARK.N;
  });
  return { frame, slots };
}

/** Khóa ngắn của một khung (FNV-1a 52 bit, base36). */
export function frameKey(frame: string): string {
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < frame.length; i++) {
    const c = frame.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ c, 0x5bd1e995) >>> 0;
  }
  return (h1 >>> 0).toString(36) + (h2 & 0xfffff).toString(36);
}

/** Khung kèm số thứ tự để đưa cho người dịch: ⟨T⟩ → {1}… */
export function numberedFrame(frame: string): string {
  let i = 0;
  return frame.replace(/⟨[TNL]⟩/g, () => `{${++i}}`);
}

/** Tên Hán-Việt của một thuật ngữ, kèm độ sáng nếu có: 天府[旺] → Thiên Phủ (Vượng). */
export function termVi(term: string): string {
  const m = term.match(/^(.+?)(?:\[([^\]]+)\])?$/)!;
  const name = vi(m[1]);
  if (!m[2]) return name;
  const bright = [...m[2]].map(ch => VI_SINGLE[ch] ?? ch).join(' ');
  return `${name} (${bright})`;
}

export function slotVi(slot: Slot): string {
  if (slot.kind === 'N') return slot.value;
  if (slot.kind === 'T') return termVi(slot.value);
  return slot.value.map(termVi).join(', ');
}

/** Ghép bản dịch của khung với giá trị: {n} → giá trị thứ n (đã đổi sang Hán-Việt). */
export function fillTranslation(translated: string, slots: Slot[]): string {
  return translated.replace(/\{(\d+)\}/g, (m, n: string) => {
    const s = slots[Number(n) - 1];
    return s ? slotVi(s) : m;
  });
}

const CJK = /[㐀-鿿]/;

/**
 * Dịch một đoạn văn bằng bảng bản dịch. Trả về null nếu chưa có bản dịch
 * (đoạn không có chữ Hán thì trả nguyên văn).
 */
export function translateParagraph(paragraph: string, table: Record<string, string>): string | null {
  if (!CJK.test(paragraph)) return paragraph;
  const { frame, slots } = splitTemplate(paragraph);
  const t = table[frameKey(frame)];
  return t === undefined ? null : fillTranslation(t, slots);
}

/**
 * Dịch cả một chủ đề (Markdown nhiều đoạn, ngăn bởi dòng trống).
 * Đoạn chưa có bản dịch giữ nguyên tiếng Trung. Trả về số đoạn đã dịch / tổng số đoạn.
 */
export function translateText(text: string, table: Record<string, string>): { text: string; done: number; total: number } {
  let done = 0, total = 0;
  const out = text.split('\n').map(line => {
    if (!line.trim()) return line;
    total++;
    const t = translateParagraph(line, table);
    if (t === null) return line;
    done++;
    return t;
  });
  return { text: out.join('\n'), done, total };
}
