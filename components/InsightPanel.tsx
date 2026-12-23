'use client';
import { useMemo } from 'react';
import type { ZiweiChart } from '@/lib/ziwei/types';
import { composeAll, TOPICS, type TopicKey } from '@/lib/reading/compose';
import TopicCard, { LevelTag } from './TopicCard';

interface Props {
  chart: ZiweiChart;
  topic: TopicKey;
  onTopic: (t: TopicKey) => void;
  onAsk: (question: string) => void;
}

/** Phần luận giải: mỗi lần hiện một chủ đề; Tổng quan có bảng nhìn nhanh các mặt. */
export default function InsightPanel({ chart, topic, onTopic, onAsk }: Props) {
  const readings = useMemo(() => composeAll(chart), [chart]);
  const index = TOPICS.findIndex(t => t.key === topic);
  const reading = readings[index];
  const { label, about } = TOPICS[index];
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

      <div className="lb-article">
        <div className="lb-article-head">
          <h3>{label}</h3>
          <LevelTag level={reading.level} />
          <button type="button" className="lb-btn no-print" onClick={() => onAsk(`Giải thích thêm về ${label.toLowerCase()} của tôi, nói thật dễ hiểu.`)}>
            Hỏi thêm về mục này
          </button>
        </div>
        <p className="lb-muted">{about}</p>

        <TopicCard reading={reading} />

        {topic === 'overview' && (
          <section className="lb-quick">
            <h4>Nhìn nhanh từng mặt</h4>
            <div>
              {readings.slice(2).map(r => (
                <button key={r.topic} type="button" onClick={() => onTopic(r.topic)}>
                  <b>{r.label}</b><LevelTag level={r.level} />
                </button>
              ))}
            </div>
            <p className="lb-source">Mức này tính từ số sao tốt, sao xấu và độ sáng của sao; chỉ để biết nên chú ý mặt nào trước, không phải điểm số cuộc đời.</p>
          </section>
        )}

        <div className="lb-pager no-print">
          {prev ? <button type="button" className="lb-btn" onClick={() => onTopic(prev.key)}>← {prev.label}</button> : <span />}
          {next && <button type="button" className="lb-btn" onClick={() => onTopic(next.key)}>{next.label} →</button>}
        </div>
        <p className="lb-source">
          Nội dung để tham khảo, không thay cho tư vấn y tế, pháp lý hay tài chính. <a href="/knowledge">Tìm hiểu cách xem lá số</a>
        </p>
      </div>
    </div>
  );
}
