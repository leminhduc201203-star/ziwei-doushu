export type TopicKey =
  | 'overview' | 'personality' | 'love' | 'career' | 'wealth' | 'health' | 'family'
  | 'children' | 'move' | 'friends' | 'home' | 'spirit' | 'parents';

/** [điểm tốt, điểm chưa tốt, nên làm gì] */
export type Triple = [good: string, bad: string, tip: string];
export type StarText = Record<TopicKey, Triple>;
