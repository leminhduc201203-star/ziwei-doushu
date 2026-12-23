import { LEVEL_LABEL, type TopicReading } from '@/lib/reading/compose';

export const LevelTag = ({ level }: { level: TopicReading['level'] }) => <span className={`lb-level is-${level}`}>{LEVEL_LABEL[level]}</span>;

const List = ({ title, kind, items }: { title: string; kind: string; items: string[] }) => (
  <section className={`lb-points is-${kind}`}>
    <h4>{title}</h4>
    <ul>{items.map(x => <li key={x}>{x}</li>)}</ul>
  </section>
);

/** Nội dung một chủ đề: điểm tốt, điểm chưa tốt, nên làm gì, và thời gian này. */
export default function TopicCard({ reading: r }: { reading: TopicReading }) {
  return (
    <div className="lb-topic-body">
      {r.summary && <p className="lb-summary">{r.summary}</p>}
      <div className="lb-two">
        <List title="Điểm tốt" kind="good" items={r.good} />
        <List title="Điểm chưa tốt" kind="bad" items={r.bad} />
      </div>
      <List title="Nên làm gì" kind="tip" items={r.tips} />
      {r.now.length > 0 && <List title="Thời gian này" kind="now" items={r.now} />}
      <p className="lb-source">{r.basis}</p>
    </div>
  );
}
