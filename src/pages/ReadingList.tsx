import {useState,useEffect,useMemo,useRef} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {ChevronRight,Search} from 'lucide-react';
import {fetchPublishedArticles,type PublicArticle} from '../lib/articles';
import {indexArticle,searchArticles} from '../lib/reading.mjs';
import {articleCover} from '../lib/articleVisuals';
import {trackEvent} from '../lib/analytics';

const labels={all:'すべて',column:'読みもの',update:'更新情報',news:'お知らせ'};
const batch=20;
let saved:{key:string;query:string;category:string;limit:number;top:number}|undefined;

export function ReadingList(){
  const {key,state:route}=useLocation();
  return <ReadingResults key={key} pageKey={key} initialQuery={typeof route?.siteQuery==='string'?route.siteQuery:''}/>;
}

function ReadingResults({pageKey:key,initialQuery}:{pageKey:string;initialQuery:string}){
  const state=saved?.key===key?saved:undefined;
  const [query,setQuery]=useState(state?.query??initialQuery);
  const [category,setCategory]=useState(state?.category||'all');
  const [limit,setLimit]=useState(state?.limit||batch);
  const [articles,setArticles]=useState<PublicArticle[]>();
  const top=useRef(state?.top||0);
  useEffect(()=>{
    let active=true;
    fetchPublishedArticles({limit:Infinity}).then(data=>{if(active)setArticles(data);}).catch(()=>{if(active)setArticles([]);});
    return ()=>{active=false;};
  },[]);
  useEffect(()=>{
    if(!articles || !top.current) return;
    const id=requestAnimationFrame(()=>{window.scrollTo(0,top.current);top.current=0;});
    return ()=>cancelAnimationFrame(id);
  },[articles]);
  const index=useMemo(()=>(articles||[]).map(indexArticle),[articles]);
  const results=useMemo(()=>searchArticles(index,query,category),[index,query,category]);
  const more=results.length-limit;
  function remember(){saved={key,query,category,limit,top:window.scrollY};}
  return <div className="mx-auto min-h-screen max-w-4xl pb-12 text-slate-900">
    <div className="mb-3 flex items-center justify-between">
      <h1 className="text-2xl font-black tracking-tight md:text-3xl">記事・コラム</h1>
      <Link className="flex min-h-11 items-center text-sm font-bold text-emerald-800" to="/pros">選手一覧<ChevronRight size={16}/></Link>
    </div>
    <label className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 focus-within:ring-2 focus-within:ring-emerald-700">
      <Search size={18} className="shrink-0 text-slate-500"/>
      <input type="search" aria-label="記事を検索" placeholder="選手名・クラブ名・悩みで検索" value={query} onChange={e=>{setQuery(e.target.value);setLimit(batch);}}
        className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-sm placeholder:text-slate-500"/>
    </label>
    <div className="mt-2 flex flex-wrap gap-x-5 border-b text-sm font-bold">
      {Object.entries(labels).filter(([k])=>k==='all'||articles?.some(a=>a.articleType===k)).map(([k,label])=>
        <button key={k} aria-pressed={category===k} onClick={()=>{setCategory(k);setLimit(batch);}}
          className={'min-h-11 border-b-[3px] px-1 '+(category===k?'border-emerald-700 text-emerald-800':'border-transparent text-slate-600')}>{label}</button>)}
    </div>
    <div className="flex min-h-12 items-center justify-between text-sm">
      <p role="status" className="text-slate-600">{!articles?'読み込み中…':!articles.length?'記事を取得できませんでした':<><b className="text-slate-900">{results.length}件</b>　{query.trim()?'タイトル一致を優先':'新着順'}</>}</p>
      {(!articles?.length && articles)?<button onClick={()=>window.location.reload()}>再読み込み</button>:(query||category!=='all')&&<button className="min-h-11 font-bold text-emerald-800" onClick={()=>{setCategory('all');setQuery('');setLimit(batch);}}>条件をクリア</button>}
    </div>
    {articles && !!articles.length && !results.length && <p className="rounded-xl border bg-white p-5">該当する記事がありません。検索語を短くするか、条件をクリアしてください。</p>}
    <div className="divide-y overflow-hidden rounded-2xl border bg-white">
      {results.slice(0,limit).map(a=>{
        const cover=articleCover(a.slug);
        return <Link key={a.slug} to={'/articles/'+a.slug} state={{fromReadingList:true}}
        onClick={()=>{remember();trackEvent('article_list_click',{article_slug:a.slug,article_type:a.articleType,source_page:'articles'});}}
        className="group flex items-center justify-between gap-3 px-4 py-4 hover:bg-emerald-50 focus-visible:outline-offset-[-3px] md:px-6">
        {cover && <img src={cover.url.replace('/article-visuals/', '/article-visuals/thumbs/')} alt="" loading="lazy" width={320} height={200}
          className="hidden shrink-0 rounded-lg bg-emerald-50 object-cover min-[360px]:block min-[360px]:size-20 sm:h-24 sm:w-36" />}
        <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
          <div className="mb-1 flex items-center gap-3 text-xs text-slate-500">
            <span className="font-bold text-emerald-800">{labels[a.articleType]}</span>
            {a.publishedAt && <time dateTime={a.publishedAt}>{new Date(a.publishedAt).toLocaleDateString('ja-JP',{timeZone:'Asia/Tokyo'})}</time>}
          </div>
          <h2 className="font-bold leading-6 group-hover:text-emerald-900 md:text-lg">{a.title}</h2>
          {a.excerpt && <p className="mt-1 hidden text-sm leading-6 text-slate-600 md:line-clamp-2">{a.excerpt}</p>}
        </div><ChevronRight className="shrink-0 text-slate-400" size={17}/>
      </Link>})}
    </div>
    {more>0 && <button className="mt-4 min-h-12 w-full rounded-xl border border-emerald-800 bg-white font-bold text-emerald-800" onClick={()=>setLimit(limit+batch)}>さらに{Math.min(batch,more)}件を表示</button>}
    <nav aria-label="関連ガイド" className="mt-6 flex flex-wrap gap-x-5 text-sm font-bold text-emerald-800">
      {([['compare','7Wと4Hの比較','/articles/g440-7w-4h-spec-comparison-2026'],['drivers','ドライバー一覧','/clubs/drivers'],['share','Golf IDの共有ガイド','/articles/golf-id-profile-sharing-checklist-2026']]).map(([id,title,path])=><Link key={id} to={path} onClick={()=>trackEvent('article_journey_click',{source_page:'articles',journey_id:id,destination:path})} className="py-3 underline">{title}</Link>)}
    </nav>
  </div>;
}
