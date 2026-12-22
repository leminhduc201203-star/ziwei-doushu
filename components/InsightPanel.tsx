'use client';
import { useEffect, useMemo, useState } from 'react';
import type { ZiweiChart } from '@/lib/ziwei/types';
import { vi } from '@/lib/i18n/vi';
import { palaceKey } from '@/lib/ziwei/board';
import { fetchReading, TOPICS, type Reading, type TopicKey } from '@/lib/reading/client';
import { readingSections, sectionPreview, type Block, type ReadingSection } from '@/lib/reading/blocks';
import { useTopicVi } from './useTopicVi';

/**
 * Phần luận giải: nội dung lấy từ "Bộ dữ liệu luận giải v4.0" của repo gốc (qua /api/reading).
 * Mỗi lần hiện một chủ đề, mỗi mục là một khung đóng mở được.
 */

/** Cung tương ứng của từng chủ đề. Tính cách cũng đọc từ cung Mệnh. */
export const TOPIC_PALACE: Record<TopicKey, string> = {
  overview: '命', personality: '命', love: '夫妻', career: '官禄', wealth: '财帛', health: '疾厄', family: '兄弟',
  children: '子女', move: '迁移', friends: '仆役', home: '田宅', spirit: '福德', parents: '父母',
};
export const palaceTopic = (name: string): TopicKey | undefined =>
  TOPICS.find(t => TOPIC_PALACE[t.key] === palaceKey(name))?.key;

interface Props {
  chart: ZiweiChart;
  topic: TopicKey;
  onTopic: (t: TopicKey) => void;
  onAsk: (question: string) => void;
}

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; reading: Reading };

