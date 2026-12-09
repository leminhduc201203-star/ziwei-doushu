'use client';
import { useEffect, useState } from 'react';
import type { BirthInfo } from '@/lib/ziwei/types';
import { fetchTopicVi, type Reading, type TopicKey } from '@/lib/reading/client';

type Info = Pick<BirthInfo, 'year' | 'month' | 'day' | 'hour' | 'gender'>;

/**
 * Nội dung tiếng Việt của một chủ đề. Hiện ngay phần đã dịch sẵn; nếu chủ đề chưa dịch đủ
 * thì gọi máy chủ lấy bản đầy đủ (Gemini dịch phần thiếu) rồi thay vào.
 */
export function useTopicVi(info: Info | null, reading: Reading | null, topic: TopicKey) {
  const [full, setFull] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const key = info && reading ? `${reading.k}:${topic}` : '';

  useEffect(() => { setFull({}); }, [reading?.k]);

  useEffect(() => {
    setFailed(false);
    if (!info || !reading || reading.viComplete[topic] || full[key] !== undefined) { setPending(false); return; }
    const ctrl = new AbortController();
    setPending(true);
    fetchTopicVi(info, topic, fetch, ctrl.signal)
      .then(r => {
        setFull(prev => ({ ...prev, [key]: r.text }));
        if (!r.complete) setFailed(true);
      })
      .catch(() => { if (!ctrl.signal.aborted) setFailed(true); })
      .finally(() => { if (!ctrl.signal.aborted) setPending(false); });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const text = reading ? (full[key] ?? reading.vi[topic] ?? '') : '';
  return { text, pending, failed };
}
