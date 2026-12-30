/**
 * Bài luận giải tiếng Việt, ghép ngay trong trình duyệt từ các sao trên lá số.
 * Mỗi chủ đề gồm: điểm tốt, điểm chưa tốt, nên làm gì. Không gọi mạng, không cần dịch.
 */
import type { Palace, ZiweiChart } from '@/lib/ziwei/types';
import { BRANCHES_VI, ganzhiVi, vi, palaceVi } from '@/lib/i18n/vi';
import { BRIGHTNESS, menhCuc, nayin, palaceKey, siHuaOf, tamPhuong, yearBranch, yearStem } from '@/lib/ziwei/board';
import { MAJOR_A } from './content/major-a';
import { MAJOR_B } from './content/major-b';
import { EXTRA_STARS, HOA_PERIOD, HOA_TEXT, KY_TIP, MENH_SUMMARY, THAN_CU, TOPIC_AREA } from './content/extras';
import { HOA_NATURE, STAR_NATURE } from './content/reasons';
import type { StarText, TopicKey } from './content/types';

export type { TopicKey } from './content/types';

export const MAJOR_TEXT: Record<string, StarText> = { ...MAJOR_A, ...MAJOR_B };

export const TOPICS: { key: TopicKey; label: string; palace: string; about: string }[] = [
  { key: 'overview',    label: 'Tổng quan',  palace: '命',   about: 'Hướng đi chung của cuộc sống.' },
  { key: 'personality', label: 'Tính cách',  palace: '命',   about: 'Con người và cách cư xử.' },
  { key: 'love',        label: 'Tình cảm',   palace: '夫妻', about: 'Tình yêu, hôn nhân và người bạn đời.' },
  { key: 'career',      label: 'Sự nghiệp',  palace: '官禄', about: 'Nghề hợp, học hành và cách thăng tiến.' },
  { key: 'wealth',      label: 'Tiền bạc',   palace: '财帛', about: 'Cách kiếm, giữ và tiêu tiền.' },
  { key: 'health',      label: 'Sức khỏe',   palace: '疾厄', about: 'Xu hướng cần để ý, không thay cho khám bệnh.' },
  { key: 'family',      label: 'Anh chị em', palace: '兄弟', about: 'Anh chị em ruột và người thân thiết như ruột thịt.' },
  { key: 'children',    label: 'Con cái',    palace: '子女', about: 'Tính nết của con và cách dạy con.' },
  { key: 'move',        label: 'Đi xa',      palace: '迁移', about: 'Đi lại, làm việc xa nhà, môi trường bên ngoài.' },
  { key: 'friends',     label: 'Bạn bè',     palace: '仆役', about: 'Bạn bè, đồng nghiệp, người hợp tác.' },
  { key: 'home',        label: 'Nhà đất',    palace: '田宅', about: 'Nhà cửa, đất đai, nếp nhà.' },
  { key: 'spirit',      label: 'Tinh thần',  palace: '福德', about: 'Đời sống nội tâm, thú vui, phúc phần.' },
  { key: 'parents',     label: 'Cha mẹ',     palace: '父母', about: 'Cha mẹ và cấp trên.' },
];
const TOPIC = new Map(TOPICS.map(t => [t.key, t]));
export const topicPalace = (t: TopicKey): string => TOPIC.get(t)!.palace;
/** Chủ đề đọc từ một cung; cung Mệnh trả về Tổng quan. */
export const palaceTopic = (name: string): TopicKey | undefined => TOPICS.find(t => t.palace === palaceKey(name))?.key;

export type Level = 'good' | 'even' | 'hard';
export const LEVEL_LABEL: Record<Level, string> = { good: 'Thuận lợi', even: 'Cân bằng', hard: 'Cần cố gắng' };

/** Một ý và lý do rút ra ý đó từ lá số. */
export interface Point { text: string; why: string }

export interface TopicReading {
  topic: TopicKey;
  label: string;
  level: Level;
  /** Một câu chung, chỉ có ở Tổng quan. */
  summary: string;
  good: Point[];
  bad: Point[];
  tips: string[];
  /** Đại vận và năm đang xét, nếu có tác động tới mặt này. */
  now: Point[];
  /** Vì sao xếp mức thuận lợi như vậy. */
  levelWhy: string;
  /** Căn cứ: các sao đã dùng. */
  basis: string;
}

