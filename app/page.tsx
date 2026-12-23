import Link from 'next/link';
import StarField from '@/components/StarField';
import ThemeButton from '@/components/ThemeButton';
import { STARS } from '@/lib/reading/guide';

const STEPS = [
  ['Nhập ngày giờ sinh', 'Ngày dương lịch, giờ sinh và tỉnh, thành nơi sinh. Không cần đăng ký.'],
  ['Xem lá số', 'Bấm vào từng ô để biết sao đó nghĩa là gì. Xem thêm theo giai đoạn 10 năm và từng năm.'],
  ['Đọc luận giải', '13 mặt của cuộc sống. Mặt nào cũng nêu cả điểm tốt, điểm chưa tốt và việc nên làm.'],
  ['Hỏi thêm', 'Chưa rõ chỗ nào thì hỏi ngay trong trang, AI trả lời dựa trên lá số của bạn.'],
];

export default function HomePage() {
  return (
    <main className="lb-root lb-page lb-home">
      <StarField />
      <header className="lb-pagebar">
        <b>Lá số Tử Vi</b>
        <nav><Link href="/knowledge">Kiến thức</Link><Link href="/heming">Xem hợp</Link><ThemeButton /></nav>
      </header>

      <section className="lb-hero">
        <h1>Lá số Tử Vi</h1>
        <p>Lập lá số theo ngày giờ sinh ở Việt Nam và đọc luận giải ngắn gọn, dễ hiểu, nói cả mặt tốt lẫn điều cần cải thiện.</p>
        <Link href="/chart" className="lb-btn lb-btn-main">Lập lá số</Link>
      </section>

      <section>
        <h2>Cách dùng</h2>
        <ol className="lb-steps">{STEPS.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ol>
      </section>

      <section>
        <h2>14 chính tinh</h2>
        <div className="lb-stars">
          {STARS.map(s => <Link key={s.key} href={`/knowledge/${s.slug}`}><b className={`el-${s.elementKey}`}>{s.name}</b><span>{s.note}</span></Link>)}
        </div>
      </section>

      <footer>
        <p>Nội dung để tham khảo, không thay cho tư vấn y tế, tài chính hay pháp lý. Quyết định vẫn là của bạn.</p>
        <p>
          <Link href="/terms">Điều khoản</Link> · <Link href="/privacy">Quyền riêng tư</Link> · Mã nguồn mở:{' '}
          <a href="https://github.com/Renhuai123/ziwei-doushu" target="_blank" rel="noreferrer">ziwei-doushu</a>,{' '}
          <a href="https://github.com/SylarLong/iztro" target="_blank" rel="noreferrer">iztro</a> (MIT)
        </p>
      </footer>
    </main>
  );
}
