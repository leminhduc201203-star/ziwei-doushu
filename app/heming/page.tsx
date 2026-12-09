'use client';
import { useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import BirthForm, { type BirthFormState } from '@/components/BirthForm';
import ReadingSections from '@/components/ReadingSections';
import { formToBirthInfo } from '@/lib/ziwei/share';
import { generateChart as buildChart } from '@/lib/ziwei/algorithm';
import { fetchReading, TOPICS, type Reading, type TopicKey } from '@/lib/reading/client';
import { useTopicVi } from '@/components/useTopicVi';
import type { BirthInfo, ZiweiChart } from '@/lib/ziwei/types';
import { useTheme } from '@/components/ThemeProvider';

/** Các chủ đề hay dùng khi so hai người (lấy từ bộ dữ liệu v4.0, không dùng AI). */
const HEMING_TOPICS: TopicKey[] = ['love', 'personality', 'career', 'wealth', 'overview', 'friends'];

export default function HemingPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // ─── 双方命盘状态 ─────────────────────────────────────────
  const [chartA, setChartA] = useState<ZiweiChart | null>(null);
  const [chartB, setChartB] = useState<ZiweiChart | null>(null);
  // 双方表单状态由 BirthForm onFormSave 同步到此处，统一按钮触发起盘
  const [formA, setFormA] = useState<BirthFormState | null>(null);
  const [formB, setFormB] = useState<BirthFormState | null>(null);

  // ─── Luận giải của hai người (từ bộ dữ liệu) ─────────────
  const [readings, setReadings] = useState<{ a: Reading; b: Reading } | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisMessage, setAnalysisMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [topic, setTopic] = useState<TopicKey>('love');
  const analysisRef = useRef<HTMLDivElement>(null);

  // ─── 起盘（单次调用，返回 chart 给统一流程使用）──────────
  // 开源版不含后端 /api/generate：直接用本仓库的排盘引擎在浏览器里起盘
  const generateChart = useCallback(async (info: BirthInfo): Promise<ZiweiChart | null> => {
    try {
      return buildChart(info);
    } catch {
      return null;
    }
  }, []);

  // 表单是否填齐
  const isFormReady = (f: BirthFormState | null): boolean =>
    !!(f && f.year && f.month && f.day && f.gender && (f.unknownTime || (f.clockHour !== '' && f.clockMinute !== '')));

  // ─── Lập hai lá số rồi tra luận giải của từng người ─────────
  const runAnalysis = useCallback(async () => {
    setFormError(null);
    if (!isFormReady(formA) || !isFormReady(formB)) {
      setFormError('Hãy điền đầy đủ thông tin sinh của cả hai người');
      return;
    }
    setAnalyzing(true);
    setReadings(null);
    setAnalysisMessage('');

    try {
      // 每次按当前表单起盘，避免编辑出生信息后复用旧盘。
      const [cA, cB] = await Promise.all([
        generateChart(formToBirthInfo(formA!)),
        generateChart(formToBirthInfo(formB!)),
      ]);
      if (!cA || !cB) {
        setAnalysisMessage('Không lập được lá số, hãy kiểm tra lại ngày giờ sinh.');
        return;
      }
      setChartA(cA);
      setChartB(cB);

      const [a, b] = await Promise.all([
        fetchReading(cA.birthInfo, fetch),
        fetchReading(cB.birthInfo, fetch),
      ]);
      setReadings({ a, b });
      setTimeout(() => analysisRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    } catch (err) {
      setAnalysisMessage(err instanceof Error && err.message ? err.message : 'Tạm thời chưa tra được luận giải, vui lòng thử lại.');
    } finally {
      setAnalyzing(false);
    }
  }, [formA, formB, generateChart]);

  const cardStyle = {
    background: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.9)',
    border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(200,160,60,0.2)'}`,
    borderRadius: '16px',
    padding: '24px',
  };

  const labelStyle = {
    fontSize: '10px', letterSpacing: '0.4em', color: 'var(--ac)', opacity: 0.7,
    marginBottom: '16px', display: 'block',
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-0)' }}>
      {/* 顶栏 */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: isDark ? 'rgba(2,8,16,0.88)' : 'rgba(250,245,235,0.92)',
        backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--bdr)',
        display: 'flex', alignItems: 'center', padding: '0 24px', height: '52px', gap: '16px',
      }}>
        <button
          onClick={() => router.push('/')}
          style={{
            display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px',
            color: 'var(--tx-3)', background: 'none', border: 'none', cursor: 'pointer',
          }}
        >
          <span style={{ fontSize: '16px' }}>‹</span>
          <span>Quay lại</span>
        </button>
        <div style={{ width: '1px', height: '20px', background: 'var(--bdr-med)' }} />
        <span style={{ fontSize: '12px', color: 'var(--ac)', letterSpacing: '0.2em' }}>Xem hợp tuổi</span>
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: '11px', color: 'var(--tx-3)' }}>Tình cảm · Hợp tác · Cha mẹ con cái · Bạn bè</span>
      </header>

      {/* 主体 */}
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px 80px' }}>

        {/* 标题 */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div style={{ fontSize: '28px', color: 'var(--ac)', opacity: 0.15, marginBottom: '12px' }}>☯</div>
          <h1 style={{ fontSize: '22px', fontWeight: 600, letterSpacing: '0.15em', color: 'var(--tx-0)', marginBottom: '8px' }}>
            Hợp lá số Tử Vi
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--tx-3)', lineHeight: 1.6 }}>
            Nhập thông tin sinh của hai người để đặt luận giải tình cảm, tính cách, sự nghiệp… của hai lá số cạnh nhau
          </p>
        </div>

        {/* 双栏表单 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}
          className="heming-grid">
          {/* 甲方 */}
          <div style={cardStyle}>
            <span style={labelStyle}>Người thứ nhất — A</span>
            <BirthForm
              hideSubmit
              onSubmit={() => {}}
              onFormSave={setFormA}
            />
          </div>

          {/* 乙方 */}
          <div style={cardStyle}>
            <span style={labelStyle}>Người thứ hai — B</span>
            <BirthForm
              hideSubmit
              onSubmit={() => {}}
              onFormSave={setFormB}
            />
          </div>
        </div>

        {/* ═══ Khung luận giải hai người ════════════════ */}
        <div ref={analysisRef} style={{
          ...cardStyle,
          minHeight: '320px',
          padding: '28px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: (!readings && !analyzing) ? 'center' : 'flex-start',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <span style={{ color: 'var(--ac)', opacity: 0.6 }}>◉</span>
            <span style={{ fontSize: '11px', letterSpacing: '0.3em', color: 'var(--tx-3)' }}>Luận giải hai lá số</span>
          </div>

          {!readings && !analyzing && (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <div style={{ fontSize: '13px', color: 'var(--tx-3)', marginBottom: '24px', lineHeight: 1.7 }}>
                Điền xong thông tin của hai người rồi bấm nút bên dưới
              </div>
              <button
                onClick={() => runAnalysis()}
                style={{
                  padding: '14px 40px', borderRadius: 'var(--r-pill)', border: 'none',
                  background: 'linear-gradient(135deg, #9a6210, #c88020)',
                  color: '#fff8e8', fontSize: '14px', fontWeight: 600,
                  letterSpacing: '0.15em', cursor: 'pointer',
                  boxShadow: '0 4px 16px rgba(140,100,20,0.25)',
                }}
              >
                Bắt đầu xem hợp
              </button>
              {formError && (
                <div style={{ marginTop: '20px', fontSize: '13px', color: '#dc2626' }}>{formError}</div>
              )}
            </div>
          )}

          {analyzing && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', padding: '40px 0', color: 'var(--tx-3)', fontSize: '13px' }}>
              <div style={{
                width: '14px', height: '14px',
                border: '2px solid var(--bdr-med)', borderTopColor: 'var(--ac)',
                borderRadius: '50%', animation: 'spin 0.8s linear infinite',
              }} />
              Đang tra bộ dữ liệu luận giải của hai người…
            </div>
          )}

          {analysisMessage && (
            <div style={{ padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--bdr)', background: 'var(--bg-card)', fontSize: '13px', color: 'var(--tx-2)', marginTop: '12px' }}>
              {analysisMessage}
            </div>
          )}

          {readings && (
            <>
              {/* Chủ đề */}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px', alignItems: 'center' }}>
                {HEMING_TOPICS.map(k => {
                  const active = topic === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setTopic(k)}
                      aria-pressed={active}
                      style={{
                        fontSize: '12px', padding: '6px 14px', borderRadius: 'var(--r-pill)',
                        border: `1px solid ${active ? 'var(--ac-bdr)' : 'var(--bdr-med)'}`,
                        background: active ? 'var(--ac-bg)' : 'transparent',
                        color: active ? 'var(--ac)' : 'var(--tx-2)', cursor: 'pointer',
                      }}
                    >
                      {TOPICS.find(t => t.key === k)?.label}
                    </button>
                  );
                })}
                <div style={{ flex: 1 }} />
                <button
                  type="button"
                  onClick={() => runAnalysis()}
                  style={{ fontSize: '12px', padding: '6px 14px', borderRadius: 'var(--r-pill)', border: '1px solid var(--bdr-med)', background: 'transparent', color: 'var(--tx-3)', cursor: 'pointer' }}
                >
                  Xem lại với thông tin mới
                </button>
              </div>

              {/* Hai cột A | B */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }} className="heming-grid">
                {([['A', readings.a, chartA], ['B', readings.b, chartB]] as const).map(([who, r, c]) => (
                  <div key={who} style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--ac)', marginBottom: '10px' }}>
                      Người {who === 'A' ? 'thứ nhất' : 'thứ hai'} — {who}
                      {c?.birthInfo.name ? ` · ${c.birthInfo.name}` : ''}
                    </div>
                    <TopicColumn chart={c} reading={r} topic={topic} />
                  </div>
                ))}
              </div>

              <p style={{ marginTop: '20px', fontSize: '11px', lineHeight: 1.7, color: 'var(--tx-3)' }}>
                Nội dung từ{' '}
                <a href="https://github.com/Renhuai123/ziwei-doushu/releases/tag/v4.0-13d" target="_blank" rel="noreferrer" style={{ color: 'var(--ac)' }}>
                  Bộ dữ liệu luận giải v4.0
                </a>{' '}
                (王多鱼AI, CC BY 4.0). Đây là luận giải riêng của từng người đặt cạnh nhau,
                bộ dữ liệu không có bài luận hợp duyên cho cặp đôi. Bản tiếng Việt: phần lớn dịch sẵn, phần còn lại dịch tự động bằng Gemini.
              </p>
            </>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 680px) {
          .heming-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}

/** Nội dung tiếng Việt một chủ đề của một người (tự dịch nốt phần thiếu). */
function TopicColumn({ chart, reading, topic }: { chart: ZiweiChart | null; reading: Reading; topic: TopicKey }) {
  const info = chart ? chart.birthInfo : null;
  const { text, pending, failed } = useTopicVi(info, reading, topic);
  return (
    <>
      {pending && <p style={{ fontSize: '11px', color: 'var(--tx-3)', marginBottom: '8px' }}>Đang dịch nốt phần còn lại…</p>}
      {failed && !pending && <p style={{ fontSize: '11px', color: 'var(--tx-3)', marginBottom: '8px' }}>Chưa dịch được một số đoạn nên tạm ẩn; mở lại sau ít phút.</p>}
      {text.trim()
        ? <ReadingSections key={topic + text.length} text={text} />
        : !pending && <p style={{ fontSize: '13px', color: 'var(--tx-3)' }}>Chủ đề này không có nội dung.</p>}
    </>
  );
}
