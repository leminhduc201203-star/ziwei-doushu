import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MAJOR_TEXT, TOPICS } from '@/lib/reading/compose';
import { MENH_SUMMARY } from '@/lib/reading/content/extras';
import { STARS } from '@/lib/reading/guide';

type Props = { params: Promise<{ star: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => STARS.map(s => ({ star: s.slug }));
const find = async (p: Props['params']) => { const { star } = await p; return STARS.find(s => s.slug === star); };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await find(params);
  return s ? {
    title: `Sao ${s.name}: điểm tốt, điểm chưa tốt ở 12 cung`,
    description: `${s.note} Ý nghĩa sao ${s.name} về tính cách, tình cảm, sự nghiệp, tiền bạc, sức khỏe.`,
    alternates: { canonical: `/knowledge/${s.slug}` },
  } : {};
}

export default async function StarPage({ params }: Props) {
  const s = await find(params);
  if (!s) notFound();
  const text = MAJOR_TEXT[s.key];
  return (
    <main className="lb-root lb-page">
      <header className="lb-pagebar"><Link href="/knowledge">← Kiến thức</Link><Link href="/chart">Lập lá số</Link></header>
      <h1>Sao {s.name}</h1>
      <p className="lb-lead">{s.note} Thuộc hành {s.element}. {MENH_SUMMARY[s.key]}</p>
      {TOPICS.map(t => {
        const [good, bad, tip] = text[t.key];
        return (
          <section key={t.key} className="lb-star-topic">
            <h2>{t.label}</h2>
            <dl>
              <div className="is-good"><dt>Tốt</dt><dd>{good}</dd></div>
              <div className="is-bad"><dt>Chưa tốt</dt><dd>{bad}</dd></div>
              <div className="is-tip"><dt>Nên làm</dt><dd>{tip}</dd></div>
            </dl>
          </section>
        );
      })}
      <nav className="lb-chips" aria-label="Các sao khác">
        {STARS.filter(x => x !== s).map(x => <Link key={x.key} className="lb-chip" href={`/knowledge/${x.slug}`}>{x.name}</Link>)}
      </nav>
    </main>
  );
}
