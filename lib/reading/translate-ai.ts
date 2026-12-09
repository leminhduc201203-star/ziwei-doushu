/**
 * Dịch nốt các đoạn luận giải chưa có trong bảng dịch sẵn, bằng Gemini.
 * Kèm bảng thuật ngữ Hán-Việt (tên sao, cung…) lấy từ chính các đoạn cần dịch
 * để tên gọi khớp với phần đã dịch sẵn.
 */
import { geminiStringArray, hasGeminiKey } from '@/lib/ai/gemini';
import { splitTemplate, termVi, translateParagraph } from './template';

const CJK = /[㐀-鿿]/;

const SYSTEM = `Bạn dịch các đoạn luận giải Tử Vi Đẩu Số từ tiếng Trung sang tiếng Việt.
Quy tắc:
- Dịch đầy đủ, sát nghĩa, văn phong tự nhiên; không thêm, không bớt, không bình luận.
- Tên sao, cung, cách cục dùng âm Hán-Việt quen dùng ở Việt Nam. Dùng đúng bảng thuật ngữ được cung cấp.
- 倪师 → thầy Nghê; 倪海厦《天纪》→ Nghê Hải Hạ, “Thiên Kỷ”; 《全书》→ “Toàn Thư”; 三方四正 → tam phương tứ chính; 大限 → đại hạn; 流年 → lưu niên; 庙旺 → miếu vượng; 落陷 → hãm địa; 空宫 → vô chính diệu; 对宫 → cung đối diện; 煞星 → sát tinh; 吉星 → cát tinh; 主星 → chính tinh.
- Giữ nguyên định dạng Markdown và ký hiệu ở đầu dòng (**…**, 【】, ▸, ✦, ◇, ·, >, #, khoảng trắng đầu dòng), giữ số, giờ phút trích dẫn.
- Dấu ngoặc trích dẫn 「」 đổi thành “ ”.
- Trả về một mảng JSON các chuỗi, đúng số phần tử và đúng thứ tự các đoạn đầu vào.`;

/**
 * Gỡ chữ Hán Gemini đôi khi để sót, ví dụ “tước lộc v荣昌 (vinh xương)” → “tước lộc vinh xương”.
 * Chữ Hán đứng trước phần âm Hán-Việt trong ngoặc thì lấy phần trong ngoặc; còn lại thì bỏ.
 */
export function stripHan(s: string): string {
  return s
    .replace(/([A-Za-zÀ-ỹĐđ]*)[㐀-鿿]+\s*[(（]([^)）]*)[)）]/g, (_m, pre: string, viet: string) =>
      pre && !viet.toLowerCase().startsWith(pre.toLowerCase()) ? `${pre} ${viet}` : viet)
    .replace(/\s*[(（][㐀-鿿\s]+[)）]/g, '')
    .replace(/[㐀-鿿]+/g, '')
    .replace(/ {2,}/g, ' ');
}

/** Dịch các đoạn tiếng Trung; trả về mảng cùng độ dài. */
export async function translateWithGemini(paragraphs: string[]): Promise<string[]> {
  if (!paragraphs.length) return [];
  const glossary = new Map<string, string>();
  for (const p of paragraphs) {
    for (const s of splitTemplate(p).slots) {
      const items = s.kind === 'L' ? s.value : s.kind === 'T' ? [s.value] : [];
      for (const t of items) glossary.set(t.replace(/\[.*$/, ''), termVi(t.replace(/\[.*$/, '')));
    }
  }
  const user = [
    'Bảng thuật ngữ:',
    ...[...glossary].map(([zh, v]) => `${zh} = ${v}`),
    '',
    `Dịch ${paragraphs.length} đoạn sau (mảng JSON):`,
    JSON.stringify(paragraphs),
  ].join('\n');
  const out = await geminiStringArray(SYSTEM, user);
  if (out.length !== paragraphs.length) throw new Error('bad-length');
  return out.map(stripHan);
}

/**
 * Bản tiếng Việt đầy đủ của một chủ đề: dùng bảng dịch sẵn, phần còn thiếu nhờ Gemini.
 * complete = false nếu Gemini lỗi (khi đó các đoạn còn tiếng Trung bị bỏ đi).
 */
export async function translateTopicFull(
  text: string, table: Record<string, string>,
): Promise<{ text: string; complete: boolean; aiCount: number }> {
  const lines = text.split('\n');
  const out: (string | null)[] = lines.map(l => (l.trim() ? translateParagraph(l, table) : l));
  const missingIdx = out.flatMap((v, i) => (v === null ? [i] : []));
  let complete = true;
  if (missingIdx.length && !hasGeminiKey()) complete = false;
  else if (missingIdx.length) {
    // Chia nhỏ để mỗi lần gọi không quá dài.
    const chunks: number[][] = [];
    let cur: number[] = [], len = 0;
    for (const i of missingIdx) {
      if (cur.length && len + lines[i].length > 6000) { chunks.push(cur); cur = []; len = 0; }
      cur.push(i); len += lines[i].length;
    }
    if (cur.length) chunks.push(cur);
    const results = await Promise.allSettled(chunks.map(c => translateWithGemini(c.map(i => lines[i]))));
    results.forEach((r, k) => {
      if (r.status === 'fulfilled') chunks[k].forEach((i, j) => { out[i] = r.value[j]; });
      else { complete = false; console.error('[translate-ai]', r.reason); }
    });
  }
  // Không bao giờ hiển thị tiếng Trung: đoạn nào còn chữ Hán mà dịch lỗi thì bỏ.
  const final = out.map((v, i) => (v === null ? (CJK.test(lines[i]) ? '' : lines[i]) : v));
  return { text: final.join('\n').replace(/\n{3,}/g, '\n\n'), complete, aiCount: missingIdx.length };
}