const BRIGHT = new Set(['庙', '旺', '得', '地']);
const DIM = new Set(['不', '陷']);
const HOA_SCORE = { 禄: 2, 权: 1, 科: 1, 忌: -2 } as const;
const EXTRA_SCORE: Record<string, number> = {
  左辅: 1, 右弼: 1, 文昌: .8, 文曲: .8, 天魁: 1, 天钺: 1, 禄存: 1.5,
  擎羊: -1.2, 陀罗: -1.2, 火星: -1, 铃星: -1, 地空: -1.2, 地劫: -1.2, 天刑: -.4, 旬空: -.4, 截空: -.6, 孤辰: -.3, 寡宿: -.3,
};
/** Từng yếu tố nâng lên hoặc kéo xuống trong một cung. */
function factors(p: Palace): { label: string; score: number }[] {
  return p.stars.flatMap(s => {
    const br = s.brightnessRaw ?? '';
    const score = s.type === 'major' ? (BRIGHT.has(br) ? 1 : DIM.has(br) ? -1 : 0) : EXTRA_SCORE[s.name] ?? 0;
    return [
      { label: s.type === 'major' ? `${vi(s.name)} ${score > 0 ? 'sáng' : 'kém sáng'}` : vi(s.name), score },
      ...(s.siHua ? [{ label: `Hóa ${vi(s.siHua)}`, score: HOA_SCORE[s.siHua] }] : []),
    ];
  }).filter(f => f.score !== 0);
}
const ownScore = (p: Palace): number => factors(p).reduce((sum, f) => sum + f.score, 0);
const at = (chart: ZiweiChart, branch: number) => chart.palaces.find(p => p.branch === branch)!;

/** Mức thuận lợi: sao ở chính cung đó, cộng một phần ảnh hưởng của cung đối diện và hai cung hợp. */
export function palaceScore(chart: ZiweiChart, p: Palace): number {
  const [, opposite, a, b] = tamPhuong(p.branch);
  return ownScore(p) + .5 * ownScore(at(chart, opposite)) + .3 * (ownScore(at(chart, a)) + ownScore(at(chart, b)));
}
export function palaceLevel(chart: ZiweiChart, p: Palace): Level {
  const s = palaceScore(chart, p);
  return s >= 2 ? 'good' : s <= 0 ? 'hard' : 'even';
}

/** Giải thích mức thuận lợi bằng đúng những yếu tố đã dùng để tính. */
function levelReason(chart: ZiweiChart, p: Palace): string {
  const list = factors(p).sort((a, b) => Math.abs(b.score) - Math.abs(a.score));
  const names = (sign: number) => list.filter(f => f.score * sign > 0).map(f => f.label).join(', ');
  const up = names(1), down = names(-1);
  const inside = [up && `${up} nâng lên`, down && `${down} kéo xuống`].filter(Boolean).join('; ');
  const [, opposite, a, b] = tamPhuong(p.branch).map(x => at(chart, x));
  const effect = (x: number) => (x >= .3 ? 'thêm sức' : x <= -.3 ? 'gây cản trở' : 'ít ảnh hưởng');
  return `Trong cung ${palaceVi(p.name)}: ${inside || 'không có sao nào nghiêng hẳn về tốt hay xấu'}. `
    + `Cung đối diện (${palaceVi(opposite.name)}) ${effect(.5 * ownScore(opposite))}; `
    + `hai cung hợp (${palaceVi(a.name)}, ${palaceVi(b.name)}) ${effect(.3 * (ownScore(a) + ownScore(b)))}.`;
}

const pairKey = (names: string[]) => [...names].sort().join('+');
const SUMMARY = new Map(Object.entries(MENH_SUMMARY).map(([k, v]) => [pairKey(k.split('+')), v]));

