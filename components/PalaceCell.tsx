'use client';
import type { Palace, Star } from '@/lib/ziwei/types';
import { vi, ganzhiVi, palaceVi } from '@/lib/i18n/vi';
import { BRIGHTNESS, groupStars, isKeyStar, starElement } from '@/lib/ziwei/board';

interface ShierShenDisplay {
  boshi: string;
  jiangQian: string;
  suiQian: string;
}

export interface PalaceCellProps {
  palace: Palace;
  shierShen?: ShierShenDisplay;
  trangSinh?: string;
  /** Nhãn cung của đại vận / lưu niên đang xem, ví dụ "QUAN". */
  decadeLabel?: string;
  yearLabel?: string;
  /** bản cung đang chọn, hoặc nằm trong tam phương tứ chính của cung đang chọn */
  mark?: 'self' | 'related';
  isDecade?: boolean;
  isYear?: boolean;
  /** Tứ hóa của vận đang xem: tên sao → 禄/权/科/忌 */
  overlay?: Record<string, string>;
  overlayLabel?: string;
  onSelect?: () => void;
  onHover?: (on: boolean) => void;
}

export const SIHUA_CLASS: Record<string, string> = { 禄: 'lu', 权: 'quan', 科: 'ke', 忌: 'ji' };

export function HoaBadge({ siHua, label }: { siHua: string; label?: string }) {
  return (
    <span
      className={`lb-hoa lb-hoa-${SIHUA_CLASS[siHua]}${label ? ' lb-hoa-period' : ''}`}
      title={`${label === 'ĐV' ? 'Đại vận' : label === 'LN' ? 'Lưu niên' : 'Bản mệnh'}: Hóa ${vi(siHua)}`}
    >
      {label && <i>{label}</i>}
      <b>{vi(siHua)}</b>
    </span>
  );
}

function StarName({ star, overlay, overlayLabel, major }: {
  star: Star; overlay?: Record<string, string>; overlayLabel?: string; major?: boolean;
}) {
  const el = starElement(star.name);
  const br = star.brightnessRaw ? BRIGHTNESS[star.brightnessRaw] : undefined;
  const periodHoa = overlay?.[star.name];
  // Sao phụ chỉ hiện ở chế độ đầy đủ, trừ khi nó đang mang tứ hóa.
  const minor = !major && !isKeyStar(star.name) && !star.siHua && !periodHoa;
  return (
    <span
      className={`lb-star${major ? ' lb-major' : isKeyStar(star.name) ? ' lb-key' : ''}${minor ? ' lb-minor' : ''}${el ? ` el-${el}` : ''}`}
      title={br ? `${vi(star.name)}: ${br.label}` : undefined}
    >
      {vi(star.name)}
      {br && <small>{`(${br.short})`}</small>}
      {star.siHua && <HoaBadge siHua={star.siHua} />}
      {periodHoa && <HoaBadge siHua={periodHoa} label={overlayLabel} />}
    </span>
  );
}

export default function PalaceCell({
  palace, shierShen, trangSinh, decadeLabel, yearLabel, mark, isDecade, isYear,
  overlay, overlayLabel, onSelect, onHover,
}: PalaceCellProps) {
  const { major, good, bad } = groupStars(palace.stars);
  const starProps = { overlay, overlayLabel };
  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={mark === 'self'}
      aria-label={`Cung ${palaceVi(palace.name)}, ${ganzhiVi(palace.stem, palace.branch)}`}
      onClick={onSelect}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect?.(); } }}
      onMouseEnter={() => onHover?.(true)}
      onMouseLeave={() => onHover?.(false)}
      className={`lb-cell${mark ? ` is-${mark}` : ''}${isDecade ? ' is-decade' : ''}${isYear ? ' is-year' : ''}`}
    >
      <div className="lb-head">
        <span className="lb-ganzhi">{ganzhiVi(palace.stem, palace.branch)}</span>
        <span className={`lb-name${palace.isMingGong ? ' is-menh' : ''}`}>
          {palaceVi(palace.name)}
          {palace.isShenGong && <em title="Cung Thân nằm ở đây">Thân</em>}
        </span>
        <span className="lb-age" title="Đại vận (tuổi mụ)">
          {palace.daXianAge ? `${palace.daXianAge[0]}–${palace.daXianAge[1]}` : ''}
        </span>
      </div>

      <div className="lb-majors">
        {major.length
          ? major.map(s => <StarName key={s.name} star={s} major {...starProps} />)
          : <span className="lb-empty">Vô chính diệu</span>}
      </div>

      <div className="lb-cols">
        <div>{good.map(s => <StarName key={s.name} star={s} {...starProps} />)}</div>
        <div>{bad.map(s => <StarName key={s.name} star={s} {...starProps} />)}</div>
      </div>

      {shierShen && (
        <div className="lb-shen lb-minor">
          <span data-shier-shen="boshi">{vi(shierShen.boshi)}</span><span data-shier-shen="jiangQian">{vi(shierShen.jiangQian)}</span><span data-shier-shen="suiQian">{vi(shierShen.suiQian)}</span>
        </div>
      )}
      <div className="lb-foot">
        <span className="lb-dv">{decadeLabel && `ĐV.${decadeLabel}`}</span>
        <span className="lb-ts">{trangSinh}</span>
        <span className="lb-ln">{yearLabel && `LN.${yearLabel}`}</span>
      </div>
    </div>
  );
}
