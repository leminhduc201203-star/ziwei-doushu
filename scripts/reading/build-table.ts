/**
 * Gộp các đợt dịch data/reading-vi/*.json thành lib/reading/vi-table.json và kiểm tra:
 * mỗi bản dịch phải giữ đủ các chỗ trống {1}…{n} của câu khung.
 *
 *   npx tsx scripts/reading/build-table.ts [templates.json]
 *
 * Có templates.json thì báo thêm tỷ lệ phủ (tính theo số lần câu xuất hiện).
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = path.join(__dirname, '../..');
const dataDir = path.join(root, 'data/reading-vi');
const outFile = path.join(root, 'lib/reading/vi-table.json');
const versionFile = path.join(root, 'lib/reading/vi-table-version.ts');
const tplFile = process.argv[2];
const quiet = process.argv.includes('--quiet');

const table: Record<string, string> = {};
for (const f of fs.readdirSync(dataDir).filter(f => f.endsWith('.json')).sort()) {
  Object.assign(table, JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8')));
}

let problems = 0;
if (tplFile) {
  const entries = JSON.parse(fs.readFileSync(tplFile, 'utf8')) as { key: string; frame: string; refs: number }[];
  let total = 0, covered = 0;
  for (const e of entries) {
    total += e.refs;
    const t = table[e.key];
    if (t === undefined) continue;
    covered += e.refs;
    const need = new Set(e.frame.match(/\{\d+\}/g) ?? []);
    const have = new Set(t.match(/\{\d+\}/g) ?? []);
    const extra = [...have].filter(x => !need.has(x));
    const missing = [...need].filter(x => !have.has(x));
    if (extra.length) {
      problems++;
      console.log(`LỖI chỗ trống không có trong câu gốc ${e.key}: ${extra.join(' ')}\n  ${e.frame}\n  ${t}`);
    } else if (missing.length && !quiet) {
      console.log(`(cảnh báo) bỏ chỗ trống ${missing.join(' ')} ở ${e.key}: ${e.frame.slice(0, 80)}`);
    }
    if (/[㐀-鿿]{4,}/.test(t.replace(/【[^】]*】|《[^》]*》|「[^」]*」/g, ''))) {
      console.log(`Còn chữ Hán ${e.key}: ${t.slice(0, 120)}`);
    }
  }
  console.log(`Đã dịch ${Object.keys(table).length}/${entries.length} câu khung, phủ ${(100 * covered / total).toFixed(1)}% nội dung`);
}

const json = JSON.stringify(table);
fs.writeFileSync(outFile, json);
const version = crypto.createHash('sha1').update(json).digest('hex').slice(0, 10);
fs.writeFileSync(versionFile, `// Tự sinh bởi scripts/reading/build-table.ts — không sửa tay.\nexport const VI_TABLE_VERSION = '${version}';\n`);
console.log(`Ghi ${outFile} (${(json.length / 1024).toFixed(0)} KB), phiên bản ${version}`);
if (problems) process.exitCode = 1;