const MAX = 4;
export function composeTopic(chart: ZiweiChart, topic: TopicKey, year = new Date().getFullYear()): TopicReading {
  const t = TOPIC.get(topic)!;
  const palace = chart.palaces.find(p => palaceKey(p.name) === t.palace)!;
  const own = palace.stars.filter(s => s.type === 'major');
  const borrowed = own.length === 0;
  const source = borrowed ? at(chart, (palace.branch + 6) % 12) : palace;
  const majors = source.stars.filter(s => s.type === 'major' && MAJOR_TEXT[s.name]);

  const cung = `cung ${palaceVi(palace.name)}`;
  const good: Point[] = [], bad: Point[] = [], tips: string[] = [];
  for (const s of majors) {
    const br = s.brightnessRaw ?? '';
    const star = `${vi(s.name)}${BRIGHTNESS[br] ? ` (${BRIGHTNESS[br].label})` : ''}`;
    const [strong, weak] = STAR_NATURE[s.name];
    const light = (bright: string, dim: string) => (BRIGHT.has(br) ? ` ${bright}` : DIM.has(br) ? ` ${dim}` : '');
    const [g, b, tip] = MAJOR_TEXT[s.name][topic];
    good.push({ text: g, why: borrowed
      ? `${cung} không có chính tinh nên xem theo ${star} ở cung ${palaceVi(source.name)} đối diện, ${strong}; ảnh hưởng nhẹ hơn.`
      : `${cung} có ${star}, ${strong}.${light('Sao đang sáng nên mặt tốt rõ hơn.', 'Sao đang kém sáng nên mặt tốt yếu hơn, phải tự cố thêm.')}` });
    bad.push({ text: b, why: `${vi(s.name)} ở cung ${palaceVi(source.name)}${borrowed ? ' chiếu sang' : ''} cũng có mặt trái: ${weak}.`
      + light('Sao đang sáng nên mặt này thường nhẹ.', 'Sao đang kém sáng nên mặt này dễ lộ rõ.') });
    tips.push(tip);
  }
  const { yearStem: stem, yearBranch: branch } = chart.lunarInfo;
  const hoas = palace.stars.flatMap(s => (s.siHua ? [s.siHua] : []));
  for (const s of palace.stars) {
    const h = s.siHua;
    if (!h) continue;
    const point = { text: HOA_TEXT[h][topic], why: `${vi(s.name)} ở ${cung} mang Hóa ${vi(h)} do sinh năm ${ganzhiVi(stem, branch)}, ${HOA_NATURE[h]}.` };
    if (h === '忌') { bad.push(point); tips.push(KY_TIP[topic]); }
    else good.push(point);
  }
  const used: string[] = [];
  if (topic === 'overview') {
    const body = palace.isShenGong ? '命' : palaceKey(chart.palaces.find(p => p.isShenGong)?.name ?? '');
    if (THAN_CU[body]) tips.push(THAN_CU[body]);
  } else {
    // Sao phụ: xếp theo mức ảnh hưởng, tối đa bốn ý mỗi bên kể cả chính tinh.
    for (const [name, x] of Object.entries(EXTRA_STARS)) {
      if (!palace.stars.some(s => s.name === name)) continue;
      const side = x.kind === 'good' ? good : bad;
      if (side.length >= MAX) continue;
      // Ghi chú của vài sao mở đầu bằng tên gọi khác ("Tuần: ..."), bỏ phần đó cho khỏi lặp.
      const note = x.note.replace(/^[^:]+: /, '');
      side.push({ text: x.text[TOPIC_AREA[topic]], why: `${cung} có ${vi(name)}, ${x.kind === 'good' ? 'sao tốt' : 'sao gây trở ngại'}: ${note[0].toLowerCase()}${note.slice(1)}` });
      used.push(vi(name));
      if (x.tip && tips.length < MAX) tips.push(x.tip);
    }
  }

  const strength = (b?: string) => (BRIGHT.has(b ?? '') ? ' (sáng)' : DIM.has(b ?? '') ? ' (yếu)' : '');
  const names = majors.map(s => vi(s.name) + strength(s.brightnessRaw));
  const others = [...hoas.map(h => `Hóa ${vi(h)}`), ...used];
  const basis = 'Căn cứ: ' + (borrowed
    ? `${cung} không có chính tinh nên xem theo ${names.join(', ')} ở cung đối diện, ảnh hưởng nhẹ hơn.${others.length ? ` Trong cung có ${others.join(', ')}.` : ''}`
    : `${cung} có ${[...names, ...others].join(', ')}.`);

  let summary = '';
  if (topic === 'overview') {
    const l = chart.lunarInfo;
    const relation = menhCuc(nayin(l.yearStem, l.yearBranch).element, chart.wuxingJu);
    summary = SUMMARY.get(pairKey(majors.map(s => s.name))) ?? '';
    const add = (side: Point[], text: string) => side.push({ text, why: `${relation}. Mệnh là bản thân bạn, Cục là hoàn cảnh.` });
    if (/^Cục .* sinh /.test(relation)) add(good, 'Hoàn cảnh thường ủng hộ bạn, làm việc đỡ tốn sức hơn.');
    else if (relation.includes('bình hòa')) add(good, 'Bạn dễ hòa hợp với hoàn cảnh xung quanh.');
    else if (/^Cục .* khắc /.test(relation)) add(bad, 'Hoàn cảnh hay gây sức ép, phải nỗ lực hơn người khác.');
    else if (/^Mệnh .* sinh /.test(relation)) add(bad, 'Bạn thường cho đi nhiều hơn nhận lại, dễ hao sức.');
    else add(good, 'Bạn có khả năng thay đổi hoàn cảnh theo ý mình, dù phải tốn công.');
  }

  return {
    topic, label: t.label, level: palaceLevel(chart, palace), summary, good, bad, tips,
    now: nowNotes(chart, palace, year), levelWhy: levelReason(chart, palace), basis,
  };
}

