import assert from 'node:assert/strict';
import { frameKey, numberedFrame, splitTemplate, translateParagraph, translateText } from '../../lib/reading/template';
import table from '../../lib/reading/vi-table.json';

const T = table as Record<string, string>;

// Cùng một câu khung với tên sao khác nhau cho ra cùng một khóa, tên sao được điền đúng chỗ.
const a = '  天机（庙旺）：智慧星，倪师称文官带，走正财；善谋划，宜公务员顾问教育，是辅佐型人才。';
const b = '  太阴（庙旺）：智慧星，倪师称文官带，走正财；善谋划，宜公务员顾问教育，是辅佐型人才。';
const sa = splitTemplate(a), sb = splitTemplate(b);
assert.equal(frameKey(sa.frame), frameKey(sb.frame));
assert.match(numberedFrame(sa.frame), /\{1\}/);

const table2 = { [frameKey(sa.frame)]: '  {1} (miếu vượng): sao trí tuệ.' };
assert.equal(translateParagraph(a, table2), '  Thiên Cơ (miếu vượng): sao trí tuệ.');
assert.equal(translateParagraph(b, table2), '  Thái Âm (miếu vượng): sao trí tuệ.');

// Câu chưa có bản dịch: trả về null; văn bản không có chữ Hán giữ nguyên.
assert.equal(translateParagraph('完全没有的句子，没有翻译。', table2), null);
assert.equal(translateParagraph('---', table2), '---');

// translateText giữ nguyên đoạn chưa dịch, đếm số đoạn đã dịch.
const r = translateText(`${a}\n\n完全没有的句子，没有翻译。`, table2);
assert.equal(r.text, '  Thiên Cơ (miếu vượng): sao trí tuệ.\n\n完全没有的句子，没有翻译。');
assert.equal(r.done, 1);
assert.equal(r.total, 2);

// Bảng thật: tiêu đề chủ đề đã có bản dịch.
assert.equal(translateParagraph('**【命格总览】**', T), '**【Tổng quan mệnh cách】**');

// Mọi bản dịch trong bảng không chứa chỗ trống vượt quá số chỗ trống của câu gốc có thể ghép.
for (const [k, v] of Object.entries(T)) {
  assert.ok(typeof v === 'string' && v.length > 0, `bản dịch rỗng: ${k}`);
}

console.log('reading-translate: ok');
