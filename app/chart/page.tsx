'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import BirthForm, { type BirthFormState } from '@/components/BirthForm';
import ChartWorkspace from '@/components/ChartWorkspace';
import { SavedList } from '@/components/SavedPeople';
import { loadPeople, personId, removePerson, savePerson, type SavedPerson } from '@/lib/saved';
import { generateChart } from '@/lib/ziwei/algorithm';
import { formToBirthInfo, searchParamsToForm } from '@/lib/ziwei/share';
import type { ZiweiChart } from '@/lib/ziwei/types';

/** Dữ liệu sinh nằm sau dấu # của địa chỉ: tải lại trang hay gửi liên kết vẫn ra đúng lá số,
 *  mà trình duyệt không gửi phần này lên máy chủ. Họ tên không đưa vào liên kết. */
function formFromHash(): BirthFormState | null {
  const f = searchParamsToForm(new URLSearchParams(location.hash.slice(1)));
  if (!f) return null;
  const [y, m, d] = [Number(f.year), Number(f.month), Number(f.day)];
  const date = new Date(y, m - 1, d);
  if (!(y >= 1900 && y <= 2100) || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return f as BirthFormState;
}

function chartFromForm(form: BirthFormState): ZiweiChart | null {
  try {
    const info = formToBirthInfo(form);
    if (!form.unknownTime) {
      info.origInput = {
        year: Number(form.year), month: Number(form.month), day: Number(form.day),
        clockHour: Number(form.clockHour), clockMinute: Number(form.clockMinute),
      };
    }
    return generateChart(info);
  } catch { return null; }
}

export default function ChartPage() {
  const [chart, setChart] = useState<ZiweiChart | null>(null);
  const [initial, setInitial] = useState<BirthFormState | undefined>();
  const [ready, setReady] = useState(false);
  const [people, setPeople] = useState<SavedPerson[]>([]);
  const form = useRef<BirthFormState | null>(null);
  const shown = useRef<string | null>(null);

  // Địa chỉ là nguồn duy nhất quyết định đang xem lá số nào (kể cả khi bấm nút lùi của trình duyệt).
  const sync = useCallback(() => {
    // Cùng một lá số (vd. nút lùi vừa đóng bảng chi tiết): giữ nguyên chỗ đang xem.
    if (shown.current === location.hash) return;
    shown.current = location.hash;
    const f = formFromHash();
    const list = loadPeople();
    setPeople(list);
    if (f) {
      const id = personId(f);
      f.name = list.find(p => p.id === id)?.name ?? (form.current && personId(form.current) === id ? form.current.name : '');
      form.current = f;
      setInitial(f);
    }
    setChart(f && chartFromForm(f));
    setReady(true);
    window.scrollTo({ top: 0 });
  }, []);
  useEffect(() => {
    sync();
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => { window.removeEventListener('hashchange', sync); window.removeEventListener('popstate', sync); };
  }, [sync]);

  const open = (id: string) => { history.pushState(null, '', `#${id}`); sync(); };

  if (!ready) return <main style={{ minHeight: '100vh' }} />;

  if (!chart) {
    return (
      <main className="lb-formpage">
        <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Lập lá số tử vi</h1>
        <p style={{ color: 'var(--tx-2)', marginBottom: 20, fontSize: 15, lineHeight: 1.7 }}>
          Nhập ngày giờ sinh để xem lá số, vận hạn và luận giải 13 chủ đề.
        </p>
        <SavedList people={people} onOpen={open} onRemove={id => { removePerson(id); setPeople(loadPeople()); }} />
        <BirthForm
          initialData={initial}
          onFormSave={f => { form.current = f; }}
          onSubmit={() => { if (form.current) open(personId(form.current)); }}
        />
      </main>
    );
  }

  const id = initial ? personId(initial) : '';
  const saved = people.find(p => p.id === id);

  return (
    <ChartWorkspace
      key={location.hash}
      chart={chart}
      name={saved?.name ?? initial?.name ?? ''}
      saved={!!saved}
      onSave={name => {
        const ok = savePerson(id, name);
        if (ok) setPeople(loadPeople());
        return ok;
      }}
      onReset={() => {
        // Người đã lưu thì mở lại từ danh sách, ô nhập để trống cho người khác.
        if (saved) { form.current = null; setInitial(undefined); }
        history.pushState(null, '', location.pathname);
        sync();
      }}
    />
  );
}
