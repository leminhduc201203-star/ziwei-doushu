import type { MetadataRoute } from 'next';

/** Cho phép thêm vào màn hình chính. Không đặt start_url: thêm từ trang lá số thì mở lại đúng lá số đó. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Lá số Tử Vi',
    short_name: 'Lá số Tử Vi',
    description: 'Lập lá số tử vi và đọc luận giải dễ hiểu',
    lang: 'vi',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#020810',
    theme_color: '#020810',
    icons: [
      { src: '/icon', sizes: '512x512', type: 'image/png' },
      { src: '/apple-icon', sizes: '180x180', type: 'image/png' },
    ],
  };
}
