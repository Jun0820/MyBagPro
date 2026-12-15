import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search } from 'lucide-react';
import { fetchPublishedArticles } from '../lib/articles';
import { fetchPublishedSettingProfiles } from '../lib/contentProfiles';
import { findPlayer, indexPlayer } from '../lib/playerSearch';
import { indexArticle, searchArticles } from '../lib/reading.mjs';

export function SiteSearch({onClose}:{onClose:()=>void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query,setQuery] = useState('');
  const [players,setPlayers] = useState<ReturnType<typeof indexPlayer>[]>();
  const [articles,setArticles] = useState<ReturnType<typeof indexArticle>[]>();
  const {key} = useLocation();
  const initial = useRef(key);
  useEffect(()=>{ if (key!==initial.current) onClose(); },[key,onClose]);
  useEffect(()=>{
    const modal = dialog.current!;
    modal.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow='hidden';
    let live = true;
    fetchPublishedSettingProfiles().then(data=>data.map(indexPlayer)).catch(()=>[]).then(data=>{if(live)setPlayers(data);});
    fetchPublishedArticles({limit:Infinity}).then(data=>data.map(indexArticle)).catch(()=>[]).then(data=>{if(live)setArticles(data);});
    return ()=>{live=false; document.body.style.overflow=overflow; modal.close();};
  },[]);
  const term = query.trim();
  const listQuery = new URLSearchParams({search:term}).toString();
  const results = useMemo(()=>term ? players?.flatMap(entry=>{
    const hit = findPlayer(entry,term);
    return hit ? [{player:entry.setting,...hit}] : [];
  }).sort((a,b)=>a.rank-b.rank) : [],[players,term]);
  const reads = useMemo(()=>term && articles ? searchArticles(articles,term,'all') : [],[articles,term]);
  const row = 'block py-3 text-sm font-bold leading-5 hover:text-emerald-800';
  return <dialog ref={dialog} aria-label="サイト内検索" onCancel={onClose}
    onClick={e=>{if(e.target===dialog.current)onClose();}}
    className="fixed inset-0 mx-auto mb-auto mt-3 max-h-[88dvh] w-[94%] max-w-3xl overflow-y-auto overscroll-contain rounded-2xl bg-white p-0 text-slate-900 shadow-xl backdrop:bg-emerald-950/40 md:mt-16">
    <div className="px-4 pb-4 md:px-6">
      <div className="sticky top-0 flex items-center gap-2 bg-white py-3">
        <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border px-3 focus-within:ring-2 focus-within:ring-emerald-700">
          <Search size={18} className="shrink-0"/>
          <input type="search" aria-label="選手・クラブ・記事を検索" placeholder="選手・クラブ・記事を検索"
            value={query} onChange={e=>{setQuery(e.target.value);dialog.current?.scrollTo(0,0);}}
            className="h-12 min-w-0 flex-1 text-base outline-none placeholder:text-sm"/>
        </label>
        <button className="min-h-11 px-1 text-sm font-bold text-emerald-800" onClick={onClose}>閉じる</button>
      </div>
      {!term ? <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-slate-600">検索例</span>
        {['三浦桃香','G440 7W','ドライバー'].map(q=><button key={q} className="min-h-11 rounded-lg bg-emerald-50 px-3 text-sm font-bold text-emerald-900" onClick={()=>setQuery(q)}>{q}</button>)}
      </div> : <div className="grid gap-5 md:grid-cols-2">
        <section className="min-w-0 [overflow-wrap:anywhere]">
          <h2 className="border-b py-2 font-black">選手・使用クラブ</h2>
          <div className="divide-y">
            {!players ? <p className={row}>読み込み中…</p> : !players.length ? <p className={row}>選手を読み込めませんでした。</p> :
              !results?.length ? <p className={row}>一致する選手はいません。</p> :
              results.slice(0,5).map(({player,match,ballMatch})=>
                <Link key={player.slug} to={'/pros/'+player.slug} state={{listQuery}} onClick={onClose} className={row}>
                  {player.name} <span className="text-xs font-normal text-slate-600">{player.seasonYear && player.clubs.length ? player.seasonYear+'年':''}</span>
                  <span className="block font-normal">{match ? [match.specLabel,match.model].join(' ') : ballMatch ? player.ball : ''}</span>
                </Link>)}
          </div>
          <Link to={'/pros?'+listQuery} onClick={onClose} className={row+' text-emerald-800'}>選手一覧で絞り込む →</Link>
        </section>
        <section className="min-w-0 [overflow-wrap:anywhere]">
          <h2 className="border-b py-2 font-black">記事・コラム</h2>
          <div className="divide-y">
            {!articles ? <p className={row}>読み込み中…</p> : !articles.length ? <p className={row}>記事を読み込めませんでした。</p> :
              !reads.length ? <p className={row}>一致する記事はありません。</p> :
              reads.slice(0,5).map(a=><Link key={a.slug} to={'/articles/'+a.slug} className={row} onClick={onClose}>{a.title}</Link>)}
          </div>
          {!!reads.length && <Link to="/articles" state={{siteQuery:term}} onClick={onClose} className={row+' text-emerald-800'}>
            記事一覧で全{reads.length}件を見る →
          </Link>}
        </section>
      </div>}
    </div>
  </dialog>;
}
