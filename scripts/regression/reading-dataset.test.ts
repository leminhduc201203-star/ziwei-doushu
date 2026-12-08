import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import {
  datasetKey, findLine, lookupReading, validateLookup, DatasetRangeError, TOPIC_KEYS,
} from '../../lib/reading/dataset';
import { splitSections } from '../../lib/reading/client';

// Dữ liệu giả theo đúng định dạng year-YYYY.jsonl.zst của bộ dữ liệu v4.0.
function record(k: string, ms: string | null, fill: string) {
  const c = Object.fromEntries(TOPIC_KEYS.map(t => [t, `**【${t}】**\n\n${fill}"引号"\n\n第二段`]));
  return JSON.stringify({ k, y: 1990, m: 1, d: 1, h: 0, g: 'male', ms, t: {}, c });
}

async function main() {
  // Khóa có đệm số 0 giống bộ dữ liệu.
  assert.equal(datasetKey({ year: 1990, month: 1, day: 5, hour: 11, gender: 'female' }), '1990-01-05-11-female');

  // Kiểm tra đầu vào.
  assert.throws(() => validateLookup({ year: 1990, month: 2, day: 30, hour: 0, gender: 'male' }), RangeError);
  assert.throws(() => validateLookup({ year: 1990, month: 1, day: 1, hour: 12, gender: 'male' }), RangeError);
  assert.throws(() => validateLookup({ year: 1990, month: 1, day: 1, hour: 0, gender: 'x' }), RangeError);
  assert.throws(() => validateLookup({ year: 1949, month: 1, day: 1, hour: 0, gender: 'male' }), DatasetRangeError);
  assert.deepEqual(validateLookup({ year: '2024', month: '2', day: '29', hour: '3', gender: 'female' }),
    { year: 2024, month: 2, day: 29, hour: 3, gender: 'female' });

  // Nhiều dòng dài để luồng giải nén chia thành nhiều khối: khóa và dòng sẽ vắt qua ranh giới khối.
  const long = '长'.repeat(30000);
  const keys: string[] = [];
  const lines: string[] = [];
  for (let d = 1; d <= 6; d++) for (let h = 0; h < 12; h++) for (const g of ['male', 'female']) {
    const k = datasetKey({ year: 1990, month: 1, day: d, hour: h, gender: g as 'male' | 'female' });
    keys.push(k);
    lines.push(record(k, h % 2 ? '紫微' : null, `${k}${long}`));
  }
  const compressed = zlib.zstdCompressSync(Buffer.from(lines.join('\n') + '\n'));

  for (const k of [keys[0], keys[37], keys[keys.length - 1]]) {
    const line = await findLine(compressed, k);
    assert.ok(line, `phải tìm thấy ${k}`);
    const o = JSON.parse(line!);
    assert.equal(o.k, k);
    assert.ok(o.c.love.includes(k + long), 'phải lấy đủ cả dòng');
  }
  assert.equal(await findLine(compressed, '1990-01-07-0-male'), null);

  // lookupReading với fetch giả.
  let calls = 0;
  const fakeFetch = (async (url: string) => {
    calls++;
    assert.match(String(url), /\/year-1990\.jsonl\.zst$/);
    return new Response(compressed);
  }) as unknown as typeof fetch;
  const r = await lookupReading({ year: 1990, month: 1, day: 3, hour: 1, gender: 'female' }, fakeFetch);
  assert.equal(r?.k, '1990-01-03-1-female');
  assert.equal(r?.ms, '紫微');
  assert.deepEqual(Object.keys(r!.c), [...TOPIC_KEYS]);
  await lookupReading({ year: 1990, month: 1, day: 4, hour: 0, gender: 'male' }, fakeFetch);
  assert.equal(calls, 1, 'file của một năm chỉ tải một lần');

  // Tách mục.
  const sections = splitSections('开场白\n\n**【命格总览】**\n\n第一段\n\n- 第二段\n\n**【一句话定调】**\n\n结论');
  assert.deepEqual(sections, [
    { title: '', paragraphs: ['开场白'] },
    { title: '命格总览', paragraphs: ['第一段', '- 第二段'] },
    { title: '一句话定调', paragraphs: ['结论'] },
  ]);

  console.log('Reading dataset regression passed');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
