import buy from '../data/qi4d-buy.json';
import { driverGuides, driverSeries, tournament, shaftGuides } from '../lib/driverGuides.mjs';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchPublishedSettingProfiles, type PublicSettingProfile } from '../lib/contentProfiles';

const normalize = (text: string) => text.normalize('NFKC').toLowerCase().replace(/[\s-]/g, '');

export const DriversCatalogPage = () => {
  const [profiles, setProfiles] = useState<PublicSettingProfile[]>();
  const [query, setQuery] = useState('');
  const [year, setYear] = useState('');
  useEffect(() => {
    let active = true;
    fetchPublishedSettingProfiles().then(data => { if (active) setProfiles(data); })
      .catch(() => { if (active) setProfiles([]); });
    return () => { active = false; };
  }, []);
  const rows = (profiles || []).flatMap(p => p.clubs
    .filter(c => c.category === 'Driver' && c.model && p.sources.length && p.seasonYear)
    .map(c => ({
      name: p.name, slug: p.slug, year: String(p.seasonYear),
      model: [c.brand,c.model].filter(Boolean).join(' '), loft: c.loft,
      shaft: [c.shaftBrand,c.shaftModel,c.shaftFlex].filter(Boolean).join(' '),
    }))).sort((a,b)=>b.year.localeCompare(a.year) || a.model.localeCompare(b.model,'ja'));
  const terms = query.trim().split(/\s+/).map(normalize);
  const results = rows.filter(r => (!year || year === r.year) &&
    terms.every(t => normalize([r.model,r.name,r.shaft,r.loft].join(' ')).includes(t)));

  return (
    <section className="mx-auto max-w-5xl pb-20">
      <div className="rounded-3xl bg-slate-900 p-6 text-white md:p-10">
        <Link to="/pros" className="text-sm underline">選手一覧へ</Link>
        <h1 className="mt-4 text-2xl font-black md:text-4xl">プロの使用ドライバー一覧</h1>
        <p className="mt-3 text-sm leading-7 text-slate-200">選手の番手表に掲載した記録です。年はその表の対象年で、現在の使用状況とは異なる場合があります。出典と用具別の追加情報は選手名から確認できます。</p>
        <div className="mt-5 flex flex-wrap gap-2 text-base text-slate-900">
          <input type="search" aria-label="選手名・モデル名・シャフトで検索" placeholder="例　三浦桃香、G440、Diamana"
            className="min-w-0 flex-auto rounded-xl bg-white p-3" value={query} onChange={e=>setQuery(e.target.value)} />
          <select aria-label="番手表の対象年" className="rounded-xl bg-white p-3" value={year} onChange={e=>setYear(e.target.value)}>
            <option value="">すべての年</option>
            {[...new Set(rows.map(r=>r.year))].map(y=><option key={y} value={y}>{y}年</option>)}
          </select>
        </div>
      </div>
      <nav aria-label="シリーズ別の比較" className="mt-4 rounded-2xl bg-emerald-50 p-4">
        <h2 className="font-bold">プロのロフト・シャフトを比較</h2>
        <Link to={tournament.path} className="mt-3 block rounded-xl bg-slate-900 px-4 py-3 font-bold text-white">
          女子プロ14人のシャフト比較　50g台のR・S・Xを見比べる →
          <span className="mt-1 block text-xs font-normal text-emerald-100">2026年 ダイキンオーキッドレディス</span>
        </Link>
        <h3 className="mt-4 text-sm font-bold">シャフトから探す</h3>
        <div className="mt-2 flex flex-wrap gap-2">{shaftGuides.map(g=><Link key={g.slug} to={g.path} className="rounded-xl bg-white px-3 py-3 text-sm font-bold text-golf-700 underline">{g.label}　{g.rows.length}人</Link>)}</div>
        {driverSeries.map(series=><div key={series.slug} className="mt-3 flex flex-wrap items-center gap-2">
          <Link to={series.path} className="w-full py-2 text-sm font-bold text-golf-700 underline md:w-64">{series.family}　{series.rows.length}人を比較 →</Link>
          {driverGuides.filter(g=>g.family===series.family && g.model).map(g=>
            <Link key={g.slug} to={g.path} className="rounded-xl bg-white px-4 py-3 text-sm font-bold text-golf-700 underline">{g.label}　{g.rows.length}人</Link>)}
        </div>)}
        <Link to={buy.path} className="my-3 block rounded-xl bg-emerald-800 p-4 font-bold text-white">Qi4D 9°　新品と中古の総額を比べる →</Link>
      </nav>
      <p role="status" className="my-5 text-sm font-bold">{!profiles ? '読み込み中…' : !rows.length ? 'データを取得できませんでした。' : results.length ? results.length+'件の使用記録' : '該当なし。選手名やモデル名を短くしてお試しください。'}</p>
      <ul className="grid gap-3 md:grid-cols-2">
        {results.map((r,i)=><li key={r.slug+'-'+i} className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-sm text-slate-600">{r.year}年の番手表</div>
          <h2 className="my-2 text-lg font-bold">{r.model}</h2>
          <p className="text-sm leading-7">ロフト　{r.loft || '記載なし'}<br/>シャフト　{r.shaft || '記載なし'}</p>
          <Link className="mt-3 inline-block py-2 font-bold text-golf-700 underline" to={'/pros/'+r.slug}>{r.name}のセッティングと出典 →</Link>
        </li>)}
      </ul>
    </section>
  );
};
