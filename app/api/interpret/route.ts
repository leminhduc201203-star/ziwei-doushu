/**
 * POST /api/interpret — AI luận giải một lá số.
 * Body: { chart: ZiweiChart, messages: { role: 'user' | 'assistant', content: string }[] }
 * Trả về: text/event-stream, mỗi dòng `data: {"delta":{"text":"..."}}`, kết thúc `data: [DONE]`.
 */
import type { ZiweiChart } from '@/lib/ziwei/types';
import { chartToText } from '@/lib/ai/chart-context';
import { streamClaude, sanitizeMessages, hasCredentials, MISSING_KEY_MESSAGE } from '@/lib/ai/claude';
import { INTERPRET_INSTRUCTIONS } from '@/lib/ai/prompts';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BODY = 200_000;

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
  const messages = sanitizeMessages(body.messages);
  if (!messages) return text('Thiếu câu hỏi.', 400);

  return streamClaude({
    instructions: INTERPRET_INSTRUCTIONS,
    context: chartToText(body.chart),
    messages,
  });
}

function text(msg: string, status: number) {
  return new Response(msg, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
