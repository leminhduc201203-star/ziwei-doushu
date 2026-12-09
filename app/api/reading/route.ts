/**
 * GET /api/reading?year=1990&month=1&day=1&hour=0&gender=male
 * Trả về 13 chủ đề luận giải của lá số, lấy nguyên văn từ bộ dữ liệu v4.0 của repo gốc.
 * Trả bản tiếng Việt (trường vi) ghép từ bảng câu khung đã dịch sẵn (lib/reading/vi-table.json);
 * chủ đề nào chưa dịch đủ thì viComplete = false. Không gọi AI, không cần khóa API.
 * Kết quả cố định nên được CDN lưu đệm lâu dài; tham số t (phiên bản bảng dịch) để làm mới bộ đệm.
 */
import { DatasetRangeError, lookupReading, validateLookup, TOPIC_KEYS, type TopicKey } from '@/lib/reading/dataset';
import { translateParagraph } from '@/lib/reading/template';
import viTable from '@/lib/reading/vi-table.json';

const TABLE = viTable as Record<string, string>;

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
    // Bản tiếng Việt từ bảng dịch sẵn; đoạn chưa có bản dịch bị bỏ (trình duyệt gọi
    // /api/reading/vi để lấy bản đầy đủ của chủ đề đó).
    const vi = {} as Record<TopicKey, string>;
    const viComplete = {} as Record<TopicKey, boolean>;
    for (const t of TOPIC_KEYS) {
      let complete = true;
      vi[t] = (record.c[t] ?? '').split('\n').map(line => {
        if (!line.trim()) return line;
        const v = translateParagraph(line, TABLE);
        if (v === null) { complete = false; return ''; }
        return v;
      }).join('\n').replace(/\n{3,}/g, '\n\n');
      viComplete[t] = complete;
    }
    return json({ k: record.k, ms: record.ms, vi, viComplete }, 200, true);
  } catch (err) {
    console.error('[reading]', err);
    return json({ error: 'Không tải được dữ liệu luận giải, hãy thử lại sau.' }, 502);
  }
}
