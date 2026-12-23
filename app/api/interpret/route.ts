/**
 * POST /api/interpret — hỏi đáp về một lá số (Gemini, gói miễn phí).
 * Body: { chart: ZiweiChart, messages: { role: 'user' | 'assistant', content: string }[] }
 * Ngữ cảnh gửi cho Gemini: dữ liệu lá số + bài luận giải trên trang.
 * Trả về: text/event-stream, mỗi dòng `data: {"delta":{"text":"..."}}`, kết thúc `data: [DONE]`.
 */
import type { ZiweiChart } from '@/lib/ziwei/types';
import { chartToText } from '@/lib/ai/chart-context';
import { streamAI, sanitizeMessages, hasCredentials, MISSING_KEY_MESSAGE } from '@/lib/ai/stream';
import { INTERPRET_INSTRUCTIONS } from '@/lib/ai/prompts';
import { readingText } from '@/lib/reading/compose';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const MAX_BODY = 200_000;

/** Bài luận giải đang hiện trên trang. Lá số gửi lên thiếu trường thì bỏ qua phần này. */
function readingContext(chart: ZiweiChart): string {
  try {
    return `\n\n## Bài luận giải đang hiện trên trang\n${readingText(chart)}`.slice(0, 20_000);
  } catch {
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
    context: chartToText(body.chart) + readingContext(body.chart),
    messages,
  });
}

function text(msg: string, status: number) {
  return new Response(msg, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
