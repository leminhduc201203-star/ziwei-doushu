'use client';
import { useEffect, useRef, useState } from 'react';
import type { ZiweiChart } from '@/lib/ziwei/types';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const PRESET_QUESTIONS = [
  'Khi nào tôi nên lập gia đình?',
  'Tôi hợp với nghề nghiệp nào nhất?',
  '10 năm này của tôi thế nào?',
  'Năm nay tài lộc của tôi ra sao?',
  'Tôi cần lưu ý gì về sức khỏe?',
  'Điểm mạnh và điểm yếu lớn nhất của tôi?',
];

/** Đọc luồng SSE `data: {"delta":{"text":"..."}}` từ /api/interpret. */
async function readStream(res: Response, onText: (t: string) => void) {
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let i: number;
    while ((i = buf.indexOf('\n\n')) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 2);
      if (!line.startsWith('data:')) continue;
      const data = line.slice(5).trim();
      if (data === '[DONE]') return;
      try { onText(JSON.parse(data).delta?.text ?? ''); } catch { /* bỏ qua */ }
    }
  }
}

/** Ô hỏi đáp: hỏi thêm về lá số, Gemini trả lời dựa trên lá số và bài luận giải có sẵn. */
export default function ChatPanel({ chart, ask }: { chart: ZiweiChart; ask?: { text: string; n: number } | null }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Câu hỏi soạn sẵn từ phần khác của trang: điền vào ô, người dùng sửa rồi tự gửi.
  useEffect(() => {
    if (!ask) return;
    setInput(ask.text);
    inputRef.current?.focus({ preventScroll: true });
  }, [ask]);

  // Lá số khác thì bắt đầu cuộc hỏi đáp mới.
  useEffect(() => { setMessages([]); }, [chart]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
    // Điện thoại: cả trang cuộn theo câu trả lời.
    if (messages.length && window.matchMedia('(max-width: 767px)').matches) window.scrollTo({ top: document.documentElement.scrollHeight });
  }, [messages]);

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || loading) return;
    const history = [...messages, { role: 'user' as const, content: q }];
    setMessages([...history, { role: 'assistant', content: '' }]);
    setInput('');
    setLoading(true);
    let answer = '';
    const show = (t: string) => setMessages([...history, { role: 'assistant', content: t }]);
    try {
      const res = await fetch('/api/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Chỉ gửi các lượt đã có nội dung.
        body: JSON.stringify({ chart, messages: history.filter(m => m.content.trim()) }),
      });
      if (!res.ok || !res.body) throw new Error((await res.text().catch(() => '')) || 'Lỗi máy chủ');
      await readStream(res, t => { answer += t; show(answer); });
      if (!answer.trim()) show('Chưa nhận được câu trả lời, hãy thử lại.');
    } catch (e) {
      const msg = e instanceof Error && e.message.startsWith('Chưa') ? e.message : 'Không gửi được câu hỏi, hãy thử lại sau ít phút.';
      show(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lb-chat">
      <header>
        <h2>Hỏi thêm về lá số</h2>
        <p className="lb-muted">Câu trả lời dựa trên lá số và bài luận giải (Gemini). Đừng nhập thông tin cá nhân nhạy cảm.</p>
      </header>

      {messages.length > 0 && (
        <div ref={scrollRef} className="lb-chat-log" aria-live="polite">
          {messages.map((m, i) => (
            <div key={i} className={m.role === 'user' ? 'lb-q' : 'lb-a'}>
              {m.content.replace(/\*\*/g, '')
                || (loading && i === messages.length - 1 ? <span className="lb-muted lb-pulse">Đang xem lá số…</span> : null)}
            </div>
          ))}
        </div>
      )}

      {messages.length === 0 && (
        <div className="lb-presets">
          {PRESET_QUESTIONS.map(q => (
            <button key={q} type="button" onClick={() => send(q)} disabled={loading}>{q}</button>
          ))}
        </div>
      )}

      <form onSubmit={e => { e.preventDefault(); send(input); }}>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ví dụ: Năm nào tôi nên đổi việc?"
          maxLength={500}
          disabled={loading}
          aria-label="Câu hỏi về lá số"
        />
        <button type="submit" className="lb-btn lb-btn-main" disabled={loading || !input.trim()}>
          {loading ? 'Đang trả lời…' : 'Hỏi'}
        </button>
      </form>
    </div>
  );
}
