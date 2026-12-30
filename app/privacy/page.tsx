export const metadata = { title: 'Chính sách bảo mật · Lá số Tử Vi', description: 'Chính sách bảo mật của Lá số Tử Vi' };

export default function PrivacyPage() {
  return (
    <>
      <header style={{ position: 'sticky', top: 0, zIndex: 50, background: 'var(--bg-0)', borderBottom: '1px solid var(--bdr)', padding: '14px 24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <a href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--tx-3)', textDecoration: 'none' }}>
          <span style={{ fontSize: '16px' }}>‹</span>
          <span>Về trang chủ</span>
        </a>
        <div style={{ width: '1px', height: '20px', background: 'var(--bdr-med)' }} />
        <span style={{ fontSize: '12px', color: 'var(--ac)', letterSpacing: '0.2em' }}>Lá số Tử Vi</span>
      </header>
      <main style={{ maxWidth: 800, margin: '0 auto', padding: '60px 24px 80px', color: 'var(--tx-1)', lineHeight: 1.8 }}>
        <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 8 }}>Chính sách bảo mật</h1>
        <p style={{ fontSize: 12, color: 'var(--tx-3)', marginBottom: 32 }}>Cập nhật lần cuối: tháng 4/2026</p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>1. Thông tin chúng tôi thu thập</h2>
      <p>Để lập và luận giải lá số Tử Vi, chúng tôi có thể thu thập các thông tin sau:</p>
      <ul style={{ paddingLeft: 24 }}>
        <li><strong>Thông tin cần cho lá số</strong>: họ tên (không bắt buộc), ngày tháng năm sinh dương lịch, giờ sinh, giới tính, kinh độ nơi sinh</li>
        <li><strong>Thông tin tài khoản (sau khi đăng ký)</strong>: số điện thoại (để xác minh qua SMS và dịch vụ hội viên)</li>
        <li><strong>Thông tin tương tác</strong>: lượt nhấp, lượt xem và lịch sử lá số của bạn trên trang</li>
        <li><strong>Thông tin phản hồi</strong>: đánh giá &quot;đúng / không đúng&quot; và góp ý bằng chữ về nội dung luận giải</li>
        <li><strong>Thông tin thanh toán</strong>: được xử lý qua bên thanh toán thứ ba khi mua hội viên hoặc dịch vụ lẻ; nền tảng không lưu số thẻ đầy đủ hay mật khẩu</li>
      </ul>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>2. Cách chúng tôi sử dụng thông tin</h2>
      <ul style={{ paddingLeft: 24 }}>
        <li>Thông tin lá số chỉ dùng cho lần luận giải này và lịch sử lá số trong tài khoản của bạn</li>
        <li>Số điện thoại dùng để đăng ký, đăng nhập và thông báo đơn hàng</li>
        <li>Thông tin phản hồi dùng để cải thiện chất lượng nội dung (phân tích tổng hợp sau khi ẩn danh)</li>
        <li>Dữ liệu tổng hợp có thể dùng cho nghiên cứu và tối ưu nền tảng</li>
      </ul>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>3. Chia sẻ thông tin và bên thứ ba</h2>
      <p>Ngoài các trường hợp dưới đây, chúng tôi không chia sẻ thông tin cá nhân của bạn với bên thứ ba:</p>
      <ul style={{ paddingLeft: 24 }}>
        <li>Nhà cung cấp dịch vụ thanh toán: xử lý thanh toán đơn hàng</li>
        <li>Nhà cung cấp dịch vụ SMS: gửi mã xác minh</li>
        <li>Nhà cung cấp hạ tầng đám mây (như Vercel / Cloudflare / GitHub): vận hành kỹ thuật</li>
        <li>Lá số và bài luận giải được tạo ngay trong trình duyệt. Ngày giờ sinh nằm trong liên kết của trang, sau dấu #, không gửi về máy chủ; ai có liên kết đó đều xem được lá số.</li>
        <li>Khi bạn dùng ô “Hỏi thêm về lá số”, câu hỏi cùng dữ liệu lá số (không gồm họ tên) và bài luận giải được gửi cho Google Gemini để trả lời. Ở gói miễn phí, Google có thể dùng nội dung này để cải thiện dịch vụ; đừng nhập thông tin nhạy cảm.</li>
        <li>Yêu cầu hợp pháp của cơ quan tư pháp hoặc nhà nước theo quy định pháp luật</li>
      </ul>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>4. Bảo mật thông tin</h2>
      <p>Chúng tôi áp dụng các biện pháp kỹ thuật và quản lý phổ biến để bảo vệ thông tin của bạn (mã hóa truyền tải HTTPS, mã hóa lưu trữ, kiểm soát quyền truy cập…). Tuy nhiên, việc truyền dữ liệu qua Internet không thể an toàn tuyệt đối.</p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>5. Quyền của bạn</h2>
      <ul style={{ paddingLeft: 24 }}>
        <li><strong>Xem</strong>: xem toàn bộ lịch sử lá số và đơn hàng trong trang tài khoản</li>
        <li><strong>Xóa</strong>: liên hệ hỗ trợ để xóa lá số cụ thể hoặc xóa tài khoản</li>
        <li><strong>Xuất</strong>: yêu cầu xuất toàn bộ dữ liệu cá nhân của bạn</li>
      </ul>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>6. Cookie và bộ nhớ cục bộ</h2>
      <p>Trang dùng cookie / localStorage để lưu lựa chọn giao diện sáng/tối và danh sách “Người đã lưu” (tên, ngày giờ sinh, giới tính, nơi sinh). Danh sách này chỉ nằm trong trình duyệt của bạn, không gửi về máy chủ; ai dùng chung trình duyệt đều xem được. Bạn xóa từng người ngay ở trang Lập lá số. Bạn có thể tắt trong cài đặt trình duyệt, nhưng một số chức năng có thể bị ảnh hưởng.</p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>7. Người chưa thành niên</h2>
      <p>Nội dung mệnh lý trên nền tảng dành cho người từ 18 tuổi. Người chưa thành niên chỉ nên sử dụng khi có sự đồng ý của người giám hộ và không dùng kết quả luận giải cho các quyết định lớn trong đời.</p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>8. Thay đổi chính sách</h2>
      <p>Chính sách này có thể được cập nhật định kỳ. Thay đổi quan trọng sẽ được thông báo rõ ràng. Tiếp tục sử dụng đồng nghĩa với việc bạn đồng ý với phiên bản cập nhật.</p>

        <p style={{ marginTop: 48, fontSize: 12, color: 'var(--tx-3)' }}>
          <a href="/terms" style={{ color: 'var(--ac)' }}>Điều khoản dịch vụ</a> · <a href="/" style={{ color: 'var(--ac)' }}>Về trang chủ</a>
        </p>
      </main>
    </>
  );
}
