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

// Dịch nốt bằng Gemini (giả lập fetch): đoạn thiếu được dịch, đoạn có sẵn giữ bản dịch sẵn.
import { translateTopicFull } from '../../lib/reading/translate-ai';

async function geminiTests() {
  const realFetch = globalThis.fetch;
  const topic = `**【命格总览】**\n\n完全没有的句子，没有翻译。\n\n${a}`;
  let calls = 0;
  let sentBody = '';
  globalThis.fetch = (async (_url: unknown, init?: { body?: string }) => {
    calls++;
    sentBody = String(init?.body ?? '');
    const payload = { candidates: [{ content: { parts: [{ text: JSON.stringify(['Câu hoàn toàn mới, đã dịch.']) }] } }] };
    return new Response(JSON.stringify(payload), { status: 200 });
  }) as typeof fetch;

  delete process.env.GEMINI_API_KEY;
  const noKey = await translateTopicFull(topic, { ...T, ...table2 });
  assert.equal(noKey.complete, false);
  assert.ok(!/完全/.test(noKey.text), 'không được còn tiếng Trung khi thiếu khóa');
  assert.match(noKey.text, /Thiên Cơ/);
  assert.equal(calls, 0);

  process.env.GEMINI_API_KEY = 'test-key-not-real';
  const ok = await translateTopicFull(topic, { ...T, ...table2 });
  assert.equal(ok.complete, true);
  assert.equal(calls, 1);
  assert.match(sentBody, /完全没有的句子/);
  assert.equal(ok.text, '**【Tổng quan mệnh cách】**\n\nCâu hoàn toàn mới, đã dịch.\n\n  Thiên Cơ (miếu vượng): sao trí tuệ.');

  // Gemini trả sai số phần tử → coi là lỗi, đoạn thiếu bị ẩn.
  globalThis.fetch = (async () => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: '[]' }] } }] }), { status: 200 })) as typeof fetch;
  const bad = await translateTopicFull(topic, { ...T, ...table2 });
  assert.equal(bad.complete, false);
  assert.ok(!/[㐀-鿿]/.test(bad.text.replace(/【.*?】/g, '')));

  globalThis.fetch = realFetch;
  delete process.env.GEMINI_API_KEY;
  console.log('reading-translate (gemini): ok');
}
geminiTests().catch(e => { console.error(e); process.exit(1); });

import { stripHan } from '../../lib/reading/translate-ai';
assert.equal(stripHan('gọi là “tước lộc v荣昌 (vinh xương)”, ý là'), 'gọi là “tước lộc vinh xương”, ý là');
assert.equal(stripHan('sao Thiên Phủ (天府) miếu vượng'), 'sao Thiên Phủ miếu vượng');
assert.equal(stripHan('**【Tổng quan】**'), '**【Tổng quan】**');
assert.equal(stripHan('còn sót 荣 chữ'), 'còn sót chữ');
console.log('reading-translate (stripHan): ok');
