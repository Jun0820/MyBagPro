import { Search, SlidersHorizontal, ChevronRight, X, BookOpen } from 'lucide-react';
import buy from '../data/qi4d-buy.json';
import { driverGuides, driverSeries, tournament, shaftGuides } from '../lib/driverGuides.mjs';
import { useEffect, useState, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { fetchPublishedSettingProfiles, type PublicSettingProfile } from '../lib/contentProfiles';

import { driverKind, loftKey, flexKey, catalogNote, matchesDriver, type DriverFilters } from '../lib/driverCatalog.mjs';

const empty = { query:'',year:'',kind:'',loft:'',flex:'' };
const options = { year:'対象年', kind:'種類', loft:'ロフト', flex:'硬さ' };
const keys = Object.keys(options) as (keyof typeof options)[];
// Keep only the last catalog visit in memory. Free text stays out of URLs and analytics.
let previous: { key:string; filters:DriverFilters; guides:boolean; top:number } | undefined;

function ComparisonGuides() {
  return <nav aria-label="比較ガイド" className="mt-4 space-y-4">
    <h2 className="text-sm font-bold text-slate-600">シリーズ別に使用選手を比較</h2>
    <div className="grid gap-3 md:grid-cols-3">
      {driverSeries.map(series=><div key={series.slug} className="rounded-xl border bg-white p-4">
        <Link to={series.path} className="flex min-h-12 items-center justify-between gap-2 font-bold hover:underline">
          <span>{series.family}<span className="mt-1 block text-sm font-normal text-slate-600">{series.rows.length}人のロフトとシャフト</span></span>
          <ChevronRight size={18}/>
        </Link>
        <div className="mt-3 flex flex-wrap gap-2">{driverGuides.filter(g=>g.family===series.family && g.model).map(g=>
          <Link key={g.slug} to={g.path} className="rounded-lg bg-emerald-50 px-3 py-3 text-sm font-bold text-emerald-900 hover:underline">{g.label}・{g.rows.length}人</Link>)}</div>
      </div>)}
    </div>
    <h2 className="pt-2 text-sm font-bold text-slate-600">シャフト・大会・購入条件から探す</h2>
    <div className="divide-y rounded-xl border bg-white">
      {[...shaftGuides.map(g=>[g.path,g.label+'を使う'+g.rows.length+'人']),
        [tournament.path,'ダイキン女子2026｜14人のシャフト比較'],[buy.path,'Qi4D 9°｜新品と中古の総額を比べる']].map(([path,label])=>
        <Link key={path} to={path} className="flex items-center justify-between gap-2 p-4 text-sm font-bold text-emerald-900 hover:underline">{label}<ChevronRight className="shrink-0" size={16}/></Link>)}
    </div>
  </nav>;
}

const profileRows = (profiles:PublicSettingProfile[]) => profiles.flatMap(p => p.clubs
    .filter(c => c.category === 'Driver' && c.model && p.sources.length && p.seasonYear)
    .map(c => ({
      name: p.name, slug: p.slug, year: String(p.seasonYear),
      brand:c.brand, title:c.model, model: [c.brand,c.model].filter(Boolean).join(' '), loft: loftKey(c.loft),
      kind: driverKind(c.model,c.specLabel), flex: flexKey(c.shaftFlex),
      shaft: [c.shaftBrand,c.shaftModel,c.shaftFlex].filter(Boolean).join(' '),
    }))).sort((a,b)=>b.year.localeCompare(a.year) || a.model.localeCompare(b.model,'ja'));

type DriverRow = ReturnType<typeof profileRows>[number];
let cached: DriverRow[] | undefined;
let pending: Promise<DriverRow[]> | undefined;
function loadRecords() {
  if (!pending) pending = (async () => {
    if (import.meta.env.PROD) {
      try {
        const response = await fetch('/driver-records.json',{signal:AbortSignal.timeout(7000)});
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data) && data.length && data.every(r=>
            ['name','slug','year','brand','title','loft','kind','flex','shaft','model'].every(k=>typeof r?.[k]==='string')
            && /^[a-zA-Z0-9_-]+$/.test(r.slug))) return data as DriverRow[];
        }
      } catch { /* Use the full published profiles if the compact file is unavailable. */ }
    }
    return profileRows(await fetchPublishedSettingProfiles());
  })().finally(()=>{pending=undefined;});
  return pending;
}

