import type { BirthFormState } from '@/components/BirthForm';
import { formToSearchParams, searchParamsToForm } from '@/lib/ziwei/share';

/** Người đã lưu: chỉ nằm trong trình duyệt của máy này, không gửi đi đâu.
 *  `id` là phần dữ liệu sinh trong địa chỉ lá số, nên cùng ngày giờ và nơi sinh thì chỉ có một mục. */
export interface SavedPerson { id: string; name: string }

const KEY = 'la-so-nguoi-da-luu';

export const personId = (form: BirthFormState) => formToSearchParams({ ...form, name: '' }).toString();

export function loadPeople(): SavedPerson[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    if (!Array.isArray(list)) return [];
    return list.filter(p => typeof p?.id === 'string' && typeof p?.name === 'string'
      && searchParamsToForm(new URLSearchParams(p.id)) !== null);
  } catch { return []; }
}

/** Trả về false khi trình duyệt không cho ghi (chế độ riêng tư, hết chỗ). */
function write(list: SavedPerson[]): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch { return false; }
}

/** Lưu người mới lên đầu danh sách; đã có thì chỉ đổi tên. */
export function savePerson(id: string, name: string): boolean {
  const list = loadPeople();
  const found = list.find(p => p.id === id);
  if (found) found.name = name; else list.unshift({ id, name });
  return write(list);
}

export const removePerson = (id: string): boolean => write(loadPeople().filter(p => p.id !== id));

/** Dòng mô tả ngắn, vd. "15/6/1990, 10:30, Nữ, Hà Nội". */
export function describePerson(id: string): string {
  const f = searchParamsToForm(new URLSearchParams(id));
  if (!f) return '';
  const time = f.unknownTime ? 'không rõ giờ' : `${f.clockHour!.padStart(2, '0')}:${f.clockMinute!.padStart(2, '0')}`;
  return [`${f.day}/${f.month}/${f.year}`, time, f.gender === 'female' ? 'Nữ' : 'Nam', f.province].filter(Boolean).join(', ');
}
