/** Danh sách nơi sinh chỉ gồm 34 tỉnh/thành Việt Nam, giờ đồng hồ UTC+7. */
import assert from 'node:assert/strict';
import { PROVINCES, provinceUtcOffset } from '../../lib/ziwei/cities';
import { formToTrueSolarTime } from '../../lib/ziwei/share';

assert.equal(PROVINCES.length, 34);
for (const p of PROVINCES) {
  assert.equal(provinceUtcOffset(p.name), 420, p.name);
  assert.ok(p.cities.length > 0, p.name);
  for (const c of p.cities) {
    assert.ok(c.longitude > 102 && c.longitude < 110, c.name);
    assert.doesNotMatch(p.name + c.name, /[\u3400-\u9fff]/);
  }
}
const base = { year: '1990', month: '6', day: '15', clockHour: '10', clockMinute: '30', longitude: 120 };
assert.equal(formToTrueSolarTime({ ...base, province: '' }).totalCorrectionMinutes, 0, 'để trống nơi sinh thì không hiệu chỉnh giờ');
console.log('Nơi sinh: 34 tỉnh/thành Việt Nam');
