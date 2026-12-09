/**
 * Gom câu khung từ bộ dữ liệu v4.0 để dịch.
 *
 *   npx tsx scripts/reading/extract-templates.ts <thư mục tải file> <file kết quả.json> [năm đầu] [năm cuối]
 *
 * Tải year-YYYY.jsonl.zst (nếu chưa có trong thư mục), tách mọi đoạn văn thành câu khung
 * (lib/reading/template.ts) và đếm số lần xuất hiện. Kết quả: mảng
 *   { key, frame (đánh số {1}…), refs, years, sample (giá trị mẫu) }
 * xếp theo refs giảm dần. Chạy lại được: đọc file kết quả cũ và cộng dồn theo năm.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { splitTemplate, frameKey, numberedFrame, type Slot } from '../../lib/reading/template';
import { DEFAULT_BASE_URL, FIRST_YEAR, LAST_YEAR } from '../../lib/reading/dataset';

interface Entry { key: string; frame: string; refs: number; years: number[]; sample: string[] }

const [dir, outFile, fromArg, toArg] = process.argv.slice(2);
if (!dir || !outFile) {
  console.error('Cách dùng: extract-templates.ts <thư mục> <kết quả.json> [năm đầu] [năm cuối]');
  process.exit(1);
}
const from = Number(fromArg ?? FIRST_YEAR), to = Number(toArg ?? LAST_YEAR);

const entries = new Map<string, Entry>();
if (fs.existsSync(outFile)) for (const e of JSON.parse(fs.readFileSync(outFile, 'utf8')) as Entry[]) entries.set(e.key, e);

const sampleOf = (slots: Slot[]) => slots.map(s => (s.kind === 'L' ? s.value.join('、') : s.value));

async function ensureYear(year: number): Promise<string> {
  const f = path.join(dir, `year-${year}.jsonl.zst`);
  if (!fs.existsSync(f)) {
    const res = await fetch(`${DEFAULT_BASE_URL}/year-${year}.jsonl.zst`);
    if (!res.ok) throw new Error(`Tải năm ${year} thất bại: HTTP ${res.status}`);
    fs.writeFileSync(f, Buffer.from(await res.arrayBuffer()));
  }
  return f;
}

async function main() {
  fs.mkdirSync(dir, { recursive: true });
  for (let year = from; year <= to; year++) {
    if ([...entries.values()].some(e => e.years.includes(year))) { console.log(year, 'đã có, bỏ qua'); continue; }
    const t0 = Date.now();
    const f = await ensureYear(year);
    const raw = zlib.zstdDecompressSync(fs.readFileSync(f), {
      params: { [zlib.constants.ZSTD_d_windowLogMax]: 31 },
      maxOutputLength: 2 ** 31 - 1,
    });
    // Đếm đoạn văn trước, rồi mới tách khung cho từng đoạn khác nhau (ít hơn rất nhiều).
    const paras = new Map<string, number>();
    let pos = 0;
    while (pos < raw.length) {
      let e = raw.indexOf(10, pos);
      if (e < 0) e = raw.length;
      if (e > pos) {
        const o = JSON.parse(raw.toString('utf8', pos, e)) as { c: Record<string, string> };
        for (const v of Object.values(o.c)) {
          for (const line of v.split('\n')) if (line.trim()) paras.set(line, (paras.get(line) ?? 0) + 1);
        }
      }
      pos = e + 1;
    }
    let fresh = 0;
    for (const [p, n] of paras) {
      if (!/[㐀-鿿]/.test(p)) continue;
      const { frame, slots } = splitTemplate(p);
      const key = frameKey(frame);
      let entry = entries.get(key);
      if (!entry) {
        entry = { key, frame: numberedFrame(frame), refs: 0, years: [], sample: sampleOf(slots) };
        entries.set(key, entry);
        fresh++;
      }
      entry.refs += n;
      if (!entry.years.includes(year)) entry.years.push(year);
    }
    const sorted = [...entries.values()].sort((a, b) => b.refs - a.refs);
    fs.writeFileSync(outFile, JSON.stringify(sorted));
    console.log(year, `${paras.size} đoạn, ${fresh} khung mới, tổng ${entries.size} khung, ${Math.round((Date.now() - t0) / 1000)}s`);
  }
}

main().catch(err => { console.error(err); process.exitCode = 1; });
