/** Phía trình duyệt: tải luận giải từ /api/reading và tách nội dung thành từng đoạn. */
import type { BirthInfo } from '@/lib/ziwei/types';
import { VI_TABLE_VERSION } from './vi-table-version';

export type TopicKey =
  | 'overview' | 'personality' | 'love' | 'career' | 'wealth' | 'health' | 'family'
  | 'children' | 'move' | 'friends' | 'home' | 'spirit' | 'parents';

export interface Reading {
  k: string;
  ms: string | null;
  c: Record<TopicKey, string>;
  /** Bản tiếng Việt ghép từ bảng câu khung đã dịch; đoạn chưa dịch vẫn là tiếng Trung. */
  vi?: Record<TopicKey, string>;
  /** Tỷ lệ đoạn văn đã có bản dịch (0–1). */
  viCoverage?: number;
}

export type ReadingLang = 'vi' | 'zh';

/** Nội dung của một chủ đề theo ngôn ngữ đã chọn. */
export function topicText(r: Reading, topic: TopicKey, lang: ReadingLang): string {
  return (lang === 'vi' && r.vi?.[topic]) || r.c[topic] || '';
}

export const TOPICS: { key: TopicKey; label: string }[] = [
  { key: 'overview',    label: 'Mệnh cách' },
  { key: 'personality', label: 'Tính cách' },
  { key: 'love',        label: 'Tình cảm' },
  { key: 'career',      label: 'Sự nghiệp' },
  { key: 'wealth',      label: 'Tài lộc' },
  { key: 'health',      label: 'Sức khỏe' },
  { key: 'family',      label: 'Anh em' },
  { key: 'children',    label: 'Con cái' },
  { key: 'move',        label: 'Xuất ngoại' },
  { key: 'friends',     label: 'Bạn bè' },
  { key: 'home',        label: 'Nhà đất' },
  { key: 'spirit',      label: 'Phúc đức' },
  { key: 'parents',     label: 'Cha mẹ' },
];

export function readingUrl(info: Pick<BirthInfo, 'year' | 'month' | 'day' | 'hour' | 'gender'>): string {
  const qs = new URLSearchParams({
    year: String(info.year), month: String(info.month), day: String(info.day),
    hour: String(info.hour), gender: info.gender, t: VI_TABLE_VERSION,
  });
  return `/api/reading?${qs}`;
}

export async function fetchReading(
  info: Pick<BirthInfo, 'year' | 'month' | 'day' | 'hour' | 'gender'>,
  fetchImpl: typeof fetch = fetch,
  signal?: AbortSignal,
): Promise<Reading> {
  const res = await fetchImpl(readingUrl(info), { signal });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.c) throw new Error(body?.error || 'Không tải được luận giải, hãy thử lại.');
  return body as Reading;
}

export interface Section {
  /** Tiêu đề trong 【…】, rỗng nếu đoạn mở đầu không có tiêu đề */
  title: string;
  /** Các đoạn văn trong mục */
  paragraphs: string[];
}

/** Tách Markdown của bộ dữ liệu thành các mục theo dòng tiêu đề **【…】**. */
export function splitSections(text: string): Section[] {
  const sections: Section[] = [];
  let current: Section = { title: '', paragraphs: [] };
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    const header = line.match(/^\*\*【(.+?)】\*\*$/) ?? line.match(/^#+\s*【?(.+?)】?$/);
    if (header) {
      if (current.title || current.paragraphs.length) sections.push(current);
      current = { title: header[1], paragraphs: [] };
    } else if (line) {
      current.paragraphs.push(line);
    }
  }
  if (current.title || current.paragraphs.length) sections.push(current);
  return sections;
}
