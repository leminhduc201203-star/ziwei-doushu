/** Luận giải tiếng Việt: chủ đề nào cũng đủ điểm tốt, điểm chưa tốt, lời khuyên; ngắn gọn; không chữ Hán, không thuật ngữ khó. */
import assert from 'node:assert/strict';
import { generateChart } from '../../lib/ziwei/algorithm';
import { composeAll, LEVEL_LABEL, MAJOR_TEXT, palaceLevel, TOPICS } from '../../lib/reading/compose';
import { STAR_NATURE } from '../../lib/reading/content/reasons';
import { EXTRA_STARS } from '../../lib/reading/content/extras';

assert.equal(Object.keys(MAJOR_TEXT).length, 14);
for (const [star, topics] of Object.entries(MAJOR_TEXT)) {
  assert.equal(Object.keys(topics).length, 13, star);
  for (const triple of Object.values(topics)) for (const s of triple) assert.match(s, /^\S.{8,}\.$/, `${star}: ${s}`);
}

assert.deepEqual(Object.keys(STAR_NATURE).sort(), Object.keys(MAJOR_TEXT).sort());

const BANNED = /[\u3400-\u9fff]|Nghê|Trung Quốc|Thiên Kỷ|tam phương|tứ hóa|Nhận định cốt lõi|lời đoán|undefined/i;
const levels: Record<string, number> = { good: 0, even: 0, hard: 0 };
const seen = new Set<string>();
let max = 0, total = 0, n = 0;
for (let i = 0; i < 240; i++) {
  const chart = generateChart({ year: 1940 + (i * 7) % 85, month: 1 + i % 12, day: 1 + (i * 5) % 28, hour: (i * 5 + Math.floor(i / 12)) % 12, gender: i % 2 ? 'male' : 'female' });
  for (const p of chart.palaces) { levels[palaceLevel(chart, p)]++; p.stars.forEach(s => seen.add(s.name)); }
  for (const r of composeAll(chart, 2026)) {
    assert.ok(r.good.length && r.bad.length && r.tips.length, r.topic);
    assert.ok(Math.max(r.good.length, r.bad.length, r.tips.length) <= 6, `${r.topic}: quá nhiều ý`);
    assert.equal(new Set([...r.good.map(p => p.text), ...r.bad.map(p => p.text), ...r.tips]).size, r.good.length + r.bad.length + r.tips.length, 'không lặp ý');
    if (r.topic === 'overview') assert.ok(r.summary, chart.palaces.find(p => p.isMingGong)!.stars.map(s => s.name).join());
    const points = [...r.good, ...r.bad, ...r.now];
    const text = [r.summary, ...points.map(p => p.text), ...r.tips].join(' ');
    // Ý nào cũng có lý do, và lý do nhắc đúng cung hoặc quan hệ Mệnh, Cục.
    for (const p of points) {
      assert.match(p.why, /^\S.{15,}\.$/, p.text);
      assert.match(p.why, /cung [A-ZĐ]|Mệnh là bản thân/, p.why);
      const words = p.why.split(/\s+/).length;
      assert.ok(words <= 50, `lý do dài ${words} chữ: ${p.why}`);
    }
    assert.match(r.levelWhy, /^Trong cung .+Cung đối diện .+hai cung hợp /);
    assert.doesNotMatch([text, ...points.map(p => p.why), r.levelWhy, r.basis].join(' '), BANNED);
    const words = text.split(/\s+/).length;
    max = Math.max(max, words); total += words; n++;
  }
}
for (const name of Object.keys(EXTRA_STARS)) assert.ok(seen.has(name), `${name} không có trên lá số nào`);
assert.ok(max <= 300, `dài nhất ${max} chữ`);
const all = levels.good + levels.even + levels.hard;
for (const [k, v] of Object.entries(levels)) assert.ok(v / all > .2 && v / all < .5, `${k}: ${v / all}`);
assert.equal(TOPICS.length, 13);
console.log(`Luận giải: trung bình ${Math.round(total / n)} chữ, dài nhất ${max};`,
  Object.entries(levels).map(([k, v]) => `${LEVEL_LABEL[k as 'good']} ${Math.round(100 * v / all)}%`).join(', '));
