import Link from 'next/link';
import { PALACES, STARS } from '@/lib/reading/guide';
import { EXTRA_STARS } from '@/lib/reading/content/extras';
import { vi } from '@/lib/i18n/vi';

export const metadata = {
  title: 'Kiến thức Tử Vi cơ bản · 12 cung, 14 chính tinh',
  description: 'Giải thích ngắn gọn, dễ hiểu về lá số tử vi: 12 cung, 14 chính tinh, sao tốt, sao xấu, đại vận và cách đọc lá số.',
  alternates: { canonical: '/knowledge' },
};

const extras = Object.entries(EXTRA_STARS);

export default function KnowledgePage() {
  return (
    <main className="lb-root lb-page">
      <header className="lb-pagebar"><Link href="/">← Trang chủ</Link><Link href="/chart">Lập lá số</Link></header>
      <h1>Kiến thức Tử Vi cơ bản</h1>
      <p className="lb-lead">Những điều cần biết để tự đọc lá số của mình.</p>

      <section>
        <h2>Lá số tử vi là gì</h2>
        <p>Lá số là bảng 12 ô, gọi là 12 cung, mỗi cung nói về một mặt của cuộc sống. Các sao được xếp vào cung theo năm, tháng, ngày, giờ sinh âm lịch và giới tính. Đây là các sao quy ước theo phép tính lịch, không phải vị trí sao thật trên trời.</p>
        <p>Tử vi là một nét văn hóa lâu đời ở Việt Nam. Nên xem lá số như một cách nhìn lại bản thân: biết điểm mạnh để dùng, biết điểm yếu để sửa. Chưa có bằng chứng khoa học cho thấy lá số đoán đúng tương lai.</p>
      </section>

      <section>
        <h2>Đọc lá số theo 5 bước</h2>
        <ol>
          <li><b>Xem cung Mệnh</b> để biết tính cách và năng lực chính.</li>
          <li><b>Xem cung có chữ Thân</b> để biết điều bạn sẽ coi trọng từ khoảng 30 tuổi trở đi.</li>
          <li><b>Xem cung của việc đang quan tâm</b>, ví dụ Tài Bạch cho tiền bạc, Phu Thê cho hôn nhân.</li>
          <li><b>Cân cả tốt lẫn xấu.</b> Cung nào cũng có hai mặt; một sao xấu không làm hỏng cả cung.</li>
          <li><b>Xem đại vận và năm</b> để biết giai đoạn này mặt nào nổi lên.</li>
        </ol>
      </section>

      <section>
        <h2>12 cung</h2>
        <dl className="lb-defs">{PALACES.map(p => <div key={p.name}><dt>{p.name}</dt><dd>{p.text}</dd></div>)}</dl>
      </section>

      <section>
        <h2>14 chính tinh</h2>
        <p>Chính tinh quyết định nét chính của mỗi cung. Bấm vào từng sao để xem điểm tốt, điểm chưa tốt ở mọi mặt.</p>
        <div className="lb-stars">
          {STARS.map(s => (
            <Link key={s.key} href={`/knowledge/${s.slug}`}><b className={`el-${s.elementKey}`}>{s.name}</b><span>{s.note}</span></Link>
          ))}
        </div>
      </section>

      <section>
        <h2>Sao giúp thêm</h2>
        <dl className="lb-defs">{extras.filter(([, x]) => x.kind === 'good').map(([k, x]) => <div key={k}><dt>{vi(k)}</dt><dd>{x.note}</dd></div>)}</dl>
      </section>
      <section>
        <h2>Sao gây trở ngại</h2>
        <p>Có các sao này không có nghĩa là chắc chắn gặp chuyện xấu, mà là chỗ cần cẩn thận hơn.</p>
        <dl className="lb-defs">{extras.filter(([, x]) => x.kind === 'bad').map(([k, x]) => <div key={k}><dt>{vi(k)}</dt><dd>{x.note}</dd></div>)}</dl>
      </section>

      <section>
        <h2>Bốn sao Hóa</h2>
        <dl className="lb-defs">
          <div><dt>Hóa Lộc</dt><dd>Thuận lợi, có tiền, có duyên. Mặt trái: dễ chủ quan.</dd></div>
          <div><dt>Hóa Quyền</dt><dd>Chủ động, có quyền. Mặt trái: áp lực, dễ áp đặt.</dd></div>
          <div><dt>Hóa Khoa</dt><dd>Danh tiếng, học vấn, có người giúp. Mặt trái: trọng hình thức.</dd></div>
          <div><dt>Hóa Kỵ</dt><dd>Vướng mắc, lo nghĩ. Mặt tốt: biết trước để làm kỹ hơn.</dd></div>
        </dl>
      </section>

      <section>
        <h2>Sáng và tối, đại vận, tuổi</h2>
        <dl className="lb-defs">
          <div><dt>Miếu, Vượng, Đắc</dt><dd>Sao ở vị trí sáng, mặt tốt dễ phát huy.</dd></div>
          <div><dt>Hãm</dt><dd>Sao ở vị trí yếu, mặt chưa tốt dễ lộ ra hơn.</dd></div>
          <div><dt>Đại vận</dt><dd>Mỗi giai đoạn 10 năm ứng với một cung.</dd></div>
          <div><dt>Tuổi</dt><dd>Lá số tính tuổi mụ: tuổi dương lịch cộng thêm một, tính từ Tết Âm lịch.</dd></div>
        </dl>
      </section>

      <section>
        <h2>Lưu ý cho người sinh ở Việt Nam</h2>
        <ul>
          <li>Giờ Việt Nam là múi giờ thứ 7. Trang tự chỉnh giờ theo tỉnh, thành nơi sinh.</li>
          <li>Trước năm 1975, giờ đồng hồ ở miền Nam và miền Bắc có giai đoạn khác nhau. Nếu sinh thời đó và giờ sinh sát ranh giới, nên lập thêm lá số giờ liền kề để so sánh.</li>
          <li>Ngày âm tính theo lịch Việt Nam, có vài ngày, vài tháng khác lịch Trung Quốc. Ví dụ Tết Ất Sửu 1985 ở Việt Nam là 21/1, sớm hơn gần một tháng.</li>
          <li>Mỗi giờ âm lịch dài hai tiếng. Sai giờ là lá số khác hẳn, nên hỏi lại cha mẹ hoặc xem giấy khai sinh.</li>
          <li>Mỗi thầy, mỗi sách có thể xếp vài sao khác nhau, nên lá số ở các trang có thể lệch ít nhiều.</li>
        </ul>
      </section>
    </main>
  );
}