export default function InsightPanel({ chart, topic, onTopic, onAsk }: Props) {
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const { year, month, day, hour, gender } = chart.birthInfo;

  useEffect(() => {
    const ctrl = new AbortController();
    setState({ status: 'loading' });
    fetchReading({ year, month, day, hour, gender }, fetch, ctrl.signal)
      .then(reading => setState({ status: 'ready', reading }))
      .catch(err => {
        if (ctrl.signal.aborted) return;
        setState({ status: 'error', message: err instanceof Error ? err.message : 'Không tải được luận giải.' });
      });
    return () => ctrl.abort();
  }, [year, month, day, hour, gender, attempt]);

  const reading = state.status === 'ready' ? state.reading : null;
  const topicVi = useTopicVi(reading ? { year, month, day, hour, gender } : null, reading, topic);
  const sections = useMemo(() => readingSections(topicVi.text), [topicVi.text]);

  // Chính tinh đầu tiên của cung Mệnh trên lá số đang hiển thị, để đối chiếu với bộ dữ liệu.
  const chartMingStar = chart.palaces.find(p => p.isMingGong)?.stars.find(s => s.type === 'major')?.name ?? null;
  const mismatch = reading && reading.ms !== chartMingStar;

  const index = TOPICS.findIndex(t => t.key === topic);
  const label = TOPICS[index].label;
  const prev = TOPICS[index - 1], next = TOPICS[index + 1];

  return (
    <div className="lb-reading">
      <nav className="lb-topics no-print" aria-label="Chủ đề luận giải">
        {TOPICS.map(t => (
          <button
            key={t.key}
            type="button"
            aria-pressed={topic === t.key}
            onClick={e => {
              onTopic(t.key);
              const bar = e.currentTarget.parentElement!;
              bar.scrollTo({ left: e.currentTarget.offsetLeft - bar.clientWidth / 2 + e.currentTarget.offsetWidth / 2, behavior: 'smooth' });
            }}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <div className="lb-article" lang="vi">
        <div className="lb-article-head">
          <h3>{label}</h3>
          <button type="button" className="lb-btn no-print" onClick={() => onAsk(`Giải thích thêm về ${label.toLowerCase()} của tôi, nói thật dễ hiểu.`)}>
            Hỏi thêm về mục này
          </button>
        </div>

        {state.status === 'loading' && (
          <div role="status">
            <p className="lb-muted">Đang tra bộ dữ liệu luận giải, lần đầu có thể mất vài giây…</p>
            <div className="lb-skeleton" /><div className="lb-skeleton" /><div className="lb-skeleton" />
          </div>
        )}
        {state.status === 'error' && (
          <div className="lb-notice">
            <p>{state.message}</p>
            <button type="button" className="lb-btn" onClick={() => setAttempt(n => n + 1)}>Thử lại</button>
          </div>
        )}
        {reading && (
          <>
            {mismatch && (
              <p className="lb-notice">
                Bộ dữ liệu ghi chính tinh cung Mệnh là {vi(reading.ms) || 'vô chính diệu'}, khác với lá số đang hiển thị
                ({vi(chartMingStar) || 'vô chính diệu'}). Luận giải có thể không khớp hoàn toàn.
              </p>
            )}
            {topicVi.pending && <p className="lb-muted lb-pulse" role="status">Đang dịch nốt phần còn lại của mục này…</p>}
            {topicVi.failed && !topicVi.pending && (
              <p className="lb-notice">Chưa dịch được một số đoạn của mục này nên tạm ẩn. Mở lại sau ít phút để xem đầy đủ.</p>
            )}
            {sections.length > 0
              ? <Sections key={topic} sections={sections} />
              : !topicVi.pending && <p className="lb-muted">Chủ đề này chưa có nội dung.</p>}
          </>
        )}

        <div className="lb-pager no-print">
          {prev ? <button type="button" className="lb-btn" onClick={() => onTopic(prev.key)}>← {prev.label}</button> : <span />}
          {next && <button type="button" className="lb-btn" onClick={() => onTopic(next.key)}>{next.label} →</button>}
        </div>
        <p className="lb-source">
          Nội dung từ{' '}
          <a href="https://github.com/Renhuai123/ziwei-doushu/releases/tag/v4.0-13d" target="_blank" rel="noreferrer">Bộ dữ liệu luận giải v4.0</a>{' '}
          (王多鱼AI, CC BY 4.0), dịch sang tiếng Việt: phần lớn dịch sẵn, phần còn lại dịch tự động bằng Gemini.
        </p>
      </div>
    </div>
  );
}

/** Ban đầu mở hai mục nội dung đầu tiên; mục trích dẫn và căn cứ thì đóng. */
function Sections({ sections }: { sections: ReadingSection[] }) {
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const firstTwo = sections.filter(s => !s.reference).slice(0, 2);
  const id = (s: ReadingSection, i: number) => s.title || `#${i}`;
  const isOpen = (s: ReadingSection, i: number) => toggled[id(s, i)] ?? firstTwo.includes(s);
  const allOpen = sections.every(isOpen);

  return (
    <>
      <div className="lb-article-tools no-print">
        <span className="lb-muted">{sections.length} mục</span>
        <button
          type="button"
          className="lb-link"
          onClick={() => setToggled(Object.fromEntries(sections.map((s, i) => [id(s, i), !allOpen])))}
        >
          {allOpen ? 'Thu gọn tất cả' : 'Mở tất cả'}
        </button>
      </div>
      {sections.map((s, i) => {
        const open = isOpen(s, i);
        return (
          <section key={id(s, i) + i} className={`lb-sec${open ? ' is-open' : ''}`}>
            <button type="button" className="lb-sec-head" aria-expanded={open} onClick={() => setToggled(t => ({ ...t, [id(s, i)]: !open }))}>
              <span>
                <b>{s.title || 'Mở đầu'}</b>
                {!open && <small>{sectionPreview(s)}</small>}
              </span>
              <i aria-hidden="true" />
            </button>
            <div className="lb-sec-body" hidden={!open}>
              {s.blocks.map((b, j) => <BlockView key={j} block={b} />)}
            </div>
          </section>
        );
      })}
    </>
  );
}

function BlockView({ block }: { block: Block }) {
  if (block.kind === 'sub') return <h4>{block.text}</h4>;
  return (
    <div className={`lb-b lb-b-${block.kind}`}>
      <Inline text={block.text} />
      {block.remark && <details><summary>Ghi chú về văn bản gốc</summary>{block.remark}</details>}
    </div>
  );
}

/** Nội dung có **đậm** → <strong>. */
function Inline({ text }: { text: string }) {
  return <>{text.split(/\*\*(.+?)\*\*/).map((part, j) => (j % 2 ? <strong key={j}>{part}</strong> : part))}</>;
}
