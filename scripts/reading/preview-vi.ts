/** Xem thử bản tiếng Việt của một lá số: npx tsx scripts/reading/preview-vi.ts <file năm.zst> <khóa> [chủ đề] */
import fs from 'node:fs';
import { findLine } from '../../lib/reading/dataset';
import { translateText } from '../../lib/reading/template';
import table from '../../lib/reading/vi-table.json';

const [file, key, topic = 'overview'] = process.argv.slice(2);
findLine(fs.readFileSync(file), key).then(line => {
  const o = JSON.parse(line!);
  const r = translateText(o.c[topic], table as Record<string, string>);
  console.log(r.text);
  console.log(`\n— đã dịch ${r.done}/${r.total} đoạn`);
});
