/**
 * Chọn nhà cung cấp AI và trả kết quả về trình duyệt dạng SSE, đúng định dạng mà
 * giao diện (InsightPanel, ChatPanel, trang hợp lá số) đang đọc:
 *   data: {"delta":{"text":"..."}}\n\n   …   data: [DONE]\n\n
 *
 * Thứ tự chọn: AI_PROVIDER (claude | gemini) nếu có; nếu không thì dùng Claude khi có
 * ANTHROPIC_API_KEY, ngược lại dùng Gemini khi có GEMINI_API_KEY.
 */
import { hasClaudeKey, streamClaudeInto } from './claude';
import { hasGeminiKey, streamGeminiInto } from './gemini';
import type { ChatMessage, StreamArgs } from './types';

export type { ChatMessage, StreamArgs } from './types';

/** Thông báo lỗi bắt đầu bằng "Chưa" để giao diện hiển thị nguyên văn cho người dùng. */
export const MISSING_KEY_MESSAGE =
  'Chưa cấu hình khóa AI. Hãy thêm GEMINI_API_KEY (miễn phí tại aistudio.google.com/apikey) hoặc ANTHROPIC_API_KEY vào file .env.local rồi khởi động lại npm run dev.';

type Provider = 'claude' | 'gemini';

function pickProvider(): Provider | null {
  const forced = process.env.AI_PROVIDER?.toLowerCase();
  if (forced === 'claude' && hasClaudeKey()) return 'claude';
  if (forced === 'gemini' && hasGeminiKey()) return 'gemini';
  if (hasClaudeKey()) return 'claude';
  if (hasGeminiKey()) return 'gemini';
  return null;
}

export function hasCredentials(): boolean {
  return pickProvider() !== null;
}

function sse(obj: unknown): string {
  return `data: ${typeof obj === 'string' ? obj : JSON.stringify(obj)}\n\n`;
}

/** Trả về Response dạng text/event-stream chứa câu trả lời của AI. */
export function streamAI(args: StreamArgs): Response {
  const provider = pickProvider();
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (text: string) => controller.enqueue(encoder.encode(sse({ delta: { text } })));
      try {
        if (provider === 'gemini') await streamGeminiInto(args, send);
        else if (provider === 'claude') await streamClaudeInto(args, send);
        else send(MISSING_KEY_MESSAGE);
      } catch (err) {
        console.error('[ai]', err);
        send('\n\n(Lỗi khi gọi AI, hãy thử lại.)');
      } finally {
        controller.enqueue(encoder.encode(sse('[DONE]')));
        controller.close();
      }
    },
  });

  return new Response(body, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}

/** Kiểm tra và làm sạch lịch sử hội thoại do trình duyệt gửi lên. */
export function sanitizeMessages(raw: unknown, maxTurns = 24, maxChars = 8000): ChatMessage[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const msgs: ChatMessage[] = raw.slice(-maxTurns).flatMap(m => {
    const role = (m as { role?: unknown })?.role;
    const content = (m as { content?: unknown })?.content;
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string' || !content.trim()) return [];
    return [{ role, content: content.slice(0, maxChars) }];
  });
  // Bắt đầu bằng user và kết thúc bằng user.
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return null;
  // Gộp các lượt liền nhau cùng vai (ví dụ lượt lỗi phía giao diện) thành một.
  const merged: ChatMessage[] = [];
  for (const m of msgs) {
    const last = merged[merged.length - 1];
    if (last && last.role === m.role) last.content = `${last.content}\n\n${m.content}`;
    else merged.push({ ...m });
  }
  return merged;
}
