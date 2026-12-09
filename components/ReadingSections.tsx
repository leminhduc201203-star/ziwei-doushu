'use client';
import { splitSections } from '@/lib/reading/client';

/** Nội dung có **đậm** → <strong>. */
function Inline({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/);
  return (
    <>
      {parts.map((part, j) =>
        j % 2 === 0
          ? part
          : <strong key={j} style={{ fontWeight: 600, color: 'var(--tx-0)' }}>{part}</strong>
      )}
    </>
  );
}

/** Mỗi mục 【…】 của một chủ đề hiện thành một thẻ riêng, có đánh số. */
export default function ReadingSections({ text, fontSize = 13, lang = 'zh' }: { text: string; fontSize?: number; lang?: 'vi' | 'zh' }) {
  const sections = splitSections(text);
  if (!sections.length) return null;
  return (
    <div lang={lang === 'vi' ? 'vi' : 'zh-CN'} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {sections.map((s, i) => (
        <section
          key={i}
          style={{
            borderRadius: 12,
            border: '1px solid var(--bdr-med)',
            background: 'var(--bg-card)',
            padding: '12px 14px',
          }}
        >
          {s.title && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span
                style={{
                  flexShrink: 0, width: 20, height: 20, borderRadius: '50%',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 10, fontWeight: 600,
                  color: 'var(--ac)',
                  border: '1px solid var(--ac)',
                }}
              >
                {i + 1}
              </span>
              <h3 style={{ fontSize: fontSize + 1, fontWeight: 600, color: 'var(--ac)', margin: 0 }}>
                {s.title}
              </h3>
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {s.paragraphs.map((p, j) => (
              <p key={j} style={{ fontSize, lineHeight: 1.8, color: 'var(--tx-1)', margin: 0 }}>
                <Inline text={p.replace(/^[-*]\s+/, '• ')} />
              </p>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
