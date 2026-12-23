import type { ZiweiChart } from '@/lib/ziwei/types';
import { vi, palaceVi } from '@/lib/i18n/vi';
import { BRIGHTNESS, groupStars, periodInfo, starElement, type Period } from '@/lib/ziwei/board';
import { HoaBadge } from './PalaceCell';

/** 12 cung xếp dọc, đủ mọi sao: dùng trên điện thoại thay cho bảng phải kéo ngang. */
export default function PalaceList({ chart, period, onSelect }: { chart: ZiweiChart; period: Period; onSelect: (branch: number) => void }) {
  const { decadeBranch, yearMing, siHua } = periodInfo(chart, period);
  const rows = Array.from({ length: 12 }, (_, i) => chart.palaces.find(p => p.branch === (chart.mingGongBranch - i + 12) % 12)!);
  return (
    <div className="lb-list">
      {rows.map(p => {
        const { major, good, bad } = groupStars(p.stars);
        const now = [decadeBranch === p.branch && 'Đại vận', yearMing === p.branch && `Năm ${period.year}`].filter(Boolean).join(' · ');
        return (
          <button key={p.branch} type="button" onClick={() => onSelect(p.branch)}>
            <span className="lb-list-head">
              <b>{palaceVi(p.name)}{p.isShenGong && ' (Thân)'}</b>
              {now && <em>{now}</em>}
              {p.daXianAge && <small>{p.daXianAge[0]}–{p.daXianAge[1]} tuổi</small>}
            </span>
            <span className="lb-list-major">
              {major.length === 0 && <i>Không có chính tinh</i>}
              {major.map(s => (
                <span key={s.name}>
                  <b className={`el-${starElement(s.name)}`}>{vi(s.name)}</b>
                  {s.brightnessRaw && <small>{BRIGHTNESS[s.brightnessRaw]?.label}</small>}
                  {s.siHua && <HoaBadge siHua={s.siHua} />}
                  {siHua[s.name] && <HoaBadge siHua={siHua[s.name]} label={period.view === 'year' ? 'LN' : 'ĐV'} />}
                </span>
              ))}
            </span>
            {[['Sao tốt', good], ['Sao xấu, sao phụ', bad]].map(([k, stars]) => (stars as typeof good).length > 0 && (
              <span key={k as string} className="lb-list-minor">
                <small>{k as string}: </small>
                {(stars as typeof good).map((s, i) => (
                  <span key={s.name}>{i > 0 && ', '}{vi(s.name)}{s.siHua && ` Hóa ${vi(s.siHua)}`}{siHua[s.name] && <HoaBadge siHua={siHua[s.name]} label={period.view === 'year' ? 'LN' : 'ĐV'} />}</span>
                ))}
              </span>
            ))}
          </button>
        );
      })}
    </div>
  );
}
