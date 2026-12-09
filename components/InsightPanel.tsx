'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ZiweiChart, Palace } from '@/lib/ziwei/types';
import type { TimeView } from './TimeNav';
import { vi, palaceVi } from '@/lib/i18n/vi';
import { fetchReading, TOPICS, type Reading, type TopicKey } from '@/lib/reading/client';
import ReadingSections from './ReadingSections';
import { useTopicVi } from './useTopicVi';

/**
 * Khung luận giải: lấy nguyên văn từ "Bộ dữ liệu luận giải v4.0" của repo gốc
 * (qua /api/reading). Không dùng AI. Mỗi lần chỉ hiện một chủ đề, chia thành từng mục riêng.
 */

interface SelectedSiHua {
  starName: string;
  siHua: string;
  view: TimeView;
}

interface InsightPanelProps {
  chart: ZiweiChart;
  selectedPalace?: Palace | null;
  /** Giữ để tương thích; bộ dữ liệu không có luận giải riêng cho phi hóa. */
  selectedSiHua?: SelectedSiHua | null;
}

/** Bấm vào cung nào thì mở chủ đề tương ứng. Khóa là tên cung đã bỏ chữ 宫 ở cuối
 *  (iztro đặt tên `夫妻`, `仆役`…, riêng cung Mệnh là `命宫`). */
const PALACE_TOPIC: Record<string, TopicKey> = {
  '命': 'overview', '兄弟': 'family', '夫妻': 'love', '子女': 'children',
  '财帛': 'wealth', '疾厄': 'health', '迁移': 'move', '交友': 'friends',
  '仆役': 'friends', '奴仆': 'friends', '官禄': 'career', '田宅': 'home',
  '福德': 'spirit', '父母': 'parents',
};
const palaceTopic = (name: string): TopicKey | undefined => PALACE_TOPIC[name.replace(/宫$/, '')];

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; reading: Reading };

