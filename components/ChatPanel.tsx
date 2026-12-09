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
  'Đại hạn hiện tại của tôi thế nào?',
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
export default function ChatPanel({ chart }: { chart: ZiweiChart }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Lá số khác thì bắt đầu cuộc hỏi đáp mới.
  useEffect(() => { setMessages([]); }, [chart]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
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
    <section className="rounded-xl overflow-hidden card-glass flex flex-col" style={{ marginTop: 20 }}>
      <div className="px-4 py-3" style={{ borderBottom: '1px solid var(--bdr-med)' }}>
        <h2 className="text-[13px] font-semibold" style={{ color: 'var(--ac)' }}>Hỏi thêm về lá số</h2>
        <p className="text-[11px] mt-0.5" style={{ color: 'var(--tx-3)' }}>
          Đặt câu hỏi bất kỳ, câu trả lời dựa trên lá số và bài luận giải ở trên (Gemini). Đừng nhập thông tin cá nhân nhạy cảm.
        </p>
      </div>

      <div ref={scrollRef} className="overflow-y-auto overscroll-contain p-4 space-y-3" style={{ maxHeight: '28rem', minHeight: messages.length ? '12rem' : 0 }}>
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className="max-w-[90%] rounded-xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap"
              style={m.role === 'user'
                ? { background: 'var(--ac-bg)', border: '1px solid var(--ac-bdr)', color: 'var(--tx-0)' }
                : { background: 'var(--bg-card)', border: '1px solid var(--bdr)', color: 'var(--tx-1)' }}
            >
              {m.content.replace(/\*\*/g, '')}
              {loading && i === messages.length - 1 && m.role === 'assistant' && (
                <span className="inline-block w-1.5 h-3 ml-0.5 animate-pulse" style={{ background: 'var(--ac)', opacity: 0.6 }} />
              )}
            </div>
          </div>
        ))}
      </div>

      {messages.length === 0 && (
        <div className="px-4 pb-3 flex flex-wrap gap-1.5">
          {PRESET_QUESTIONS.map(q => (
            <button
              key={q}
              type="button"
              onClick={() => send(q)}
              disabled={loading}
              className="text-[11px] rounded-full px-3 py-1.5"
              style={{ color: 'var(--tx-2)', border: '1px solid var(--bdr-med)', background: 'transparent', cursor: 'pointer' }}
            >
              {q}
            </button>
          ))}
        </div>
      )}

      <form
        className="px-4 pb-4 pt-3 flex gap-2"
        style={{ borderTop: '1px solid var(--bdr-med)' }}
        onSubmit={e => { e.preventDefault(); send(input); }}
      >
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ví dụ: Năm nào tôi nên đổi việc?"
          maxLength={500}
          disabled={loading}
          aria-label="Câu hỏi về lá số"
          className="flex-1 rounded-lg px-3 py-2 text-[13px] focus:outline-none"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--bdr-med)', color: 'var(--tx-0)' }}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-4 py-2 rounded-lg text-[13px] font-medium disabled:opacity-40"
          style={{ background: 'var(--ac-bg)', border: '1px solid var(--ac-bdr)', color: 'var(--ac)', cursor: 'pointer' }}
        >
          {loading ? 'Đang trả lời…' : 'Hỏi'}
        </button>
      </form>
    </section>
  );
}
