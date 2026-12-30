'use client';
import { useEffect, useRef, useState } from 'react';
import type { ZiweiChart } from '@/lib/ziwei/types';
import { palaceTopic, topicPalace, TOPICS, type TopicKey } from '@/lib/reading/compose';
import { palaceKey, type Period, type PeriodView } from '@/lib/ziwei/board';
import { getDaXianIndexForYear } from '@/lib/ziwei/yunxian-context';
import ChartBoard, { BoardLegend } from './ChartBoard';
import PalaceDetail from './PalaceDetail';
import PalaceList from './PalaceList';
import PeriodSection from './PeriodSection';
import InsightPanel from './InsightPanel';
import ChatPanel from './ChatPanel';
import { SaveBar } from './SavedPeople';
import { useTheme } from './ThemeProvider';

const SECTIONS = [
  { id: 'la-so', label: 'Lá số', icon: 'M4 4h16v16H4zM4 9.3h16M4 14.7h16M9.3 4v5.3M14.7 4v5.3M9.3 14.7V20M14.7 14.7V20' },
  { id: 'van-han', label: 'Vận hạn', icon: 'M5 6h14v14H5zM5 10.5h14M9 3.5V7M15 3.5V7' },
  { id: 'luan-giai', label: 'Luận giải', icon: 'M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500V19.500' },
  { id: 'hoi-dap', label: 'Hỏi đáp', icon: 'M4 5h16v11h-8.500L7 20v-4H4z' },
];
/** Điện thoại dọc: mỗi mục là một màn hình riêng, chuyển bằng thanh dưới cùng (xem globals.css). */
const isPhone = () => window.matchMedia('(max-width: 767px)').matches;

export default function ChartWorkspace({ chart, name, saved, onSave, onReset }: {
  chart: ZiweiChart; name: string; saved: boolean; onSave: (name: string) => boolean; onReset: () => void;
}) {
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
  const [list, setList] = useState(false);
  const pushed = useRef(false);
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
  // Nút lùi của điện thoại đóng bảng chi tiết trước, không rời lá số.
  useEffect(() => {
    const onPop = () => { pushed.current = false; setSheet(false); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const goTo = (id: string) => {
    if (isPhone()) {
      setActive(id);
      window.scrollTo({ top: 0 });
    } else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const closeSheet = () => {
    setSheet(false);
    if (pushed.current) { pushed.current = false; history.back(); }
  };

  const palace = chart.palaces.find(p => p.branch === selected)!;
  const topicOfPalace = palaceTopic(palace.name);

  const selectPalace = (branch: number) => {
    setSelected(branch);
    if (isPhone() && !sheet) { history.pushState(null, '', location.href); pushed.current = true; }
    setSheet(true);
  };
  const selectFromBelow = (branch: number) => { selectPalace(branch); goTo('la-so'); };
  const selectTopic = (t: TopicKey) => {
    setTopic(t);
    const p = chart.palaces.find(x => palaceKey(x.name) === topicPalace(t));
    if (p) setSelected(p.branch);
    goTo('luan-giai');
  };
  const askAbout = (text: string) => {
    closeSheet();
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
    <main className="lb-root lb-app" data-tab={active}>
      <header className="lb-bar no-print">
        <button type="button" className="lb-btn" onClick={onReset}>← Lá số khác</button>
        <nav aria-label="Các phần của trang">
          {SECTIONS.map(s => (
            <button key={s.id} type="button" aria-current={active === s.id ? 'true' : undefined} onClick={() => goTo(s.id)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={s.icon} /></svg>{s.label}
            </button>
          ))}
        </nav>
        <div className="lb-tools">
          <button type="button" className="lb-btn" onClick={copyLink}>{copied ? 'Đã chép' : 'Chép liên kết'}</button>
          <button type="button" className="lb-btn lb-wide" onClick={() => window.print()}>In</button>
          <button type="button" className="lb-btn" onClick={toggle}>{theme === 'dark' ? 'Nền sáng' : 'Nền tối'}</button>
        </div>
      </header>

      <section id="la-so" className="lb-section">
        <SaveBar name={name} saved={saved} onSave={onSave} />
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
          <div className="lb-seg lb-phone" role="group" aria-label="Cách xem lá số">
            <button type="button" aria-pressed={!list} onClick={() => setList(false)}>Bảng</button>
            <button type="button" aria-pressed={list} onClick={() => setList(true)}>Danh sách đủ sao</button>
          </div>
          <div className="lb-seg lb-density" role="group" aria-label="Số sao hiển thị">
            <button type="button" className={full === null ? 'lb-auto-compact' : undefined} aria-pressed={full === null ? undefined : !full} onClick={() => setFull(false)}>Gọn</button>
            <button type="button" className={full === null ? 'lb-auto-full' : undefined} aria-pressed={full === null ? undefined : full} onClick={() => setFull(true)}>Đủ sao</button>
          </div>
        </div>
        <div className="lb-main">
          <div className={list ? 'is-list' : undefined}>
            <ChartBoard chart={chart} name={name} period={period} selected={selected} onSelect={selectPalace} full={full} />
            <BoardLegend />
            <PalaceList chart={chart} period={period} onSelect={selectPalace} />
          </div>
          <aside className={`lb-side no-print${sheet ? ' is-open' : ''}`}>
            <div className="lb-scrim" onClick={closeSheet} />
            <PalaceDetail
              key={selected}
              chart={chart}
              palace={palace}
              period={period}
              topicLabel={TOPICS.find(t => t.key === topicOfPalace)?.label}
              onSelect={selectPalace}
              onRead={() => { closeSheet(); if (topicOfPalace) selectTopic(topicOfPalace); }}
              onAsk={askAbout}
              onClose={closeSheet}
            />
          </aside>
        </div>
      </section>

      <section id="van-han" className="lb-section no-print">
        <h2>Vận hạn</h2>
        <PeriodSection chart={chart} period={period} visible={active === 'van-han'} onChange={setPeriod} onSelect={selectFromBelow} onAsk={askAbout} />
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
