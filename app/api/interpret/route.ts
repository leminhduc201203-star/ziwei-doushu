/**
 * POST /api/interpret — hỏi đáp về một lá số (Gemini, gói miễn phí).
 * Body: { chart: ZiweiChart, messages: { role: 'user' | 'assistant', content: string }[] }
 * Ngữ cảnh gửi cho Gemini: dữ liệu lá số + bài luận giải tiếng Việt từ bộ dữ liệu v4.0.
 * Trả về: text/event-stream, mỗi dòng `data: {"delta":{"text":"..."}}`, kết thúc `data: [DONE]`.
 */
import type { ZiweiChart } from '@/lib/ziwei/types';
import { chartToText } from '@/lib/ai/chart-context';
import { streamAI, sanitizeMessages, hasCredentials, MISSING_KEY_MESSAGE } from '@/lib/ai/stream';
import { INTERPRET_INSTRUCTIONS } from '@/lib/ai/prompts';
import { lookupReading, validateLookup, TOPIC_KEYS } from '@/lib/reading/dataset';
import { translateParagraph } from '@/lib/reading/template';
import { TOPICS } from '@/lib/reading/client';
import viTable from '@/lib/reading/vi-table.json';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const MAX_BODY = 200_000;
const TABLE = viTable as Record<string, string>;
const PER_TOPIC = 4000;

/** Bài luận giải tiếng Việt (phần đã dịch sẵn) của lá số, rút gọn mỗi chủ đề. */
async function readingContext(chart: ZiweiChart): Promise<string> {
  try {
    const b = chart.birthInfo;
    const record = await lookupReading(validateLookup({ year: b?.year, month: b?.month, day: b?.day, hour: b?.hour, gender: b?.gender }));
    if (!record) return '';
    const parts = TOPIC_KEYS.map(t => {
      const text = (record.c[t] ?? '').split('\n')
        .map(l => (l.trim() ? translateParagraph(l, TABLE) : null))
        .filter((l): l is string => !!l && !/^\*\*【.*】\*\*$/.test(l.trim()))
        .join('\n').slice(0, PER_TOPIC);
      return text ? `### ${TOPICS.find(x => x.key === t)?.label ?? t}\n${text}` : '';
    }).filter(Boolean);
    return parts.length ? `\n\n## Bài luận giải có sẵn của lá số này (bộ dữ liệu v4.0, đã dịch)\n${parts.join('\n\n')}` : '';
  } catch (err) {
    console.error('[interpret] reading', err);
    return '';
  }
}

export async function POST(req: Request) {
  if (!hasCredentials()) return text(MISSING_KEY_MESSAGE, 500);

  const raw = await req.text();
  if (raw.length > MAX_BODY) return text('Yêu cầu quá lớn.', 413);
  let body: { chart?: ZiweiChart; messages?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return text('Dữ liệu gửi lên không hợp lệ.', 400);
  }
  if (!body.chart || !Array.isArray(body.chart.palaces)) return text('Thiếu dữ liệu lá số.', 400);
  const messages = sanitizeMessages(body.messages, 16, 2000);
  if (!messages) return text('Thiếu câu hỏi.', 400);

  return streamAI({
    instructions: INTERPRET_INSTRUCTIONS,
    context: chartToText(body.chart) + (await readingContext(body.chart)),
    messages,
  });
}

function text(msg: string, status: number) {
  return new Response(msg, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
