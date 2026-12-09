/**
 * GET /api/reading/vi?year&month&day&hour&gender&topic=love
 * Bản tiếng Việt đầy đủ của một chủ đề: bảng dịch sẵn + Gemini cho phần còn thiếu.
 * Kết quả đầy đủ được CDN lưu đệm lâu dài nên mỗi lá số chỉ phải dịch một lần.
 */
import { DatasetRangeError, lookupReading, validateLookup, TOPIC_KEYS, type TopicKey } from '@/lib/reading/dataset';
import { translateTopicFull } from '@/lib/reading/translate-ai';
import viTable from '@/lib/reading/vi-table.json';

export const runtime = 'nodejs';
export const maxDuration = 60;

const TABLE = viTable as Record<string, string>;

function json(body: unknown, status = 200, cache = false): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cache ? 'public, max-age=86400, s-maxage=31536000, immutable' : 'no-store',
    },
  });
}

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const topic = q.get('topic') as TopicKey;
  if (!TOPIC_KEYS.includes(topic)) return json({ error: 'Chủ đề không hợp lệ.' }, 400);
  let input;
  try {
    input = validateLookup({
      year: q.get('year'), month: q.get('month'), day: q.get('day'),
      hour: q.get('hour'), gender: q.get('gender'),
    });
  } catch (err) {
    const outOfRange = err instanceof DatasetRangeError;
    return json({ error: err instanceof Error ? err.message : 'Dữ liệu không hợp lệ.' }, outOfRange ? 404 : 400);
  }
  try {
    const record = await lookupReading(input);
    if (!record) return json({ error: 'Không tìm thấy lá số này trong bộ dữ liệu.' }, 404);
    const r = await translateTopicFull(record.c[topic] ?? '', TABLE);
    return json({ topic, text: r.text, complete: r.complete }, 200, r.complete);
  } catch (err) {
    console.error('[reading/vi]', err);
    return json({ error: 'Không tải được luận giải, hãy thử lại sau.' }, 502);
  }
}
