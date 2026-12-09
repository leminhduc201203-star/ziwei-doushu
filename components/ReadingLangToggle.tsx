'use client';
import { useEffect, useState } from 'react';
import type { ReadingLang } from '@/lib/reading/client';

const STORAGE_KEY = 'reading-lang';

/** Ngôn ngữ hiển thị luận giải (mặc định tiếng Việt), nhớ trên trình duyệt. */
export function useReadingLang(): [ReadingLang, (l: ReadingLang) => void] {
  const [lang, setLang] = useState<ReadingLang>('vi');
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'vi' || saved === 'zh') setLang(saved);
    } catch { /* trình duyệt chặn localStorage */ }
  }, []);
  const update = (l: ReadingLang) => {
    setLang(l);
    try { localStorage.setItem(STORAGE_KEY, l); } catch { /* bỏ qua */ }
  };
  return [lang, update];
}

/** Nút chuyển Tiếng Việt / 中文. */
export default function ReadingLangToggle({ lang, onChange }: { lang: ReadingLang; onChange: (l: ReadingLang) => void }) {
  const opts: { key: ReadingLang; label: string }[] = [
    { key: 'vi', label: 'Tiếng Việt' },
    { key: 'zh', label: '中文 gốc' },
  ];
  return (
    <div role="group" aria-label="Ngôn ngữ luận giải"
         style={{ display: 'inline-flex', border: '1px solid var(--bdr-med)', borderRadius: 999, overflow: 'hidden', flexShrink: 0 }}>
      {opts.map(o => {
        const active = lang === o.key;
        return (
          <button
            key={o.key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.key)}
            style={{
              fontSize: 11, padding: '3px 10px', border: 'none', cursor: 'pointer',
              background: active ? 'var(--ac-bg)' : 'transparent',
              color: active ? 'var(--ac)' : 'var(--tx-3)',
              fontWeight: active ? 600 : 400,
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
