/**
 * GET /api/reading?year=1990&month=1&day=1&hour=0&gender=male
 * Trả về 13 chủ đề luận giải của lá số, lấy nguyên văn từ bộ dữ liệu v4.0 của repo gốc.
 * Không gọi AI, không cần khóa API. Kết quả cố định nên được CDN lưu đệm lâu dài.
 */
import { DatasetRangeError, lookupReading, validateLookup } from '@/lib/reading/dataset';

export const runtime = 'nodejs';
export const maxDuration = 60;

function json(body: unknown, status = 200, cache = false): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cache
        ? 'public, max-age=86400, s-maxage=31536000, immutable'
        : 'no-store',
    },
  });
}

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  let input;
  try {
    input = validateLookup({
      year: q.get('year'), month: q.get('month'), day: q.get('day'),
      hour: q.get('hour'), gender: q.get('gender'),
    });
  } catch (err) {
    const outOfRange = err instanceof DatasetRangeError;
    return json({ error: err instanceof Error ? err.message : 'Dữ liệu không hợp lệ.', outOfRange }, outOfRange ? 404 : 400);
  }

  try {
    const record = await lookupReading(input);
    if (!record) return json({ error: 'Không tìm thấy lá số này trong bộ dữ liệu.' }, 404);
    return json(record, 200, true);
  } catch (err) {
    console.error('[reading]', err);
    return json({ error: 'Không tải được dữ liệu luận giải, hãy thử lại sau.' }, 502);
  }
}
