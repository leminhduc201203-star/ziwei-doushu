'use client';
import { useState } from 'react';
import { describePerson, type SavedPerson } from '@/lib/saved';

/** Danh sách người đã lưu, nằm trên ô nhập ngày sinh. */
export function SavedList({ people, onOpen, onRemove }: {
  people: SavedPerson[]; onOpen: (id: string) => void; onRemove: (id: string) => void;
}) {
  if (!people.length) return null;
  return (
    <section className="lb-saved">
      <h2>Người đã lưu</h2>
      <ul>
        {people.map(p => (
          <li key={p.id}>
            <button type="button" onClick={() => onOpen(p.id)}><b>{p.name}</b><span>{describePerson(p.id)}</span></button>
            <button type="button" className="lb-saved-del" aria-label={`Xóa ${p.name}`}
              onClick={() => { if (window.confirm(`Xóa ${p.name} khỏi danh sách đã lưu?`)) onRemove(p.id); }}>Xóa</button>
          </li>
        ))}
      </ul>
      <h2>Người khác</h2>
    </section>
  );
}

/** Nút lưu người đang xem. Chưa có tên thì hỏi tên trước. */
export function SaveBar({ name, saved, onSave }: { name: string; saved: boolean; onSave: (name: string) => boolean }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState('');
  const [failed, setFailed] = useState(false);

  const save = (value: string) => {
    const ok = onSave(value);
    setFailed(!ok);
    if (ok) setEditing(false);
  };
  const edit = () => { setText(name); setEditing(true); };

  return (
    <div className="lb-save no-print">
      {editing ? (
        <form onSubmit={e => { e.preventDefault(); if (text.trim()) save(text.trim()); }}>
          <input autoFocus required maxLength={60} value={text} onChange={e => setText(e.target.value)} aria-label="Tên người này" placeholder="Tên, vd. Mẹ" />
          <button type="submit" className="lb-btn lb-btn-main">Lưu</button>
          <button type="button" className="lb-btn" onClick={() => setEditing(false)}>Hủy</button>
        </form>
      ) : saved ? (
        <><span role="status">Đã lưu: <b>{name}</b></span><button type="button" className="lb-btn" onClick={edit}>Đổi tên</button></>
      ) : (
        <button type="button" className="lb-btn" onClick={() => (name ? save(name) : edit())}>Lưu người này</button>
      )}
      {failed && <p role="alert">Trình duyệt không cho lưu. Hãy tắt chế độ ẩn danh rồi thử lại, hoặc chép liên kết để giữ lá số.</p>}
    </div>
  );
}
