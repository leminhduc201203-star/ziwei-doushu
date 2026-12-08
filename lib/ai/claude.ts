/**
 * Gọi Claude (Anthropic) và đẩy từng đoạn văn bản ra qua send().
 *
 * Cấu hình:
 *   ANTHROPIC_API_KEY   khóa API
 *   ANTHROPIC_MODEL     tùy chọn, mặc định claude-sonnet-5-5
 *   AI_EFFORT           tùy chọn: low | medium | high (mặc định medium)
 */
import Anthropic from '@anthropic-ai/sdk';
import type { StreamArgs } from './types';

const DEFAULT_MODEL = 'claude-sonnet-5-5';

let client: Anthropic | null = null;
function getClient(): Anthropic {
  client ??= new Anthropic();
  return client;
}

export function hasClaudeKey(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}

type Effort = 'low' | 'medium' | 'high';
function effort(): Effort {
  const e = process.env.AI_EFFORT;
  return e === 'low' || e === 'high' ? e : 'medium';
}

export async function streamClaudeInto(
  { instructions, context, messages, maxTokens = 16000 }: StreamArgs,
  send: (text: string) => void,
): Promise<void> {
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
        // Ngữ cảnh lá số đánh dấu cache để các câu hỏi tiếp theo rẻ hơn.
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
  }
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
