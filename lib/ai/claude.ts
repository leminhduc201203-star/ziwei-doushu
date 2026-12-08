/**
 * Gọi Claude và trả kết quả về trình duyệt dạng SSE, đúng định dạng mà giao diện
 * (InsightPanel, ChatPanel, trang hợp lá số) đang đọc:
 *   data: {"delta":{"text":"..."}}\n\n   …   data: [DONE]\n\n
 *
 * Cấu hình qua biến môi trường (.env.local hoặc Codespaces secrets):
 *   ANTHROPIC_API_KEY   khóa API (bắt buộc khi chạy trên máy chủ / codespace)
 *   ANTHROPIC_MODEL     tùy chọn, mặc định claude-sonnet-5-5
 *   AI_EFFORT           tùy chọn: low | medium | high (mặc định medium)
 */
import Anthropic from '@anthropic-ai/sdk';

const DEFAULT_MODEL = 'claude-sonnet-5-5';

/** Thông báo lỗi bắt đầu bằng "Chưa" để giao diện hiển thị nguyên văn cho người dùng. */
export const MISSING_KEY_MESSAGE =
  'Chưa cấu hình ANTHROPIC_API_KEY. Hãy thêm khóa API Claude vào file .env.local (chạy trên máy) hoặc vào Codespaces secrets rồi khởi động lại npm run dev.';

let client: Anthropic | null = null;
function getClient(): Anthropic {
  client ??= new Anthropic();
  return client;
}

export function hasCredentials(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}

type Effort = 'low' | 'medium' | 'high';
function effort(): Effort {
  const e = process.env.AI_EFFORT;
  return e === 'low' || e === 'high' ? e : 'medium';
}

export interface StreamArgs {
  /** Phần system cố định (vai trò, quy tắc). */
  instructions: string;
  /** Ngữ cảnh lá số; đặt sau instructions và đánh dấu cache để các câu hỏi tiếp theo rẻ hơn. */
  context: string;
  messages: Anthropic.Beta.BetaMessageParam[];
  maxTokens?: number;
}

function sse(obj: unknown): string {
  return `data: ${typeof obj === 'string' ? obj : JSON.stringify(obj)}\n\n`;
}

/** Trả về Response dạng text/event-stream chứa câu trả lời của Claude. */
export function streamClaude({ instructions, context, messages, maxTokens = 16000 }: StreamArgs): Response {
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (text: string) => controller.enqueue(encoder.encode(sse({ delta: { text } })));
      try {
        const stream = getClient().beta.messages.stream({
          model: process.env.ANTHROPIC_MODEL || DEFAULT_MODEL,
          max_tokens: maxTokens,
          // Từ chối ở mô hình chính thì máy chủ tự chuyển sang mô hình dự phòng phù hợp.
          betas: ['server-side-fallback-2026-07-01'],
          fallbacks: 'default',
          thinking: { type: 'adaptive' },
          output_config: { effort: effort() },
          system: [
            { type: 'text', text: instructions },
            { type: 'text', text: context, cache_control: { type: 'ephemeral' } },
          ],
          messages,
        } as Anthropic.Beta.Messages.MessageCreateParamsStreaming);

        stream.on('text', send);
        const final = await stream.finalMessage();
        if (final.stop_reason === 'refusal') {
          send('\n\n(Mô hình từ chối trả lời câu hỏi này. Hãy thử diễn đạt lại.)');
        } else if (final.stop_reason === 'max_tokens') {
          send('\n\n(Câu trả lời bị cắt vì quá dài. Hãy hỏi tiếp để xem phần còn lại.)');
        }
      } catch (err) {
        send(`\n\n${describeError(err)}`);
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

function describeError(err: unknown): string {
  if (err instanceof Anthropic.AuthenticationError) return '(Lỗi: khóa ANTHROPIC_API_KEY không hợp lệ.)';
  if (err instanceof Anthropic.PermissionDeniedError) return '(Lỗi: khóa API không có quyền dùng mô hình này.)';
  if (err instanceof Anthropic.NotFoundError) return '(Lỗi: không tìm thấy mô hình. Kiểm tra biến ANTHROPIC_MODEL.)';
  if (err instanceof Anthropic.RateLimitError) return '(Lỗi: gọi API quá nhiều, hãy thử lại sau ít phút.)';
  if (err instanceof Anthropic.APIError) {
    console.error('[claude]', err.status, err.message);
    return `(Lỗi API ${err.status ?? ''}: ${err.message})`;
  }
  console.error('[claude]', err);
  return '(Lỗi kết nối tới Claude, hãy thử lại.)';
}

/** Kiểm tra và làm sạch lịch sử hội thoại do trình duyệt gửi lên. */
export function sanitizeMessages(raw: unknown, maxTurns = 24, maxChars = 8000): Anthropic.Beta.BetaMessageParam[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const msgs = raw.slice(-maxTurns).flatMap(m => {
    const role = (m as { role?: unknown })?.role;
    const content = (m as { content?: unknown })?.content;
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string' || !content.trim()) return [];
    return [{ role, content: content.slice(0, maxChars) } as Anthropic.Beta.BetaMessageParam];
  });
  // API yêu cầu bắt đầu bằng user và kết thúc bằng user.
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return null;
  // Gộp các lượt liền nhau cùng vai (ví dụ lượt lỗi phía giao diện) thành một.
  const merged: Anthropic.Beta.BetaMessageParam[] = [];
  for (const m of msgs) {
    const last = merged[merged.length - 1];
    if (last && last.role === m.role) last.content = `${last.content as string}\n\n${m.content as string}`;
    else merged.push({ ...m });
  }
  return merged;
}