export default function InsightPanel({ chart, selectedPalace }: InsightPanelProps) {
  const [state, setState] = useState<State>({ status: 'loading' });
  const [activeTopic, setActiveTopic] = useState<TopicKey>('overview');
  const scrollRef = useRef<HTMLDivElement>(null);
  const { year, month, day, hour, gender } = chart.birthInfo;

  // Tải luận giải của lá số.
  useEffect(() => {
    const ctrl = new AbortController();
    setState({ status: 'loading' });
    fetchReading({ year, month, day, hour, gender }, fetch, ctrl.signal)
      .then(reading => setState({ status: 'ready', reading }))
      .catch(err => {
        if (ctrl.signal.aborted) return;
        setState({ status: 'error', message: err instanceof Error ? err.message : 'Không tải được luận giải.' });
      });
    return () => ctrl.abort();
  }, [year, month, day, hour, gender]);

  // Bấm cung → chuyển sang chủ đề của cung đó.
  useEffect(() => {
    if (!selectedPalace) return;
    const t = palaceTopic(selectedPalace.name);
    if (t) setActiveTopic(t);
  }, [selectedPalace]);

  // Đổi chủ đề thì cuộn lên đầu.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [activeTopic]);

  // Chính tinh đầu tiên của cung Mệnh trên lá số đang hiển thị, để đối chiếu với bộ dữ liệu.
  const chartMingStar = useMemo(() => {
    const ming = chart.palaces.find(p => p.name === '命宫');
    return ming?.stars.find(s => s.type === 'major')?.name ?? null;
  }, [chart]);

  const reading = state.status === 'ready' ? state.reading : null;
  const topicVi = useTopicVi(reading ? { year, month, day, hour, gender } : null, reading, activeTopic);

  const mismatch = state.status === 'ready' && state.reading.ms !== chartMingStar;
  const topicLabel = TOPICS.find(t => t.key === activeTopic)?.label;
  const palaceHint = selectedPalace && palaceTopic(selectedPalace.name) === activeTopic
    ? `Cung ${palaceVi(selectedPalace.name)}`
    : null;

  return (
    <div className="flex flex-col h-[min(44rem,80dvh)] min-h-0 min-w-0 rounded-xl overflow-hidden card-glass">

      {/* ── Chủ đề ── */}
      <div className="flex-shrink-0 px-2 pt-2.5 pb-2" style={{ borderBottom: '1px solid var(--bdr-med)' }}>
        <div className="flex gap-1 overflow-x-auto pb-0.5 sm:grid sm:grid-cols-5 sm:overflow-visible sm:pb-0">
          {TOPICS.map(t => {
            const isActive = activeTopic === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={(e) => {
                  setActiveTopic(t.key);
                  e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                }}
                aria-pressed={isActive}
                className="whitespace-nowrap flex-shrink-0 px-3 sm:px-0 py-1.5 text-[11px] font-medium rounded-lg transition-all duration-150"
                style={{
                  background: isActive ? 'var(--ac-bg)' : 'transparent',
                  border: `1px solid ${isActive ? 'var(--ac-bdr)' : 'var(--bdr-med)'}`,
                  color: isActive ? 'var(--ac)' : 'var(--tx-3)',
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Nội dung ── */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain p-3 min-h-0">
        {state.status === 'loading' && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="text-4xl mb-3" style={{ color: 'var(--ac)', opacity: 0.15 }}>✦</div>
            <p className="text-[12px] animate-pulse" style={{ color: 'var(--tx-3)' }}>
              Đang tra bộ dữ liệu luận giải… (lần đầu có thể mất vài giây)
            </p>
          </div>
        )}

        {state.status === 'error' && (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <p className="text-[13px] leading-relaxed" style={{ color: 'var(--tx-2)' }}>{state.message}</p>
          </div>
        )}

        {state.status === 'ready' && (
          <>
            <div className="text-[11px] mb-3 flex items-center gap-1.5" style={{ color: 'var(--tx-3)' }}>
              <span style={{ color: 'var(--ac)' }}>✦</span>
              <span className="tracking-widest" style={{ color: 'var(--ac)', fontWeight: 600 }}>{topicLabel}</span>
              {palaceHint && <span className="tracking-widest">· {palaceHint}</span>}
            </div>
            {mismatch && (
              <p className="text-[11px] mb-3 leading-relaxed rounded-lg px-2.5 py-2"
                 style={{ color: 'var(--tx-2)', border: '1px solid var(--bdr-med)' }}>
                Lưu ý: bộ dữ liệu ghi chính tinh cung Mệnh là {vi(state.reading.ms) || 'vô chính diệu'},
                khác với lá số đang hiển thị ({vi(chartMingStar) || 'vô chính diệu'}). Luận giải có thể không khớp hoàn toàn.
              </p>
            )}
            {topicVi.pending && (
              <p className="text-[11px] mb-3 animate-pulse" style={{ color: 'var(--tx-3)' }}>
                Đang dịch nốt phần còn lại của mục này…
              </p>
            )}
            {topicVi.failed && !topicVi.pending && (
              <p className="text-[11px] mb-3" style={{ color: 'var(--tx-3)' }}>
                Chưa dịch được một số đoạn của mục này nên tạm ẩn; mở lại sau ít phút để xem đầy đủ.
              </p>
            )}
            {topicVi.text.trim()
              ? <ReadingSections key={activeTopic + topicVi.text.length} text={topicVi.text} />
              : !topicVi.pending && <p className="text-[12px]" style={{ color: 'var(--tx-3)' }}>Chủ đề này không có nội dung.</p>}
          </>
        )}
      </div>

      {/* ── Nguồn ── */}
      <div className="flex-shrink-0 px-3 py-2 text-[10px] leading-relaxed" style={{ borderTop: '1px solid var(--bdr-med)', color: 'var(--tx-3)' }}>
        Nội dung từ{' '}
        <a href="https://github.com/Renhuai123/ziwei-doushu/releases/tag/v4.0-13d" target="_blank" rel="noreferrer"
           style={{ color: 'var(--ac)' }}>
          Bộ dữ liệu luận giải v4.0
        </a>{' '}
        (王多鱼AI, CC BY 4.0), dịch sang tiếng Việt: phần lớn dịch sẵn, phần còn lại dịch tự động bằng Gemini.
      </div>
    </div>
  );
}