function nowNotes(chart: ZiweiChart, palace: Palace, year: number): Point[] {
  const out: Point[] = [];
  const cung = `cung ${palaceVi(palace.name)}`;
  const age = year - chart.lunarInfo.lunarYear + 1;
  const dx = chart.daXians.find(d => age >= d.startAge && age <= d.endAge);
  const hit = (stem: number, when: string, of: string) => {
    const map = siHuaOf(stem);
    for (const s of palace.stars) {
      const h = map[s.name] as keyof typeof HOA_PERIOD | undefined;
      if (h) out.push({ text: `${when}: ${HOA_PERIOD[h]}`, why: `${vi(s.name)} ở ${cung} gặp Hóa ${vi(h)} của ${of}, ${HOA_NATURE[h]}.` });
    }
  };
  if (dx) {
    const when = `Giai đoạn ${dx.startAge}–${dx.endAge} tuổi`;
    if (dx.palaceBranch === palace.branch) out.push({ text: `${when}: đây là mặt nổi bật nhất, chi phối nhiều việc khác.`, why: `đại vận ${dx.startAge}–${dx.endAge} tuổi nằm đúng ở ${cung}.` });
    hit(at(chart, dx.palaceBranch).stem, when, 'đại vận này');
  }
  if (yearBranch(year) === palace.branch) out.push({ text: `Năm ${year}: mặt này được chú ý nhiều nhất trong năm.`, why: `${year} là năm ${BRANCHES_VI[yearBranch(year)]}, trùng với ô ${BRANCHES_VI[palace.branch]} của ${cung}.` });
  hit(yearStem(year), `Năm ${year}`, `năm ${ganzhiVi(yearStem(year), yearBranch(year))}`);
  return out;
}

export const composeAll = (chart: ZiweiChart, year?: number): TopicReading[] => TOPICS.map(t => composeTopic(chart, t.key, year));

/** Bản chữ của toàn bộ bài luận giải, dùng làm ngữ cảnh cho phần hỏi đáp. */
export function readingText(chart: ZiweiChart): string {
  const join = (list: Point[]) => list.map(p => p.text).join(' ');
  return composeAll(chart).map(r => [
    `### ${r.label} (${LEVEL_LABEL[r.level]})`, r.summary,
    `Điểm tốt: ${join(r.good)}`, `Điểm chưa tốt: ${join(r.bad)}`, `Nên làm: ${r.tips.join(' ')}`,
    r.now.length ? `Thời gian này: ${join(r.now)}` : '', r.basis, `Vì sao xếp mức này: ${r.levelWhy}`,
  ].filter(Boolean).join('\n')).join('\n\n');
}
