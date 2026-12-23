'use client';
import { useRef } from 'react';
import type { Palace, Star, ZiweiChart } from '@/lib/ziwei/types';
import { vi, ganzhiVi, palaceVi } from '@/lib/i18n/vi';
import {
  BRIGHTNESS, groupStars, MAJOR_STAR_NOTE, palaceKey, PALACE_NOTE, periodInfo, starElement, tamPhuong, trangSinh,
  type Period,
} from '@/lib/ziwei/board';
import { HoaBadge } from './PalaceCell';

interface Props {
  chart: ZiweiChart;
  palace: Palace;
  period: Period;
  topicLabel?: string;
  onSelect: (branch: number) => void;
  onRead: () => void;
  onAsk: (question: string) => void;
  onClose: () => void;
}

/** Thẻ chi tiết của cung đang chọn: sao, ý nghĩa, cung liên quan và lối sang bài luận giải. */
export default function PalaceDetail({ chart, palace, period, topicLabel, onSelect, onRead, onAsk, onClose }: Props) {
  const { major, good, bad } = groupStars(palace.stars);
  const { siHua } = periodInfo(chart, period);
  const periodLabel = period.view === 'year' ? 'LN' : 'ĐV';
  const name = palaceVi(palace.name);
  const [, opposite, triA, triB] = tamPhuong(palace.branch);
  const palaceAt = (b: number) => chart.palaces.find(p => p.branch === b)!;
  const l = chart.lunarInfo;
  const startY = useRef(0); // vuốt đầu bảng xuống để đóng

  const badges = (s: Star) => (
    <>
      {s.siHua && <HoaBadge siHua={s.siHua} />}
      {siHua[s.name] && <HoaBadge siHua={siHua[s.name]} label={periodLabel} />}
    </>
  );
  const chips = (stars: Star[]) => stars.map(s => {
    const e = starElement(s.name);
    const br = s.brightnessRaw ? BRIGHTNESS[s.brightnessRaw] : undefined;
    return (
      <span key={s.name} className={`lb-chip${e ? ` el-${e}` : ''}`} title={br?.label}>
        {vi(s.name)}{br && <small>({br.short})</small>}{badges(s)}
      </span>
    );
  });

  return (
    <div className="lb-detail">
      <header
        onTouchStart={e => { startY.current = e.touches[0].clientY; }}
        onTouchEnd={e => { if (e.changedTouches[0].clientY - startY.current > 60) onClose(); }}
      >
        <div>
          <h3>Cung {name}{palace.isShenGong && ' (Thân cư)'}</h3>
          <p>
            {ganzhiVi(palace.stem, palace.branch)}
            {palace.daXianAge && ` · Đại vận ${palace.daXianAge[0]}–${palace.daXianAge[1]} tuổi`}
            {` · ${trangSinh(chart.wuxingJu, l.yearStem, chart.birthInfo.gender, palace.branch)}`}
          </p>
        </div>
        <button type="button" className="lb-close" onClick={onClose} aria-label="Đóng">×</button>
      </header>

      <p className="lb-lead">{PALACE_NOTE[palaceKey(palace.name)]}</p>

      <h4>Chính tinh</h4>
      {major.length === 0 && (
        <p className="lb-muted">
          Cung này không có chính tinh
          {palace.borrowedStars?.length ? `, xem theo ${palace.borrowedStars.map(vi).join(', ')} ở cung đối diện` : ''}.
        </p>
      )}
      <ul className="lb-major-list">
        {major.map(s => (
          <li key={s.name}>
            <div>
              <b className={`el-${starElement(s.name)}`}>{vi(s.name)}</b>
              {s.brightnessRaw && <span className="lb-muted">{BRIGHTNESS[s.brightnessRaw]?.label}</span>}
              {badges(s)}
            </div>
            <p>{MAJOR_STAR_NOTE[s.name]}</p>
          </li>
        ))}
      </ul>

      {good.length > 0 && <><h4>Sao tốt</h4><div className="lb-chips">{chips(good)}</div></>}
      {bad.length > 0 && <><h4>Sao xấu và sao phụ khác</h4><div className="lb-chips">{chips(bad)}</div></>}

      <h4>Cung liên quan</h4>
      <div className="lb-related">
        {([['Đối diện', opposite], ['Cung hợp', triA], ['Cung hợp', triB]] as [string, number][]).map(([k, b]) => {
          const p = palaceAt(b);
          const stars = p.stars.filter(s => s.type === 'major').map(s => vi(s.name)).join(', ');
          return (
            <button key={b} type="button" onClick={() => onSelect(b)}>
              <small>{k}</small>
              <b>{palaceVi(p.name)}</b>
              <span>{stars || 'Không có chính tinh'}</span>
            </button>
          );
        })}
      </div>

      <div className="lb-actions">
        {topicLabel && <button type="button" className="lb-btn lb-btn-main" onClick={onRead}>Đọc luận giải: {topicLabel}</button>}
        <button type="button" className="lb-btn" onClick={() => onAsk(`Cung ${name} của tôi nói lên điều gì?`)}>Hỏi về cung này</button>
      </div>
    </div>
  );
}
