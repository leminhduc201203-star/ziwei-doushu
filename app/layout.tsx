import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import SiteAnalytics from '@/components/SiteAnalytics';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Lá số Tử Vi · Lập lá số và luận giải dễ hiểu',
  description: 'Lập lá số tử vi theo ngày giờ sinh ở Việt Nam, luận giải ngắn gọn 13 mặt: điểm tốt, điểm chưa tốt và việc nên làm.',
  keywords: 'tử vi, lá số tử vi, lập lá số tử vi, luận giải tử vi, 14 chính tinh, 12 cung, đại vận',
  appleWebApp: { capable: true, title: 'Lá số Tử Vi' },
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Lá số Tử Vi · Lập lá số và luận giải dễ hiểu',
    description: 'Lập lá số tử vi theo ngày giờ sinh ở Việt Nam, luận giải ngắn gọn 13 mặt: điểm tốt, điểm chưa tốt và việc nên làm.',
    url: SITE_URL,
    siteName: 'Lá số Tử Vi',
    locale: 'vi_VN',
    type: 'website',
  },
  // 站长平台验证（拿到 verification code 后填入对应字段，重新部署即可）
  verification: {
    // Google Search Console: 在 https://search.google.com/search-console 添加站点后获取
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || undefined,
    // Bing Webmaster Tools: 在 https://www.bing.com/webmasters 添加站点后获取
    other: {
      'msvalidate.01': process.env.NEXT_PUBLIC_BING_VERIFICATION || '808FFC6023A2C359B375DD860FEDA856',
    },
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  themeColor: '#020810',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem('ziwei-theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t);else document.documentElement.setAttribute('data-theme','dark');}catch(e){}})();` }} />
      </head>
      <body className="min-h-screen">
        <ThemeProvider>
          {children}
        </ThemeProvider>
        <SiteAnalytics />
      </body>
    </html>
  );
}
