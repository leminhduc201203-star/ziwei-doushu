/**
 * POST /api/heming — AI xem hợp lá số hai người.
 * Body: { chartA: ZiweiChart, chartB: ZiweiChart, question?: string }
 * Trả về: text/event-stream cùng định dạng với /api/interpret.
 */
import type { ZiweiChart } from '@/lib/ziwei/types';
import { chartToText } from '@/lib/ai/chart-context';
import { streamClaude, hasCredentials, MISSING_KEY_MESSAGE } from '@/lib/ai/claude';
import { HEMING_INSTRUCTIONS } from '@/lib/ai/prompts';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BODY = 300_000;

export async function POST(req: Request) {
  if (!hasCredentials()) return text(MISSING_KEY_MESSAGE, 500);

  const raw = await req.text();
  if (raw.length > MAX_BODY) return text('Yêu cầu quá lớn.', 413);
  let body: { chartA?: ZiweiChart; chartB?: ZiweiChart; question?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return text('Dữ liệu gửi lên không hợp lệ.', 400);
  }
  const { chartA, chartB } = body;
  if (!chartA || !chartB || !Array.isArray(chartA.palaces) || !Array.isArray(chartB.palaces)) {
    return text('Thiếu dữ liệu lá số của hai người.', 400);
  }

  const question = typeof body.question === 'string' ? body.question.trim().slice(0, 2000) : '';
  const ask = question
    ? `Câu hỏi về cặp lá số này: ${question}\n\nHãy trả lời thẳng vào câu hỏi, nêu căn cứ trên cả hai lá số, chia thành vài mục có tiêu đề dạng **【…】**.`
    : 'Hãy xem hợp hai lá số này theo cấu trúc đã nêu.';

  return streamClaude({
    instructions: HEMING_INSTRUCTIONS,
    context: `${chartToText(chartA, 'LÁ SỐ NGƯỜI A')}\n\n${chartToText(chartB, 'LÁ SỐ NGƯỜI B')}`,
    messages: [{ role: 'user', content: ask }],
  });
}

function text(msg: string, status: number) {
  return new Response(msg, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
