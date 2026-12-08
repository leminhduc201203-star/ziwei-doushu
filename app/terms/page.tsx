export const metadata = { title: 'Điều khoản dịch vụ · Lá số Tử Vi', description: 'Điều khoản dịch vụ và thỏa thuận người dùng của Lá số Tử Vi' };

export default function TermsPage() {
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
        <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 8 }}>Điều khoản dịch vụ</h1>
        <p style={{ fontSize: 12, color: 'var(--tx-3)', marginBottom: 32 }}>Cập nhật lần cuối: tháng 4/2026</p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>1. Tổng quan dịch vụ</h2>
      <p>Lá số Tử Vi (sau đây gọi là &quot;nền tảng&quot;) cung cấp dịch vụ lập và luận giải lá số dựa trên hệ thống Tử Vi Đẩu Số trong Thiên Kỷ của thầy Nghê Hải Hạ. Mọi nội dung mệnh lý chỉ mang tính tham khảo, <strong>không phải lời khuyên y tế, đầu tư, pháp lý, tâm lý hay cho các quyết định lớn trong đời</strong>.</p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>2. Quy tắc sử dụng</h2>
      <p>Khi sử dụng nền tảng, bạn đồng ý:</p>
      <ul style={{ paddingLeft: 24 }}>
        <li>Chỉ sử dụng cho mục đích hợp pháp và tham khảo cá nhân</li>
        <li>Không phát tán nội dung của nền tảng để bán, đăng lại hoặc công bố công khai</li>
        <li>Không có hành vi gây cản trở hoạt động bình thường của nền tảng</li>
        <li>Thông tin ngày giờ sinh cung cấp là đúng; nền tảng không chịu trách nhiệm về sai lệch luận giải do thông tin sai</li>
      </ul>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>3. Sở hữu trí tuệ và các hành vi bị cấm</h2>
      <p style={{ background: 'rgba(168,50,40,0.06)', border: '1px solid rgba(168,50,40,0.2)', padding: 16, borderRadius: 8 }}>
        <strong>Nội dung mệnh lý, kho kiến thức, thiết kế giao diện, phương án tích hợp thuật toán và kho ví dụ của nền tảng là do nền tảng tự xây dựng hoặc biên soạn hợp pháp.</strong><br/><br/>
        Nghiêm cấm các hành vi sau:<br/>
        ① Dùng crawler, script tự động, gọi API hàng loạt hoặc bất kỳ phương tiện kỹ thuật nào để thu thập nội dung của nền tảng;<br/>
        ② Dùng nội dung luận giải, văn bản hoặc dữ liệu API do nền tảng tạo ra <strong>để huấn luyện bất kỳ mô hình học máy nào</strong>;<br/>
        ③ Bán lại hoặc đăng nội dung do nền tảng tạo ra lên trang web, ứng dụng hoặc tài khoản mạng xã hội khác;<br/>
        ④ Dịch ngược, sao chép, sửa đổi mã nguồn của nền tảng để cung cấp dịch vụ tương tự dưới danh nghĩa riêng, trái với giấy phép mã nguồn.<br/><br/>
        Nền tảng bảo lưu quyền yêu cầu bồi thường và khởi kiện theo quy định pháp luật đối với hành vi vi phạm.
      </p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>4. Miễn trừ trách nhiệm</h2>
      <p>Nội dung mệnh lý được biên soạn từ Tử Vi Đẩu Số truyền thống và hệ thống của thầy Nghê Hải Hạ, <strong>không bảo đảm chính xác 100%</strong>. Vận mệnh chịu ảnh hưởng của cả Thiên, Địa, Nhân; kết quả của nền tảng chỉ là tham khảo để hiểu bản thân, người dùng nên nhìn nhận lý trí, không phụ thuộc quá mức vào một nhận định mệnh lý đơn lẻ.</p>
      <p>Nền tảng không chịu trách nhiệm pháp lý về bất kỳ hậu quả nào phát sinh từ việc sử dụng nội dung (bao gồm nhưng không giới hạn ở quyết định sai lầm, ảnh hưởng tâm lý, thay đổi trong các mối quan hệ…).</p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>5. Thay đổi và chấm dứt dịch vụ</h2>
      <p>Nền tảng có quyền điều chỉnh, tạm ngừng hoặc chấm dứt một phần hay toàn bộ dịch vụ bất kỳ lúc nào. Thay đổi quan trọng sẽ được thông báo trên trang hoặc qua email.</p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>6. Luật áp dụng và giải quyết tranh chấp</h2>
      <p>Mọi tranh chấp trước hết được giải quyết bằng thương lượng thiện chí; nếu không thành, sẽ được giải quyết tại tòa án có thẩm quyền theo quy định của pháp luật hiện hành.</p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>7. Liên hệ</h2>
      <p>Nếu có thắc mắc, vui lòng liên hệ qua kênh hỗ trợ được công bố trên nền tảng.</p>

        <p style={{ marginTop: 48, fontSize: 12, color: 'var(--tx-3)' }}>
          <a href="/privacy" style={{ color: 'var(--ac)' }}>Chính sách bảo mật</a> · <a href="/" style={{ color: 'var(--ac)' }}>Về trang chủ</a>
        </p>
      </main>
    </>
  );
}
