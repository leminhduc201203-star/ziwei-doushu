import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

/** Biểu tượng: khung lá số 12 cung, cung Mệnh màu vàng. */
export default function Icon() {
  const u = 180 / 32;
  const cells = Array.from({ length: 16 }, (_, i) => [i % 4, Math.floor(i / 4)]).filter(([x, y]) => x === 0 || x === 3 || y === 0 || y === 3);
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#0b1322' }}>
        {cells.map(([x, y]) => (
          <div key={`${x}-${y}`} style={{ position: 'absolute', left: (6 + x * 5.2) * u, top: (6 + y * 5.2) * u, width: 4.4 * u, height: 4.4 * u, borderRadius: 0.7 * u, background: x === 1 && y === 3 ? '#f3cf6b' : '#8a6d2f' }} />
        ))}
      </div>
    ),
    size,
  );
}
