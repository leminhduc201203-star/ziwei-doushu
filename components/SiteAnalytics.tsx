'use client';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';

/** Ngày giờ sinh nằm sau dấu # của địa chỉ trang lá số; cắt bỏ trước khi gửi thống kê truy cập. */
const stripHash = <T extends { url: string }>(e: T): T => ({ ...e, url: e.url.split('#')[0] });

export default function SiteAnalytics() {
  return (
    <>
      <Analytics beforeSend={stripHash} />
      <SpeedInsights beforeSend={stripHash} />
    </>
  );
}
