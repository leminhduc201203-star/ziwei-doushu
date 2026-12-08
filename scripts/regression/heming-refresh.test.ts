import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { formToBirthInfo } from '../../lib/ziwei/share';
import type { BirthInfo } from '../../lib/ziwei/types';

// Chạy đúng hàm runAnalysis của trang hợp lá số qua hai lần bấm, với fetch giả.
const source = readFileSync(new URL('../../app/heming/page.tsx', import.meta.url), 'utf8');
const start = source.indexOf('  // 表单是否填齐');
const end = source.indexOf('  const cardStyle =', start);
assert.ok(start >= 0 && end > start);
assert.ok(!source.includes('/api/heming'), 'trang hợp lá số không được gọi API AI nữa');
const body = `export function makeRun(ctx) {
  const {formA,formB,generateChart,formToBirthInfo,setFormError,setAnalyzing,setReadings,
    setAnalysisMessage,setChartA,setChartB,fetchReading,fetch,analysisRef} = ctx;
  const useCallback = (fn) => fn;
  ${source.slice(start, end)}
  return runAnalysis;
}`;
const moduleExports: Record<string, (ctx: object) => () => Promise<void>> = {};
new Function('exports', 'setTimeout', ts.transpileModule(body, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText)(moduleExports, () => {});

const noop = () => {};
const form = { year: '1990', month: '1', day: '1', clockHour: '8', clockMinute: '0',
  gender: 'male' as const, unknownTime: false, name: 'A', province: '', city: '', longitude: 120 };
let currentForm = { ...form };
const lookups: BirthInfo[][] = [];
let readings: unknown = null;
let message = '';

const context = () => {
  const batch: BirthInfo[] = [];
  lookups.push(batch);
  return {
    formA: currentForm, formB: { ...form, name: 'B', gender: 'female' as const }, formToBirthInfo,
    generateChart: async (birthInfo: BirthInfo) => ({ birthInfo }),
    setChartA: noop, setChartB: noop, setFormError: noop, setAnalyzing: noop,
    setReadings: (v: unknown) => { readings = v; },
    setAnalysisMessage: (v: string) => { message = v; },
    analysisRef: { current: null }, fetch: noop,
    fetchReading: async (info: BirthInfo) => {
      batch.push(info);
      return { k: `${info.year}-${info.gender}`, ms: null, c: {} };
    },
  };
};

async function main() {
  await moduleExports.makeRun(context())();
  currentForm = { ...form, year: '1991' };
  await moduleExports.makeRun(context())();
  assert.equal(message, '');
  assert.equal(lookups.length, 2);
  assert.equal(lookups[0][0].year, 1990);
  assert.equal(lookups[1][0].year, 1991, 'lần bấm thứ hai phải dùng ngày sinh vừa sửa');
  assert.equal(lookups[1][1].gender, 'female');
  assert.deepEqual(readings, {
    a: { k: '1991-male', ms: null, c: {} },
    b: { k: '1990-female', ms: null, c: {} },
  });
  console.log('Heming edited-form lookup regression passed');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
