'use client';
import { useEffect, useRef } from 'react';
import type { ZiweiChart } from '@/lib/ziwei/types';
import { vi, ganzhiVi, palaceVi } from '@/lib/i18n/vi';
import { getDaXianIndexForYear, getDaXianYears } from '@/lib/ziwei/yunxian-context';
import { periodInfo, yearBranch, yearStem, type Period } from '@/lib/ziwei/board';
import { SIHUA_CLASS } from './PalaceCell';

interface Props {
  chart: ZiweiChart;
  period: Period;
  /** mục này đang được xem; trên điện thoại, mục ẩn chưa có bề rộng để cuộn */
  visible?: boolean;
  onChange: (p: Period) => void;
  onSelect: (branch: number) => void;
  onAsk: (q: string) => void;
}

const HOA_NOTE: Record<string, string> = {
  禄: 'Thuận lợi, có thu hoạch', 权: 'Chủ động, thêm trách nhiệm', 科: 'Có tiếng tốt, có người giúp', 忌: 'Vướng mắc, cần cẩn thận',
};

/** Vận hạn: dải đại vận, mười năm của đại vận đang chọn và tứ hóa của vận đó rơi vào cung nào. */
export default function PeriodSection({ chart, period, visible, onChange, onSelect, onAsk }: Props) {
  const strip = useRef<HTMLDivElement>(null);
  const thisYear = new Date().getFullYear();
  const years = getDaXianYears(chart, period.decade);
  const dx = chart.daXians[period.decade];
  const { siHua, decadeBranch, yearMing } = periodInfo(chart, period);
  const ageOf = (y: number) => y - chart.lunarInfo.lunarYear + 1;

  // Đưa đại vận đang chọn vào giữa dải, chỉ cuộn ngang dải đó.
  useEffect(() => {
    const el = strip.current?.children[period.decade] as HTMLElement | undefined;
    if (el && strip.current) strip.current.scrollTo({ left: el.offsetLeft - strip.current.clientWidth / 2 + el.offsetWidth / 2 });
  }, [period.decade, visible]);

  const mingBranch = period.view === 'year' ? yearMing : decadeBranch;
  const mingPalace = mingBranch === null ? undefined : chart.palaces.find(p => p.branch === mingBranch);
  const what = period.view === 'year' ? `năm ${period.year}` : dx ? `đại vận ${dx.startAge}–${dx.endAge} tuổi` : '';

  return (
    <div>
      <div className="lb-strip" ref={strip}>
        {chart.daXians.map((d, i) => {
          const stars = chart.palaces.find(p => p.branch === d.palaceBranch)?.stars.filter(s => s.type === 'major') ?? [];
          return (
            <button
              key={d.startAge}
              type="button"
              aria-pressed={period.decade === i && period.view !== 'natal'}
              className={i === chart.currentDaXianIndex ? 'is-now' : undefined}
              onClick={() => {
                const ys = getDaXianYears(chart, i);
                onChange({ view: 'decade', decade: i, year: ys.includes(period.year) ? period.year : ys[0] });
              }}
            >
              <b>{d.startAge}–{d.endAge}</b>
              <span>{palaceVi(d.palaceName)}</span>
              <small>{stars.map(s => vi(s.name)).join(', ') || 'Không có chính tinh'}</small>
              {i === chart.currentDaXianIndex && <em>Hiện tại</em>}
            </button>
          );
        })}
      </div>

      {years.length > 0 && (
        <div className="lb-years">
          {years.map(y => (
            <button
              key={y}
              type="button"
              aria-pressed={period.view === 'year' && period.year === y}
              className={y === thisYear ? 'is-now' : undefined}
              onClick={() => onChange({ view: 'year', decade: getDaXianIndexForYear(chart, y), year: y })}
            >
              <b>{y}</b>
              <span>{ganzhiVi(yearStem(y), yearBranch(y))}</span>
              <small>{ageOf(y)} tuổi</small>
            </button>
          ))}
        </div>
      )}

      {period.view === 'natal' || !mingPalace ? (
        <p className="lb-muted lb-period-note">Chọn một đại vận hoặc một năm để biết giai đoạn đó mặt nào thuận, mặt nào cần cẩn thận. Lá số cũng đổi theo.</p>
      ) : (
        <div className="lb-period">
          <p>
            Trọng tâm của {what} là{' '}
            <button type="button" className="lb-link" onClick={() => onSelect(mingPalace.branch)}>cung {palaceVi(mingPalace.name)}</button>
            . Bốn điểm đáng chú ý:
          </p>
          <div className="lb-hoa-grid">
            {Object.entries(siHua).map(([star, h]) => {
              const at = chart.palaces.find(p => p.stars.some(s => s.name === star));
              return (
                <button key={h} type="button" className={`lb-hoa-card lb-hoa-${SIHUA_CLASS[h]}`} disabled={!at} onClick={() => at && onSelect(at.branch)}>
                  <b>{HOA_NOTE[h]}</b>
                  <span>{at ? `Cung ${palaceVi(at.name)}` : vi(star)}</span>
                  <small>{vi(star)} Hóa {vi(h)}</small>
                </button>
              );
            })}
          </div>
          <button type="button" className="lb-btn" onClick={() => onAsk(`Trong ${what}, tôi nên chú ý điều gì về công việc, tiền bạc, tình cảm và sức khỏe?`)}>
            Hỏi về {what}
          </button>
        </div>
      )}
    </div>
  );
}
