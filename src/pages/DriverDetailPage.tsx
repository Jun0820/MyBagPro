import { Link, useParams } from 'react-router-dom';
import { driverGuides, driverSeries, loftLabel } from '../lib/driverGuides.mjs';
import { trackEvent } from '../lib/analytics';

export const DriverDetailPage = () => {
  const { slug } = useParams();
  const page = driverGuides.find(g=>g.slug===slug);
  if (!page) return <section><h1>このモデルの比較資料は準備中です</h1><Link className="underline" to="/clubs/drivers">ドライバー一覧へ</Link></section>;
  return (
    <article className="mx-auto max-w-4xl pb-20 text-slate-800">
      <Link className="inline-block py-3 text-sm font-bold text-golf-700 underline" to="/clubs/drivers">← ドライバー一覧へ</Link>
      <header className="rounded-3xl bg-slate-900 p-5 text-white md:p-9">
        <p className="text-sm font-bold text-emerald-200">MyBagPro 独自集計　｜　2026.12.14</p>
        <h1 className="mt-4 text-2xl font-black leading-snug md:text-4xl">{page.title}</h1>
        <p className="mt-4 leading-7">{page.description}</p>
      </header>
      <nav aria-label={page.family+'のモデル別比較'} className="my-4 flex flex-wrap gap-2">
        {driverGuides.filter(g=>g.family===page.family).map(g=><Link key={g.slug} to={g.path} aria-current={page===g?'page':undefined}
          className={'rounded-xl px-4 py-3 text-sm font-bold '+(page===g?'bg-slate-900 text-white':'bg-white text-golf-700 ring-1 ring-slate-200')}>
          {g.label}　{g.rows.length}人</Link>)}
      </nav>
      <p className="rounded-2xl bg-emerald-50 p-5 text-sm leading-7">{page.note}</p>
      <h2 className="mt-7 text-xl font-black">選手別のロフトとシャフト</h2>
      <p className="mb-4 mt-1 text-sm leading-6">各選手の番手表から、ほかのクラブと購入先も確認できます。記録は取材時点のものです。</p>
      <ul className="grid gap-3 md:grid-cols-2">
        {page.rows.map(r=><li key={r.slug} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-lg font-black">{r.name}</h3>
          <p className="my-2 text-xl font-black text-golf-700">{r.model}　{loftLabel(r)}</p>
          <p className="text-sm">シャフト　{r.shaft}</p>
          <p className="mb-4 mt-2 text-sm text-slate-600">2026年 {r.when}</p>
          <div className="mt-auto flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-2 text-sm font-bold underline">
            <Link className="py-3" to={'/pros/'+r.slug} onClick={()=>trackEvent('driver_guide_profile',{guide_slug:page.slug,profile_slug:r.slug,model_name:r.model})}>番手表と購入先を見る →</Link>
            <a className="py-3 text-slate-600" href={r.url} target="_blank" rel="noopener noreferrer">出典　{r.source} ↗</a>
          </div>
        </li>)}
      </ul>
      <h2 className="mb-2 mt-7 font-bold">集計方法と対象範囲</h2>
      <p className="text-sm leading-7 text-slate-600">{page.method}</p>
      <nav className="mt-5 flex flex-wrap gap-4" aria-label="他のシリーズ">
        {driverSeries.filter(g=>g.family!==page.family).map(g=>
          <Link key={g.slug} to={g.path} className="py-3 font-bold text-golf-700 underline">{g.family}の比較へ →</Link>)}
      </nav>
    </article>
  );
};
