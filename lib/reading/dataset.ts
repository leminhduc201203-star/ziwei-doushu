/**
 * Tra luận giải từ "Bộ dữ liệu luận giải mã nguồn mở v4.0" của repo gốc
 * (674.976 lá số × 13 chủ đề, sinh bằng quy tắc, KHÔNG dùng AI).
 * Nguồn: https://github.com/Renhuai123/ziwei-doushu/releases/tag/v4.0-13d — giấy phép CC BY 4.0.
 *
 * Mỗi năm là một file year-YYYY.jsonl.zst (~2 MB nén, ~740 MB khi giải nén), mỗi dòng một lá số,
 * xếp theo ngày → giờ → giới tính. Ta tải file nén của năm cần tra, giải nén dạng luồng
 * và dừng ngay khi gặp đúng dòng, nên không cần lưu trữ gì phía mình.
 *
 * Biến môi trường (không bắt buộc):
 *   READING_DATA_BASE_URL  thư mục chứa các file year-YYYY.jsonl.zst
 *                          (mặc định: bản phát hành v4.0-13d của repo gốc)
 */
import zlib from 'node:zlib';
import { Readable } from 'node:stream';

export const DEFAULT_BASE_URL = 'https://github.com/Renhuai123/ziwei-doushu/releases/download/v4.0-13d';
export const FIRST_YEAR = 1950;
export const LAST_YEAR = 2026;

export const TOPIC_KEYS = [
  'overview', 'personality', 'love', 'career', 'wealth', 'health', 'family',
  'children', 'move', 'friends', 'home', 'spirit', 'parents',
] as const;
export type TopicKey = (typeof TOPIC_KEYS)[number];

export interface DatasetRecord {
  /** Khóa: YYYY-MM-DD-giờ-giới tính, ví dụ 1990-01-01-0-male */
  k: string;
  /** Chính tinh đầu tiên của cung Mệnh (null nếu vô chính diệu) */
  ms: string | null;
  /** 13 chủ đề luận giải (Markdown, tiếng Trung) */
  c: Record<TopicKey, string>;
}

export interface LookupInput {
  year: number;
  month: number;
  day: number;
  /** Chỉ số giờ 0–11 (Tý = 0 … Hợi = 11) */
  hour: number;
  gender: 'male' | 'female';
}

export class DatasetRangeError extends Error {}

const pad2 = (n: number) => String(n).padStart(2, '0');

export function datasetKey({ year, month, day, hour, gender }: LookupInput): string {
  return `${year}-${pad2(month)}-${pad2(day)}-${hour}-${gender}`;
}

export function validateLookup(raw: Partial<Record<keyof LookupInput, unknown>>): LookupInput {
  const year = Number(raw.year), month = Number(raw.month), day = Number(raw.day), hour = Number(raw.hour);
  const gender = raw.gender;
  if (![year, month, day, hour].every(Number.isInteger)) throw new RangeError('Ngày giờ sinh không hợp lệ.');
  if (gender !== 'male' && gender !== 'female') throw new RangeError('Giới tính không hợp lệ.');
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour < 0 || hour > 11) {
    throw new RangeError('Ngày giờ sinh không hợp lệ.');
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    throw new RangeError('Ngày sinh không tồn tại.');
  }
  if (year < FIRST_YEAR || year > LAST_YEAR) {
    throw new DatasetRangeError(`Bộ dữ liệu chỉ có người sinh từ năm ${FIRST_YEAR} đến ${LAST_YEAR}.`);
  }
  return { year, month, day, hour, gender };
}

function baseUrl(): string {
  return (process.env.READING_DATA_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '');
}

// ── Bộ đệm file nén theo năm (trong bộ nhớ của tiến trình, giữ tối đa vài năm) ──
const MAX_CACHED_YEARS = 4;
const yearCache = new Map<number, Promise<Buffer>>();

function loadYear(year: number, fetchImpl: typeof fetch = fetch): Promise<Buffer> {
  const hit = yearCache.get(year);
  if (hit) {
    yearCache.delete(year);
    yearCache.set(year, hit); // đánh dấu vừa dùng
    return hit;
  }
  const p = (async () => {
    const res = await fetchImpl(`${baseUrl()}/year-${year}.jsonl.zst`, { redirect: 'follow' });
    if (!res.ok) throw new Error(`Tải dữ liệu năm ${year} thất bại (HTTP ${res.status}).`);
    return Buffer.from(await res.arrayBuffer());
  })();
  p.catch(() => yearCache.delete(year));
  yearCache.set(year, p);
  while (yearCache.size > MAX_CACHED_YEARS) yearCache.delete(yearCache.keys().next().value as number);
  return p;
}

/**
 * Giải nén dạng luồng và trả về dòng JSON có khóa `key`, hoặc null nếu không có.
 * Dừng ngay khi tìm thấy (dữ liệu xếp theo ngày nên trung bình chỉ giải nén nửa file).
 */
export async function findLine(compressed: Buffer, key: string): Promise<string | null> {
  const needle = Buffer.from(`{"k":"${key}"`);
  const dec = zlib.createZstdDecompress({
    chunkSize: 4 << 20, // khối lớn: ít vòng lặp hơn nhiều so với mặc định 16 KB
    params: { [zlib.constants.ZSTD_d_windowLogMax]: 31 },
  });
  const source = Readable.from([compressed]);
  source.pipe(dec);

  let carry = Buffer.alloc(0); // phần đuôi (ngắn hơn khóa) của khối trước
  let found: Buffer[] | null = null; // các khối của dòng tìm thấy
  try {
    for await (const chunk of dec as AsyncIterable<Buffer>) {
      if (found) {
        const nl = chunk.indexOf(10);
        if (nl === -1) { found.push(chunk); continue; }
        found.push(chunk.subarray(0, nl));
        return Buffer.concat(found).toString('utf8');
      }
      // `{"k":"` chỉ xuất hiện ở đầu dòng: trong chuỗi JSON, dấu " luôn bị thoát thành \".
      // Trước hết xét khóa vắt qua ranh giới giữa khối trước và khối này.
      let buf = chunk;
      let at = -1;
      if (carry.length) {
        const joint = Buffer.concat([carry, chunk.subarray(0, needle.length)]);
        const j = joint.indexOf(needle);
        if (j !== -1) { buf = Buffer.concat([carry.subarray(j), chunk]); at = 0; }
      }
      if (at === -1) at = chunk.indexOf(needle);
      if (at !== -1) {
        const rest = buf.subarray(at);
        const nl = rest.indexOf(10);
        if (nl !== -1) return rest.subarray(0, nl).toString('utf8');
        found = [Buffer.from(rest)];
        continue;
      }
      carry = Buffer.from(chunk.subarray(Math.max(0, chunk.length - (needle.length - 1))));
    }
    return found ? Buffer.concat(found).toString('utf8') : null;
  } finally {
    source.unpipe(dec);
    source.destroy();
    dec.destroy();
  }
}

export async function lookupReading(input: LookupInput, fetchImpl?: typeof fetch): Promise<DatasetRecord | null> {
  const key = datasetKey(input);
  const compressed = await loadYear(input.year, fetchImpl);
  const line = await findLine(compressed, key);
  if (!line) return null;
  const o = JSON.parse(line) as DatasetRecord & Record<string, unknown>;
  const c = {} as Record<TopicKey, string>;
  for (const t of TOPIC_KEYS) c[t] = typeof o.c?.[t] === 'string' ? o.c[t] : '';
  return { k: o.k, ms: o.ms ?? null, c };
}
