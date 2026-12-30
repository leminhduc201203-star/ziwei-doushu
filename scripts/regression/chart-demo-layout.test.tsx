/** Trang lá số: dựng thật các thành phần (không gọi mạng) và kiểm tra dữ liệu trình bày. */
import assert from 'node:assert/strict';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { generateChart } from '../../lib/ziwei/algorithm';
import { nayin, trangSinh, periodPalace, tamPhuong, menhCuc, groupStars, starElement, siHuaOf, yearStem } from '../../lib/ziwei/board';
import ChartWorkspace from '../../components/ChartWorkspace';
import ChartBoard from '../../components/ChartBoard';
import { palaceTopic } from '../../lib/reading/compose';

Object.assign(globalThis, { React });

// Đối chiếu với lá số mẫu 1/1/1911 giờ Ngọ, nam: Canh Tuất, Thoa Xuyến Kim, Mộc Tam Cục, Tràng Sinh ở Hợi.
assert.equal(nayin(6, 10).name, 'Thoa Xuyến Kim');
assert.equal(nayin(0, 0).name, 'Hải Trung Kim');
assert.equal(nayin(9, 11).name, 'Đại Hải Thủy');
assert.equal(menhCuc('kim', 3), 'Mệnh Kim khắc Cục Mộc');
assert.equal(menhCuc('tho', 6), 'Cục Hỏa sinh Mệnh Thổ');
assert.equal(trangSinh(3, 6, 'male', 11), 'Tràng Sinh');
assert.equal(trangSinh(3, 6, 'male', 0), 'Mộc Dục');
assert.equal(trangSinh(3, 6, 'female', 10), 'Mộc Dục');
assert.equal(periodPalace(6, 6), 'MỆNH');
assert.equal(periodPalace(6, 5), 'HUYNH');
assert.equal(periodPalace(6, 7), 'PHỤ');
assert.deepEqual(tamPhuong(1), [1, 7, 5, 9]);
assert.equal(siHuaOf(yearStem(2026))['廉贞'], '忌', 'năm Bính: Liêm Trinh Hóa Kỵ');

const chart = generateChart({ year: 1990, month: 6, day: 15, hour: 4, gender: 'male' });
for (const p of chart.palaces) {
  const g = groupStars(p.stars);
  assert.equal(g.major.length + g.good.length + g.bad.length, p.stars.length, 'không được làm rơi sao nào');
  g.major.forEach(s => assert.ok(starElement(s.name), s.name + ' thiếu ngũ hành'));
  assert.ok(palaceTopic(p.name), p.name + ' phải có chủ đề luận giải');
}

const html = renderToStaticMarkup(React.createElement(ChartWorkspace, { name: '', saved: false, onSave: () => true, chart, onReset: () => {} }));
assert.equal((html.match(/class="lb-cell/g) ?? []).length, 12);
for (const id of ['la-so', 'van-han', 'luan-giai', 'hoi-dap']) assert.ok(html.includes(`id="${id}"`), id);
assert.doesNotMatch(html, /[\u3400-\u9fff]/, 'trang lá số không được còn chữ Hán');

const year = renderToStaticMarkup(React.createElement(ChartBoard, { chart, period: { view: 'year', decade: 3, year: 2026 } }));
assert.ok(year.includes('LN.MỆNH') && year.includes('ĐV.MỆNH'));
assert.equal((year.match(/lb-hoa-period/g) ?? []).length, 4, 'đủ bốn sao hóa lưu niên');

// Trẻ chưa vào đại vận nào vẫn dựng được.
const baby = generateChart({ year: new Date().getFullYear() - 1, month: 6, day: 15, hour: 4, gender: 'male' });
renderToStaticMarkup(React.createElement(ChartWorkspace, { name: '', saved: false, onSave: () => true, chart: baby, onReset: () => {} }));

for (const h of ['Điểm tốt', 'Điểm chưa tốt', 'Nên làm gì', 'Nhìn nhanh từng mặt']) assert.ok(html.includes(h), h);
console.log('Trang lá số: dựng đủ 12 cung, vận hạn, luận giải, hỏi đáp');
