import { ELEMENT_VI, MAJOR_STAR_NOTE, starElement } from '@/lib/ziwei/board';
import { vi } from '@/lib/i18n/vi';

const SLUGS: [string, string][] = [
  ['紫微', 'tu-vi'], ['天机', 'thien-co'], ['太阳', 'thai-duong'], ['武曲', 'vu-khuc'], ['天同', 'thien-dong'],
  ['廉贞', 'liem-trinh'], ['天府', 'thien-phu'], ['太阴', 'thai-am'], ['贪狼', 'tham-lang'], ['巨门', 'cu-mon'],
  ['天相', 'thien-tuong'], ['天梁', 'thien-luong'], ['七杀', 'that-sat'], ['破军', 'pha-quan'],
];
export const STARS = SLUGS.map(([key, slug]) => ({
  key, slug, name: vi(key), element: ELEMENT_VI[starElement(key)!], elementKey: starElement(key)!, note: MAJOR_STAR_NOTE[key],
}));

export const PALACES: { name: string; text: string }[] = [
  { name: 'Mệnh', text: 'Con người, tính cách, năng lực và hướng đi chung. Đọc đầu tiên.' },
  { name: 'Phụ Mẫu', text: 'Cha mẹ, sự dạy dỗ thuở nhỏ, quan hệ với cấp trên.' },
  { name: 'Phúc Đức', text: 'Đời sống tinh thần, nếp nhà, phúc phần. Người Việt rất coi trọng cung này.' },
  { name: 'Điền Trạch', text: 'Nhà cửa, đất đai, khả năng giữ tài sản.' },
  { name: 'Quan Lộc', text: 'Học hành, công việc, chức vụ.' },
  { name: 'Nô Bộc', text: 'Bạn bè, đồng nghiệp, người dưới quyền.' },
  { name: 'Thiên Di', text: 'Đi xa, môi trường bên ngoài, cách người khác nhìn mình.' },
  { name: 'Tật Ách', text: 'Thể trạng và những chỗ dễ đau ốm.' },
  { name: 'Tài Bạch', text: 'Cách kiếm tiền, giữ tiền, tiêu tiền.' },
  { name: 'Tử Tức', text: 'Con cái và cách nuôi dạy.' },
  { name: 'Phu Thê', text: 'Tình yêu, hôn nhân, người bạn đời.' },
  { name: 'Huynh Đệ', text: 'Anh chị em ruột.' },
];
