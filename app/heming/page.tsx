'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import BirthForm, { type BirthFormState } from '@/components/BirthForm';
import TopicCard, { LevelTag } from '@/components/TopicCard';
import { composeTopic, TOPICS, type TopicKey } from '@/lib/reading/compose';
import { formToBirthInfo } from '@/lib/ziwei/share';
import { generateChart } from '@/lib/ziwei/algorithm';
import type { ZiweiChart } from '@/lib/ziwei/types';

/** Các mặt hay dùng khi đặt hai lá số cạnh nhau. */
const PAIR_TOPICS: TopicKey[] = ['love', 'personality', 'career', 'wealth', 'spirit', 'children'];
const ready = (f: BirthFormState | null): f is BirthFormState =>
  !!(f && f.year && f.month && f.day && f.gender && (f.unknownTime || (f.clockHour !== '' && f.clockMinute !== '')));

export default function HemingPage() {
  const [formA, setFormA] = useState<BirthFormState | null>(null);
  const [formB, setFormB] = useState<BirthFormState | null>(null);
  const [charts, setCharts] = useState<[ZiweiChart, ZiweiChart] | null>(null);
  const [error, setError] = useState('');
  const [topic, setTopic] = useState<TopicKey>('love');
  const result = useRef<HTMLElement>(null);

  const run = () => {
    setError('');
    if (!ready(formA) || !ready(formB)) { setError('Hãy điền đầy đủ ngày giờ sinh của cả hai người.'); return; }
    try {
      setCharts([generateChart(formToBirthInfo(formA)), generateChart(formToBirthInfo(formB))]);
      setTimeout(() => result.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    } catch {
      setCharts(null);
      setError('Không lập được lá số, hãy kiểm tra lại ngày giờ sinh.');
    }
  };

  return (
    <main className="lb-root lb-page">
      <header className="lb-pagebar"><Link href="/">← Trang chủ</Link><Link href="/chart">Lập lá số</Link></header>
      <h1>Xem hợp hai lá số</h1>
      <p className="lb-lead">Nhập ngày giờ sinh của hai người để đọc luận giải của cả hai cạnh nhau.</p>

      <div className="lb-pair">
        <section className="lb-card"><h2>Người thứ nhất</h2><BirthForm hideSubmit onSubmit={() => {}} onFormSave={setFormA} /></section>
        <section className="lb-card"><h2>Người thứ hai</h2><BirthForm hideSubmit onSubmit={() => {}} onFormSave={setFormB} /></section>
      </div>
      <div className="lb-submit">
        <button type="button" className="lb-btn lb-btn-main" onClick={run}>{charts ? 'Xem lại với thông tin mới' : 'Xem hợp'}</button>
        {error && <p role="alert" className="lb-notice">{error}</p>}
      </div>

      {charts && (
        <section ref={result} className="lb-section">
          <div className="lb-presets" role="group" aria-label="Chủ đề">
            {PAIR_TOPICS.map(k => (
              <button key={k} type="button" aria-pressed={topic === k} onClick={() => setTopic(k)}>{TOPICS.find(t => t.key === k)!.label}</button>
            ))}
          </div>
          <div className="lb-pair">
            {charts.map((c, i) => {
              const r = composeTopic(c, topic);
              return (
                <section key={i} className="lb-card">
                  <div className="lb-article-head"><h3>{c.birthInfo.name || (i ? 'Người thứ hai' : 'Người thứ nhất')}</h3><LevelTag level={r.level} /></div>
                  <TopicCard reading={r} />
                </section>
              );
            })}
          </div>
          <p className="lb-source">Đây là luận giải riêng của từng người đặt cạnh nhau để hai người hiểu nhau hơn, không phải kết luận hợp hay khắc.</p>
        </section>
      )}
    </main>
  );
}
