'use client';
import { useState } from 'react';
import type { ZiweiChart } from '@/lib/ziwei/types';
import { vi, BRANCHES_VI, ganzhiVi, palaceVi } from '@/lib/i18n/vi';
import { boshiShenName, jiangQianShenName, suiQianShenName } from '@/lib/ziwei/shier-shen';
import {
  ELEMENT_VI, menhCuc, nayin, periodInfo, periodPalace, tamPhuong, trangSinh, yearBranch, yearStem,
  type Element, type Period,
} from '@/lib/ziwei/board';
import PalaceCell from './PalaceCell';

/** [hàng, cột] của từng địa chi trong lưới 4×4; chi Tý = 0. */
const GRID_POS: [number, number][] = [
  [4, 3], [4, 2], [4, 1], [3, 1], [2, 1], [1, 1], [1, 2], [1, 3], [1, 4], [2, 4], [3, 4], [4, 4],
];
/** Điểm chạm của từng cung trên viền ô giữa (theo %), để vẽ tam phương tứ chính không đè lên chữ. */
const EDGE: [number, number][] = [
  [75, 100], [25, 100], [0, 100], [0, 75], [0, 25], [0, 0], [25, 0], [75, 0], [100, 0], [100, 25], [100, 75], [100, 100],
];
/** Thứ tự đọc của lưới: trái sang phải, trên xuống dưới. */
const ORDER = [5, 6, 7, 8, 4, 9, 3, 10, 2, 1, 0, 11];

interface ChartBoardProps {
  chart: ZiweiChart;
  /** Tên hiện ở ô giữa */
  name?: string;
  period?: Period;
  selected?: number | null;
  onSelect?: (branch: number) => void;
  /** true: đủ sao; false: gọn; null: tự chọn theo bề rộng màn hình */
  full?: boolean | null;
}

export default function ChartBoard({ chart, name, period, selected = null, onSelect, full = null }: ChartBoardProps) {
  const [hover, setHover] = useState<number | null>(null);
  const p: Period = period ?? { view: 'natal', decade: chart.currentDaXianIndex, year: new Date().getFullYear() };
  const { decadeBranch, yearMing, siHua } = periodInfo(chart, p);
  const { yearStem: ys, yearBranch: yb } = chart.lunarInfo;
  const gender = chart.birthInfo.gender;

  // Tuế tiền, Tướng tiền đi theo vận đang xem; Bác Sĩ luôn theo năm sinh.
  const anchor = yearMing ?? (p.view === 'decade' ? decadeBranch : null) ?? yb;
  const focus = hover ?? selected;
  const related = focus === null ? null : tamPhuong(focus);

  return (
    <div className="lb-scroll">
      <div className="lb-board" data-density={full === null ? 'auto' : full ? 'full' : 'compact'}>
        {ORDER.map(branch => {
          const palace = chart.palaces.find(x => x.branch === branch);
          if (!palace) return null;
          const [row, col] = GRID_POS[branch];
          return (
            <div key={branch} style={{ gridRow: row, gridColumn: col, minWidth: 0 }}>
              <PalaceCell
                palace={palace}
                shierShen={{
                  boshi: boshiShenName(ys, gender, branch),
                  jiangQian: jiangQianShenName(anchor, branch),
                  suiQian: suiQianShenName(anchor, branch),
                }}
                trangSinh={trangSinh(chart.wuxingJu, ys, gender, branch)}
                decadeLabel={decadeBranch === null ? undefined : periodPalace(decadeBranch, branch)}
                yearLabel={yearMing === null ? undefined : periodPalace(yearMing, branch)}
                isDecade={decadeBranch === branch}
                isYear={yearMing === branch}
                mark={focus === branch ? 'self' : related?.includes(branch) ? 'related' : undefined}
                overlay={siHua}
                overlayLabel={p.view === 'year' ? 'LN' : 'ĐV'}
                onSelect={() => onSelect?.(branch)}
                onHover={on => setHover(on ? branch : null)}
              />
            </div>
          );
        })}
        <Center chart={chart} name={name} period={p} related={related} />
      </div>
    </div>
  );
}

