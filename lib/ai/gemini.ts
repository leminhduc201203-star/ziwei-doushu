/**
 * Gọi Google Gemini (REST streamGenerateContent, SSE) và trả về cùng định dạng SSE
 * mà giao diện đang đọc: data: {"delta":{"text":"..."}}\n\n … data: [DONE]\n\n
 *
 * Cấu hình:
 *   GEMINI_API_KEY   khóa tạo miễn phí tại https://aistudio.google.com/apikey
 *   GEMINI_MODEL     tùy chọn, mặc định gemini-3.5-flash-lite
 *
 * Lưu ý: ở gói miễn phí, Google có thể dùng nội dung gửi lên để cải thiện sản phẩm
 * và người duyệt có thể đọc. Không nên gửi thông tin cá nhân nhạy cảm.
 */
import type { ChatMessage, StreamArgs } from './types';

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

export function hasGeminiKey(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

interface GeminiPart { text?: string; thought?: boolean }
interface GeminiChunk {
  candidates?: { content?: { parts?: GeminiPart[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
  error?: { code?: number; message?: string; status?: string };
}

function toContents(messages: ChatMessage[]) {
  return messages.map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));
}

/** Đọc luồng SSE của Gemini, gọi onChunk cho mỗi sự kiện JSON. */
async function readSse(body: ReadableStream<Uint8Array>, onChunk: (c: GeminiChunk) => void) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  const flush = (block: string) => {
    const data = block.split(/\r?\n/).filter(l => l.startsWith('data:')).map(l => l.slice(5).trimStart()).join('\n');
    if (!data || data === '[DONE]') return;
    try { onChunk(JSON.parse(data) as GeminiChunk); } catch { /* bỏ qua dòng hỏng */ }
  };
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let idx: number;
    while ((idx = buf.search(/\r?\n\r?\n/)) >= 0) {
      const m = buf.slice(idx).match(/^\r?\n\r?\n/)!;
      flush(buf.slice(0, idx));
      buf = buf.slice(idx + m[0].length);
    }
  }
  buf += decoder.decode();
  if (buf.trim()) flush(buf);
}

function describeHttpError(status: number, message: string): string {
  if (status === 400 && /api key/i.test(message)) return '(Lỗi: khóa GEMINI_API_KEY không hợp lệ.)';
  if (status === 403) return '(Lỗi: khóa Gemini không có quyền dùng mô hình này.)';
  if (status === 404) return '(Lỗi: không tìm thấy mô hình Gemini. Kiểm tra biến GEMINI_MODEL.)';
  if (status === 429) return '(Lỗi: đã vượt giới hạn miễn phí của Gemini, hãy thử lại sau ít phút hoặc ngày mai.)';
  return `(Lỗi Gemini ${status}: ${message || 'không rõ'})`;
}

const BLOCK_NOTE = '\n\n(Gemini đã chặn câu trả lời này theo bộ lọc an toàn. Hãy thử diễn đạt lại.)';

export async function streamGeminiInto(
  { instructions, context, messages, maxTokens = 8192 }: StreamArgs,
  send: (text: string) => void,
): Promise<void> {
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': process.env.GEMINI_API_KEY ?? '',
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: `${instructions}\n\n${context}` }] },
        contents: toContents(messages),
        generationConfig: { maxOutputTokens: maxTokens },
      }),
    });
  } catch (err) {
    console.error('[gemini]', err);
    send('\n\n(Lỗi kết nối tới Gemini, hãy thử lại.)');
    return;
  }

  if (!res.ok || !res.body) {
    let message = '';
    try {
      const j = (await res.json()) as GeminiChunk;
      message = j.error?.message ?? '';
    } catch { /* không phải JSON */ }
    console.error('[gemini]', res.status, message);
    send(`\n\n${describeHttpError(res.status, message)}`);
    return;
  }

  let finish = '';
  let blocked = false;
  await readSse(res.body, chunk => {
    if (chunk.error) {
      send(`\n\n${describeHttpError(chunk.error.code ?? 500, chunk.error.message ?? '')}`);
      return;
    }
    if (chunk.promptFeedback?.blockReason) blocked = true;
    const cand = chunk.candidates?.[0];
    for (const part of cand?.content?.parts ?? []) {
      if (part.text && !part.thought) send(part.text);
    }
    if (cand?.finishReason) finish = cand.finishReason;
  });

  if (blocked || ['SAFETY', 'BLOCKLIST', 'PROHIBITED_CONTENT', 'SPII'].includes(finish)) send(BLOCK_NOTE);
  else if (finish === 'MAX_TOKENS') send('\n\n(Câu trả lời bị cắt vì quá dài. Hãy hỏi tiếp để xem phần còn lại.)');
}

/**
 * Gọi Gemini một lần (không stream), yêu cầu trả về một mảng chuỗi JSON.
 * Ném lỗi nếu thiếu khóa, lỗi mạng, bị chặn hoặc kết quả không đúng định dạng.
 */
export async function geminiStringArray(system: string, user: string, maxTokens = 32768): Promise<string[]> {
  if (!hasGeminiKey()) throw new Error('missing-key');
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const res = await fetch(`${API_BASE}/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': process.env.GEMINI_API_KEY ?? '',
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: {
        maxOutputTokens: maxTokens,
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseSchema: { type: 'ARRAY', items: { type: 'STRING' } },
      },
    }),
  });
  const j = (await res.json().catch(() => ({}))) as GeminiChunk;
  if (!res.ok) throw new Error(describeHttpError(res.status, j.error?.message ?? ''));
  const text = (j.candidates?.[0]?.content?.parts ?? []).filter(p => !p.thought).map(p => p.text ?? '').join('');
  const out = JSON.parse(text) as unknown;
  if (!Array.isArray(out) || !out.every(x => typeof x === 'string')) throw new Error('bad-format');
  return out;
}
