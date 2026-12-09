/**
 * Tạo đợt câu khung tiếp theo cần dịch (câu dùng nhiều nhất trước).
 *
 *   npx tsx scripts/reading/make-batch.ts <templates.json> <file đợt.txt> [số chữ tối đa]
 *
 * Bỏ qua câu đã có bản dịch trong data/reading-vi/*.json. Mỗi dòng của file đợt:
 *   khóa<TAB>câu khung (đánh số {1}…)<TAB>giá trị mẫu (nếu có)
 */
import fs from 'node:fs';
import path from 'node:path';

const [tplFile, outFile, budgetArg] = process.argv.slice(2);
const budget = Number(budgetArg ?? 12000);
const dataDir = path.join(__dirname, '../../data/reading-vi');

const done = new Set<string>();
if (fs.existsSync(dataDir)) {
  for (const f of fs.readdirSync(dataDir)) {
    if (f.endsWith('.json')) for (const k of Object.keys(JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8')))) done.add(k);
  }
}

const entries = JSON.parse(fs.readFileSync(tplFile, 'utf8')) as { key: string; frame: string; refs: number; sample: string[] }[];
// Ưu tiên câu chiếm nhiều chữ nhất trên toàn bộ lá số (số lần xuất hiện × độ dài).
entries.sort((a, b) => b.refs * b.frame.length - a.refs * a.frame.length);
const lines: string[] = [];
let used = 0;
for (const e of entries) {
  if (done.has(e.key)) continue;
  if (used > 0 && used + e.frame.length > budget) break;
  used += e.frame.length;
  const sample = e.sample.length ? e.sample.map((v, i) => `{${i + 1}}=${v}`).join('; ') : '';
  lines.push([e.key, e.frame.replace(/\t/g, ' '), sample].join('\t'));
}
fs.writeFileSync(outFile, lines.join('\n') + '\n');
const remaining = entries.filter(e => !done.has(e.key)).length - lines.length;
console.log(`${lines.length} câu (${used} chữ) → ${outFile}; còn ${remaining} câu chưa dịch sau đợt này`);