function Center({ chart, name, period, related }: { chart: ZiweiChart; name?: string; period: Period; related: number[] | null }) {
  const { birthInfo: b, lunarInfo: l } = chart;
  const menh = nayin(l.yearStem, l.yearBranch);
  const pillars = (l.fourPillarsLunar ?? l.fourPillars)?.map(x => vi(x));
  const than = chart.palaces.find(x => x.isShenGong);
  const clock = b.origInput
    ? `${String(b.origInput.clockHour).padStart(2, '0')}:${String(b.origInput.clockMinute).padStart(2, '0')}, giờ ${BRANCHES_VI[b.hour]}`
    : `Giờ ${BRANCHES_VI[b.hour]}`;
  const age = period.year - l.lunarYear + 1;
  const d = b.origInput ?? b;
  const al = l.birthLunar ?? { day: l.lunarDay, month: Math.abs(l.lunarMonth), isLeap: l.isLeapMonth };

  // Hàng có more=true chỉ hiện khi đủ chỗ (ẩn trên điện thoại).
  const rows: { k: string; v: React.ReactNode; more?: boolean }[] = [
    { k: 'Dương lịch', v: `${d.day}/${d.month}/${d.year}` },
    { k: 'Âm lịch', v: `${al.day}/${al.month}${al.isLeap ? ' nhuận' : ''} ${ganzhiVi(l.yearStem, l.yearBranch)}` },
    { k: 'Giờ sinh', v: clock },
    ...(pillars ? [{ k: 'Tứ trụ', v: pillars.join(' · '), more: true }] : []),
    { k: 'Âm dương', v: vi(chart.yinYangGender) || (b.gender === 'male' ? 'Nam' : 'Nữ') },
    { k: 'Bản mệnh', v: <El e={menh.element}>{menh.name}</El> },
    { k: 'Cục', v: vi(chart.wuxingJuName) },
    { k: 'Mệnh – Cục', v: menhCuc(menh.element, chart.wuxingJu), more: true },
    { k: 'Chủ mệnh', v: vi(chart.mingZhu), more: true },
    { k: 'Chủ thân', v: vi(chart.shenZhu), more: true },
    ...(than ? [{ k: 'Thân cư', v: palaceVi(than.name), more: true }] : []),
    ...(age > 0 ? [{ k: 'Năm xem', v: `${ganzhiVi(yearStem(period.year), yearBranch(period.year))} ${period.year}, ${age} tuổi`, more: true }] : []),
  ];

  return (
    <div className="lb-center">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {related && (
          <>
            <polygon points={[related[0], related[2], related[3]].map(x => EDGE[x].join(',')).join(' ')} />
            <line x1={EDGE[related[0]][0]} y1={EDGE[related[0]][1]} x2={EDGE[related[1]][0]} y2={EDGE[related[1]][1]} />
          </>
        )}
      </svg>
      <div className="lb-info">
        <h2>{name || b.name || 'Lá số tử vi'}</h2>
        <dl>
          {rows.map(r => (
            <div key={r.k} className={r.more ? 'lb-more' : undefined}>
              <dt>{r.k}</dt>
              <dd>{r.v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function El({ e, children }: { e: Element; children: React.ReactNode }) {
  return <b className={`el-${e}`}>{children}</b>;
}

/** Chú giải màu ngũ hành và chữ viết tắt độ sáng. */
export function BoardLegend() {
  return (
    <div className="lb-legend">
      <span>
        {(Object.keys(ELEMENT_VI) as Element[]).map(e => <b key={e} className={`el-${e}`}>{ELEMENT_VI[e]}</b>)}
      </span>
      <span>M miếu · V vượng · Đ đắc · L lợi · B bình hòa · K kém sáng · H hãm</span>
      <span>Trái: cát tinh · Phải: hung tinh, tạp tinh</span>
    </div>
  );
}
