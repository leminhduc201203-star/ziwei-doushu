import assert from 'node:assert/strict';
import type { BirthFormState } from '../../components/BirthForm';
import { describePerson, loadPeople, personId, removePerson, savePerson } from '../../lib/saved';
import { searchParamsToForm } from '../../lib/ziwei/share';

const store = new Map<string, string>();
let blocked = false;
(globalThis as any).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => { if (blocked) throw new Error('blocked'); store.set(k, v); },
};
const me: BirthFormState = {
  name: 'Mẹ', year: '1990', month: '6', day: '15', clockHour: '10', clockMinute: '5', unknownTime: false,
  province: 'Hà Nội', city: 'Hà Nội', longitude: 105.85, gender: 'female',
};
const id = personId(me);
assert.ok(!id.includes('n='), 'tên không nằm trong địa chỉ');
assert.deepEqual({ ...searchParamsToForm(new URLSearchParams(id)), name: 'Mẹ' }, me, 'mở lại ra đúng dữ liệu đã nhập');
assert.equal(describePerson(id), '15/6/1990, 10:05, Nữ, Hà Nội');

const other = personId({ ...me, gender: 'male', unknownTime: true });
assert.match(describePerson(other), /không rõ giờ, Nam/);
assert.ok(savePerson(id, 'Mẹ') && savePerson(other, 'Bố') && savePerson(id, 'Mẹ tôi'));
assert.deepEqual(loadPeople(), [{ id: other, name: 'Bố' }, { id, name: 'Mẹ tôi' }], 'lưu lại thì đổi tên, không nhân đôi');
assert.ok(removePerson(other));
assert.deepEqual(loadPeople().map(p => p.name), ['Mẹ tôi']);

blocked = true;
assert.equal(savePerson(other, 'Bố'), false);
store.set('la-so-nguoi-da-luu', '{hỏng');
assert.deepEqual(loadPeople(), []);
store.set('la-so-nguoi-da-luu', '[null,{"id":"x","name":"y"}]');
assert.deepEqual(loadPeople(), []);
console.log('saved-people ok');
