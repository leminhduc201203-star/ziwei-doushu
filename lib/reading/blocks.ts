/**
 * Chuyển Markdown của bộ dữ liệu luận giải thành các mục và khối dễ đọc cho trang lá số:
 * bỏ mục rỗng, đoạn lặp, đường kẻ; tách ghi chú hiệu khám ra khỏi câu chính.
 */
export type BlockKind = 'p' | 'sub' | 'item' | 'quote' | 'cite' | 'note';
export interface Block {
  kind: BlockKind;
  text: string;
  /** Ghi chú hiệu khám bản khắc, chỉ hiện khi người đọc mở ra */
  remark?: string;
}
export interface ReadingSection {
  title: string;
  blocks: Block[];
  /** Mục trích dẫn, căn cứ: mặc định đóng */
  reference: boolean;
}

const cleanTitle = (s: string) =>
  s.replace(/[⚙⚠✦◇⭐\uFE0F]/gu, '').replace(/\s*\([^)]*\)\s*$/, '').replace(/^[【\s]+|[】\s]+$/g, '').replace(/】|【/g, '').trim();

/** Ngoặc kiểu Trung trong câu → dấu ngoặc quen dùng. */
const viPunct = (s: string) =>
  s.replace(/\s*【\s*/g, ' “').replace(/\s*】/g, '”').replace(/〔/g, '(').replace(/〕(?=[^\s.,;:)])/g, ') ').replace(/〕/g, ')')
    .replace(/^ /, '').replace(/([(“]) “/g, '$1“');

const plain = (s: string) => s.replace(/\*\*/g, '').trim();

function toBlock(line: string): Block | null {
  if (/^-{3,}$/.test(line) || !plain(line)) return null;
  let m: RegExpMatchArray | null;
  if ((m = line.match(/^#{3,}\s*(.+)$/))) return { kind: 'sub', text: cleanTitle(m[1]) };
  if ((m = line.match(/^▍\s*(.+)$/))) return { kind: 'sub', text: plain(m[1]) };
  if ((m = line.match(/^\*\*([^*]+)\*\*:?$/))) return { kind: 'sub', text: m[1] };
  if ((m = line.match(/^>\s*(.+)$/))) return { kind: 'quote', text: m[1] };
  if (/^〔Nghĩa từ〕/.test(line)) return { kind: 'note', text: line.replace(/^〔Nghĩa từ〕\s*/, 'Nghĩa từ: ') };
  if ((m = line.match(/^\*([^*].*[^*])\*$/))) return { kind: 'note', text: m[1] };
  if ((m = line.match(/^·\s*(.+)$/))) {
    const i = m[1].search(/\(★ ?hiệu khám/);
    if (i > 0) return { kind: 'cite', text: m[1].slice(0, i).trim(), remark: m[1].slice(i).replace(/^\(★ ?/, '').replace(/\)$/, '') };
    return { kind: 'cite', text: m[1] };
  }
  if ((m = line.match(/^(?:[✦◇⭐◆▶▸•]\uFE0F?|[-*])\s+(.+)$/u))) return { kind: 'item', text: m[1] };
  return { kind: 'p', text: line };
}

export function readingSections(text: string): ReadingSection[] {
  const sections: ReadingSection[] = [];
  const seen = new Set<string>();
  let cur: ReadingSection = { title: '', blocks: [], reference: false };
  const flush = () => {
    // Tiêu đề phụ không có nội dung theo sau thì bỏ.
    cur.blocks = cur.blocks.filter((b, i, all) => b.kind !== 'sub' || (all[i + 1] && all[i + 1].kind !== 'sub'));
    if (cur.blocks.length) sections.push(cur);
  };
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const head = line.match(/^\*\*【(.+)】\*\*$/) ?? line.match(/^#{1,2}\s+(.+)$/);
    if (head) {
      flush();
      const title = cleanTitle(head[1]);
      cur = { title, blocks: [], reference: /Xuất xứ|Căn cứ/.test(title) };
      continue;
    }
    const block = toBlock(line);
    if (!block) continue;
    block.text = viPunct(block.text);
    if (block.remark) block.remark = viPunct(block.remark);
    if (block.kind !== 'sub') {
      const id = plain(block.text);
      if (seen.has(id)) continue;
      seen.add(id);
    }
    cur.blocks.push(block);
  }
  flush();
  return sections;
}

/** Câu mở đầu của mục, để người đọc biết bên trong có gì khi mục đang đóng. */
export function sectionPreview(s: ReadingSection): string {
  const b = s.blocks.find(x => x.kind !== 'sub' && x.kind !== 'note') ?? s.blocks[0];
  const t = plain(b.text);
  return t.length > 110 ? `${t.slice(0, 110).replace(/\s+\S*$/, '')}…` : t;
}