export const DriversCatalogPage = () => {
  const [records,setRecords] = useState<DriverRow[] | undefined>(cached);
  const { key } = useLocation();
  const [filters,setFilters] = useState<DriverFilters>(()=>previous?.key===key ? previous.filters : empty);
  const [guides,setGuides] = useState(()=>previous?.key===key && previous.guides);
  const [expanded,setExpanded] = useState(false);
  const [retry,setRetry] = useState(0);
  const restore = useRef(previous?.key===key ? previous.top : 0);
  const selected = keys.filter(k=>filters[k]);
  const activeFilters = Object.values(filters).some(v=>v.trim());
  useEffect(()=>{
    if (!records || !restore.current) return;
    const frame = requestAnimationFrame(()=>{window.scrollTo(0,restore.current);restore.current=0;});
    return ()=>cancelAnimationFrame(frame);
  },[records]);
  function remember() {
    previous = { key, filters, guides, top:window.scrollY };
  }
  useEffect(() => {
    let active = true;
    if (cached) return;
    loadRecords().then(data => {
      if (data.length) cached=data;
      if (active) setRecords(data);
    })
      .catch(() => { if (active) setRecords([]); });
    return () => { active = false; };
  }, [retry]);
  const rows = records || [];
  const searchStart = useRef<HTMLDivElement>(null);
  function revealResults() {
    const start = searchStart.current;
    if (!start) return;
    const offset = start.getBoundingClientRect().top - parseFloat(getComputedStyle(start).scrollMarginTop);
    if (offset < 0) window.scrollBy(0,offset);
  }
  const results = rows.filter(row=>matchesDriver(row,filters));
  return (
    <section className="mx-auto max-w-5xl scroll-mt-20 text-slate-900 md:scroll-mt-24" onClickCapture={e=>{
      if (e.target instanceof Element && e.target.closest('a')) remember();
    }}>
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-black tracking-tight sm:text-3xl">プロの使用ドライバー</h1>
        <Link to="/pros" className="flex min-h-11 shrink-0 items-center text-sm font-bold text-emerald-800">選手一覧<ChevronRight size={16}/></Link>
      </div>
      <div className="my-3 flex gap-5 border-b border-slate-200 text-sm font-bold">
        {[false,true].map(g=><button key={String(g)} aria-pressed={guides===g} onClick={()=>setGuides(g)}
          className={'flex min-h-11 items-center gap-2 border-b-[3px] px-1 '+(guides===g?'border-emerald-700 text-emerald-800':'border-transparent text-slate-600')}>
          {g?<><BookOpen size={16}/>比較ガイド</>:'使用クラブ一覧'}
        </button>)}
      </div>
      {guides ? <ComparisonGuides/> : <>
        <div ref={searchStart} className="h-0 scroll-mt-[76px] md:scroll-mt-[88px]" aria-hidden="true"/>
        <div className="sticky top-[68px] z-20 -my-2 flex gap-2 bg-[#f5f7f3] py-2 md:top-20">
          <label className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-3.5 text-slate-500" size={19}/>
            <input type="search" aria-label="選手名・モデル名・シャフトで検索" placeholder="選手名・モデルなど"
              className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-2 text-base placeholder:text-sm placeholder:text-slate-500 focus:outline-emerald-700"
              value={filters.query} onChange={e=>{revealResults();setFilters({...filters,query:e.target.value});}}/>
          </label>
          <button aria-expanded={expanded} aria-controls="driver-options" onClick={()=>{revealResults();setExpanded(!expanded);}}
            className={'flex h-12 shrink-0 items-center gap-1.5 rounded-xl px-3 text-sm font-bold '+(expanded||selected.length?'bg-emerald-800 text-white':'border border-slate-300 bg-white')}>
            <SlidersHorizontal size={16}/>絞り込み{selected.length ? " ("+selected.length+")" : ""}
          </button>
        </div>
        <div id="driver-options" hidden={!expanded} className="mt-3 rounded-xl border bg-white p-3">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {keys.map(k=>{
              const values = [...new Set(rows.map(r=>r[k]))];
              if (k==='loft') values.sort((a,b)=>(parseFloat(a)||Infinity)-(parseFloat(b)||Infinity));
              if (k==='flex') values.sort();
              return <label key={k} className="min-w-0 text-sm font-bold">{options[k]}
                <select className="mt-1 h-11 w-full rounded-lg border bg-slate-50 px-2 text-base font-normal"
                  value={filters[k]} onChange={e=>setFilters({...filters,[k]:e.target.value})}>
                  <option value="">すべて</option>
                  {values.map(v=><option key={v} value={v}>{v}{k==='year'?'年':''}</option>)}
                </select>
              </label>;
            })}
          </div>
          <p className="my-3 text-xs leading-5 text-slate-600">{catalogNote}</p>
          <button className="min-h-11 w-full rounded-lg bg-emerald-800 font-bold text-white" onClick={()=>setExpanded(false)}>{results.length}件の結果を見る</button>
        </div>
        {!expanded && !!selected.length && <div className="mt-2 flex flex-wrap gap-2">{selected.map(k=>
          <button key={k} className="flex min-h-11 items-center gap-2 rounded-lg bg-emerald-50 px-3 text-sm font-bold text-emerald-900"
            aria-label={options[k]+'の条件を外す'} onClick={()=>setFilters({...filters,[k]:''})}>{options[k]} {filters[k]}<X size={14}/></button>)}</div>}
        <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-3 text-sm">
          <p role="status" className="text-slate-600">{!records?'読み込み中…':!rows.length?'読み込みに失敗しました':<>
            <strong className="text-base tabular-nums text-slate-900">{results.length}件</strong>　{activeFilters?'検索結果':'番手表の年順'}</>}</p>
          {!rows.length && records ? <button className="min-h-11 font-bold underline" onClick={()=>{setRecords(undefined);setRetry(retry+1);}}>再読み込み</button> :
            activeFilters ? <button className="min-h-11 font-bold text-emerald-800" onClick={()=>{setFilters(empty);setExpanded(false);}}>条件をクリア</button> :
            <span className="text-xs text-slate-600">選手ごとの番手表・出典へ</span>}
        </div>
        {!records && <div aria-hidden="true" className="min-h-screen divide-y overflow-hidden rounded-xl border bg-white">
          {[0,1,2,3,4,5,6,7].map(n=><div key={n} className="space-y-2 p-4 motion-safe:animate-pulse">
            <div className="h-4 w-24 rounded bg-slate-200"/><div className="h-4 w-2/3 rounded bg-slate-100"/><div className="h-4 w-1/2 rounded bg-slate-100"/>
          </div>)}
        </div>}
        {rows.length>0 && !results.length && <p className="rounded-xl border bg-white p-6 text-sm">該当する記録がありません。検索語を短くするか、絞り込み条件を外してください。</p>}
        {!!results.length && <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="hidden grid-cols-[22%_34%_14%_1fr_18px] bg-slate-100 px-5 py-3 text-sm font-bold text-slate-600 md:grid">
            <span>選手・対象年</span><span>ドライバー</span><span>ロフト</span><span>シャフト・硬さ</span>
          </div>
          <ul className="divide-y divide-slate-200">
            {results.map((r,i)=><li key={r.slug+'-'+i}>
              <Link to={'/pros/'+r.slug} className="group grid scroll-mt-40 scroll-mb-28 grid-cols-[minmax(0,1fr)_auto_14px] items-center gap-x-2 px-3.5 py-3.5 [overflow-wrap:anywhere] hover:bg-emerald-50 focus-visible:outline-offset-[-3px] md:grid-cols-[22%_34%_14%_1fr_18px] md:gap-x-0 md:px-5 md:py-4">
                <div className="flex flex-wrap items-center gap-2 md:block md:pr-3">
                  <h2 className="text-base font-bold leading-6 group-hover:text-emerald-800">{r.name}</h2>
                  <span className="text-xs text-slate-500">{r.year}年</span>
                  {r.kind==='ミニ' && <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-bold text-slate-600 md:ml-2">ミニ</span>}
                </div>
                <div className="col-span-2 mt-1 text-sm font-bold leading-5 md:col-span-1 md:mt-0 md:pr-4 md:text-base">
                  {r.brand && !r.title.toLowerCase().startsWith(r.brand.toLowerCase()) && <span className="mr-1.5 text-xs font-medium text-slate-600 md:block">{r.brand}{' '}</span>}
                  {r.title}
                </div>
                <div className="col-start-2 row-start-1 max-w-28 text-right text-sm font-bold tabular-nums text-emerald-800 md:col-auto md:row-auto md:pr-3 md:text-left md:text-base">
                  <span className="sr-only">ロフト </span>{r.loft==='記載なし'?<span className="text-xs font-normal text-slate-500"><span className="md:hidden" aria-hidden="true">ロフト </span>記載なし</span>:r.loft}
                </div>
                <p className="col-span-2 mt-1 text-[13px] leading-5 text-slate-600 md:col-span-1 md:mt-0 md:pr-3 md:text-sm">
                  <span className="md:sr-only">シャフト　</span>{r.shaft || '記載なし'}
                </p>
                <ChevronRight className="col-start-3 row-span-3 row-start-1 text-slate-400 group-hover:text-emerald-800 md:col-auto md:row-auto" size={16}/>
              </Link>
            </li>)}
          </ul>
        </div>}
        <p className="mt-4 text-sm text-slate-600">各年の番手表に基づく記録です。現在の使用状況と異なる場合があります。</p>
      </>}
    </section>
  );
};
