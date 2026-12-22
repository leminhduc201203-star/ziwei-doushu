'use client';
import { useEffect, useRef, useState } from 'react';
import type { ZiweiChart } from '@/lib/ziwei/types';
import { TOPICS, type TopicKey } from '@/lib/reading/client';
import { palaceKey, type Period, type PeriodView } from '@/lib/ziwei/board';
import { getDaXianIndexForYear } from '@/lib/ziwei/yunxian-context';
import ChartBoard, { BoardLegend } from './ChartBoard';
import PalaceDetail from './PalaceDetail';
import PeriodSection from './PeriodSection';
import InsightPanel, { palaceTopic, TOPIC_PALACE } from './InsightPanel';
import ChatPanel from './ChatPanel';
import { useTheme } from './ThemeProvider';

const SECTIONS = [
  { id: 'la-so', label: 'Lá số' },
  { id: 'van-han', label: 'Vận hạn' },
  { id: 'luan-giai', label: 'Luận giải' },
  { id: 'hoi-dap', label: 'Hỏi đáp' },
];
const goTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

export default function ChartWorkspace({ chart, onReset }: { chart: ZiweiChart; onReset: () => void }) {
  const { theme, toggle } = useTheme();
  const [selected, setSelected] = useState(chart.mingGongBranch);
  const [sheet, setSheet] = useState(false);
  const [topic, setTopic] = useState<TopicKey>('overview');
  const [period, setPeriod] = useState<Period>(() => ({
    view: 'natal', decade: chart.currentDaXianIndex, year: new Date().getFullYear(),
  }));
  const [full, setFull] = useState<boolean | null>(null);
  const [ask, setAsk] = useState<{ text: string; n: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const [active, setActive] = useState(SECTIONS[0].id);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Đánh dấu phần đang xem trên thanh điều hướng.
  useEffect(() => {
    const io = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: '-30% 0px -65% 0px' },
    );
    SECTIONS.forEach(s => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSheet(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sheet]);

  const palace = chart.palaces.find(p => p.branch === selected)!;
  const topicOfPalace = palaceTopic(palace.name);

  const selectPalace = (branch: number) => { setSelected(branch); setSheet(true); };
  const selectFromBelow = (branch: number) => { selectPalace(branch); goTo('la-so'); };
  const selectTopic = (t: TopicKey) => {
    setTopic(t);
    const p = chart.palaces.find(x => palaceKey(x.name) === TOPIC_PALACE[t]);
    if (p) setSelected(p.branch);
    goTo('luan-giai');
  };
  const askAbout = (text: string) => {
    setSheet(false);
    setAsk(a => ({ text, n: (a?.n ?? 0) + 1 }));
    goTo('hoi-dap');
  };
  const setView = (view: PeriodView) => setPeriod(p => ({
    ...p, view, decade: view === 'year' ? getDaXianIndexForYear(chart, p.year) : p.decade < 0 && view === 'decade' ? 0 : p.decade,
  }));
  const setYear = (year: number) => setPeriod({ view: 'year', year, decade: getDaXianIndexForYear(chart, year) });

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopied(true);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch { window.prompt('Sao chép liên kết này:', location.href); }
  };

  const minYear = chart.lunarInfo.lunarYear;
  const dx = chart.daXians[period.decade];

  return (
    <main className="lb-root">
      <header className="lb-bar no-print">
        <button type="button" className="lb-btn" onClick={onReset}>← Lá số khác</button>
        <nav aria-label="Các phần của trang">
          {SECTIONS.map(s => (
            <button key={s.id} type="button" aria-current={active === s.id ? 'true' : undefined} onClick={() => goTo(s.id)}>{s.label}</button>
          ))}
        </nav>
        <div className="lb-tools">
          <button type="button" className="lb-btn" onClick={copyLink}>{copied ? 'Đã chép' : 'Chép liên kết'}</button>
          <button type="button" className="lb-btn lb-wide" onClick={() => window.print()}>In</button>
          <button type="button" className="lb-btn" onClick={toggle}>{theme === 'dark' ? 'Nền sáng' : 'Nền tối'}</button>
        </div>
      </header>

      <section id="la-so" className="lb-section">
        <div className="lb-controls no-print">
          <div className="lb-seg" role="group" aria-label="Lớp vận hạn trên lá số">
            <button type="button" aria-pressed={period.view === 'natal'} onClick={() => setView('natal')}>Bản mệnh</button>
            <button type="button" aria-pressed={period.view === 'decade'} onClick={() => setView('decade')}>
              Đại vận{dx && period.view !== 'natal' ? ` ${dx.startAge}–${dx.endAge}` : ''}
            </button>
            <button type="button" aria-pressed={period.view === 'year'} onClick={() => setView('year')}>Năm {period.year}</button>
          </div>
          {period.view === 'year' && (
            <div className="lb-seg">
              <button type="button" aria-label="Năm trước" disabled={period.year <= minYear} onClick={() => setYear(period.year - 1)}>‹</button>
              <button type="button" aria-label="Năm sau" disabled={period.year >= minYear + 119} onClick={() => setYear(period.year + 1)}>›</button>
            </div>
          )}
          <div className="lb-seg lb-density" role="group" aria-label="Số sao hiển thị">
            <button type="button" className={full === null ? 'lb-auto-compact' : undefined} aria-pressed={full === null ? undefined : !full} onClick={() => setFull(false)}>Gọn</button>
            <button type="button" className={full === null ? 'lb-auto-full' : undefined} aria-pressed={full === null ? undefined : full} onClick={() => setFull(true)}>Đủ sao</button>
          </div>
        </div>
        <div className="lb-main">
          <div>
            <ChartBoard chart={chart} period={period} selected={selected} onSelect={selectPalace} full={full} />
            <BoardLegend />
          </div>
          <aside className={`lb-side no-print${sheet ? ' is-open' : ''}`}>
            <div className="lb-scrim" onClick={() => setSheet(false)} />
            <PalaceDetail
              key={selected}
              chart={chart}
              palace={palace}
              period={period}
              topicLabel={TOPICS.find(t => t.key === topicOfPalace)?.label}
              onSelect={selectPalace}
              onRead={() => { setSheet(false); if (topicOfPalace) selectTopic(topicOfPalace); }}
              onAsk={askAbout}
              onClose={() => setSheet(false)}
            />
          </aside>
        </div>
      </section>

      <section id="van-han" className="lb-section no-print">
        <h2>Vận hạn</h2>
        <PeriodSection chart={chart} period={period} onChange={setPeriod} onSelect={selectFromBelow} onAsk={askAbout} />
      </section>

      <section id="luan-giai" className="lb-section">
        <h2>Luận giải</h2>
        <InsightPanel chart={chart} topic={topic} onTopic={selectTopic} onAsk={askAbout} />
      </section>

      <section id="hoi-dap" className="lb-section no-print">
        <ChatPanel chart={chart} ask={ask} />
      </section>
    </main>
  );
}
