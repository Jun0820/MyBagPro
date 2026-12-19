import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { fetchPublishedArticles } from '../lib/articles';
import { fetchPublishedSettingProfiles } from '../lib/contentProfiles';
import { findPlayer, indexPlayer } from '../lib/playerSearch';
import { indexArticle, searchArticles } from '../lib/reading.mjs';
import { clubLabel, shaftLabel } from '../lib/equipmentDisplay.mjs';
import { nameLookup } from '../lib/nameLookup.mjs';
import { driverGuides, driverSeries } from '../lib/driverGuides.mjs';
import { normalizeSearchText as norm } from '../lib/searchNormalizer';
import { trackEvent } from '../lib/analytics';
import './BagHome.css';

declare const __PUBLIC_PLAYER_NAMES__: string[][];
const lookup=nameLookup(__PUBLIC_PLAYER_NAMES__);
type Choice={title:string; note:string; url:string; kind:string};

export function SearchBox({onClose}:{onClose?:()=>void}){
  const navigate=useNavigate();
  const id=useId();
  const input=useRef<HTMLInputElement>(null);
  const [query,setQuery]=useState('');
  const [open,setOpen]=useState(false);
  const [active,setActive]=useState(-1);
  const [retry,setRetry]=useState(0);
  const [players,setPlayers]=useState<ReturnType<typeof indexPlayer>[]>();
  const [articles,setArticles]=useState<ReturnType<typeof indexArticle>[]>();
  const term=query.trim();
  const visible=open && !!term;
  const [started,setStarted]=useState(false);
  useEffect(()=>{
    if(!started)return;
    let live=true;
    setPlayers(undefined);setArticles(undefined);
    fetchPublishedSettingProfiles().then(data=>data.map(indexPlayer)).catch(()=>[]).then(data=>{if(live)setPlayers(data)});
    fetchPublishedArticles({limit:Infinity}).then(data=>data.map(indexArticle)).catch(()=>[]).then(data=>{if(live)setArticles(data)});
    return ()=>{live=false};
  },[started,retry]);

  const listQuery=new URLSearchParams({search:term}).toString();
  const all=term?'/pros?'+listQuery:'/pros';
  const {direct,matches}=useMemo(()=>lookup(term),[term]);
  const choices=useMemo(()=>{
    if(!term)return [];
    const out:Choice[]=[];
    const q=norm(term);
    const results=players?.flatMap(p=>{
      const result=findPlayer(p,term);
      return result?[{...result,setting:p.setting}]:[];
    }).sort((a,b)=>a.rank-b.rank||(a.setting.kanaName||a.setting.name).localeCompare(b.setting.kanaName||b.setting.name,'ja'));
    const reads=articles?searchArticles(articles,term,'all'):[];
    for(const p of matches.slice(0,4))out.push({title:p.name,note:'選手の番手表・出典',url:'/pros/'+p.slug,kind:'pro_setting_detail'});
    const series=driverSeries.find(g=>q.length>=2 && (norm(g.family).includes(q)||q.startsWith(norm(g.family.split(' ').at(-1)))));
    if(series)out.push({title:series.family+' ドライバー比較｜'+series.rows.length+'人',note:'ロフト・シャフトを照合した選手',url:series.path,kind:'driver_comparison'});
    out.push({title:'選手一覧で「'+term+'」を検索',note:players?.length?'選手・使用ギア '+results?.length+'件｜全番手・シャフト・ボール':'全番手・シャフト・ボール',url:all,kind:'pros'});
    if(series)for(const g of driverGuides.filter(x=>x.family===series.family && x.model)){
      out.push({title:g.model==='Qi4D'?'Qi4D Core':g.model,note:'モデル別比較｜'+g.rows.length+'人',url:g.path,kind:'driver_comparison'});
    }
    for(const a of reads.slice(0,2))out.push({title:a.title,note:'関連記事',url:'/articles/'+a.slug,kind:'article'});
    if(reads.length)out.push({title:'記事一覧で全'+reads.length+'件を見る',note:'記事・コラム',url:'/articles',kind:'articles'});
    const firstPlayer=out.length;
    if(!matches.length)for(const p of results?.slice(0,4)??[]){
      const c=p.match;
      out.push({title:p.setting.name,note:c?[c.specLabel,clubLabel(c).full,shaftLabel(c).model,shaftLabel(c).flex].filter(Boolean).join(' '):p.setting.ball||'番手表',url:'/pros/'+p.setting.slug,kind:'pro_setting_detail'});
    }
    if(!series&&out.length>firstPlayer)out.splice(1,0,...out.splice(firstPlayer));
    return out;
  },[term,matches,players,articles,all]);
  useEffect(()=>{if(active>=0)document.getElementById(id+active)?.scrollIntoView({block:'nearest'})},[active,id]);
  function change(q:string){setQuery(q);setStarted(true);setOpen(true);setActive(-1)}
  function go(choice?:Choice){
    const url=choice?.url??(direct?'/pros/'+direct.slug:all);
    if(term)trackEvent(onClose?'site_search_select':'search_from_home',{destination:choice?.kind??(direct?'pro_setting_detail':'pros'),search_type:matches.length?'player':'equipment_or_article'});
    setOpen(false);onClose?.();
    navigate(url,{state:url==='/articles'?{siteQuery:term}:url.startsWith('/pros/')?{listQuery}:null});
  }
  return <div onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)){setOpen(false);setActive(-1)}}}>
    <div className="finder">
      <form role="search" className="form" onSubmit={e=>{e.preventDefault();go(visible?choices[active]:undefined)}}>
        <Search className="ic" aria-hidden/>
        <input ref={input} role="combobox" type="search" aria-label="選手名・クラブ名・シャフト名" aria-expanded={visible}
          aria-controls={id} aria-autocomplete="list" aria-activedescendant={visible&&active>=0?id+active:undefined}
          autoComplete="off" placeholder="選手名・クラブ名・シャフト名" value={query} onChange={e=>change(e.target.value)}
          onClick={()=>setOpen(true)} onFocus={()=>setOpen(true)} onKeyDown={e=>{
            if(e.nativeEvent.isComposing||e.keyCode===229)return;
            if(e.key==='Escape'&&visible){e.preventDefault();setOpen(false);setActive(-1)}
            if(choices.length&&['ArrowDown','ArrowUp'].includes(e.key)){
              e.preventDefault();setOpen(true);setActive(i=>e.key==='ArrowDown'?(i+1)%choices.length:i<=0?choices.length-1:i-1);
            }
          }}/>
        <button className="action">検索</button>
      </form>
      <div className="pop" hidden={!visible} key={term}>
        <div className="line">検索候補<button aria-label="候補を閉じる" onClick={()=>{setOpen(false);setActive(-1)}}><X size={18}/></button></div>
        {(!players||!articles)?<p role="status" className="p-2 text-sm">読み込み中…</p>:(!players.length||!articles.length)?
          <button className="option" onClick={()=>setRetry(n=>n+1)}>読み込めないデータがあります。再試行</button>:null}
        <div role="listbox" id={id} aria-label="検索候補">
          {choices.map((c,i)=><div key={c.url} id={id+i} role="option" aria-selected={active===i} className="option"
            onMouseDown={e=>e.preventDefault()} onClick={()=>go(c)}>{c.title}<small>{c.note}</small></div>)}
        </div>
      </div>
    </div>
    <div className="sample"><span>検索例</span>{['松山英樹','G440','Project X'].map(q=><button key={q} onClick={()=>{change(q);input.current?.focus()}}>{q}</button>)}</div>
  </div>
}

export function SiteSearch({onClose}:{onClose:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  const {key}=useLocation();
  const initial=useRef(key);
  useEffect(()=>{if(key!==initial.current)onClose()},[key,onClose]);
  useEffect(()=>{
    const modal=dialog.current!;
    modal.showModal();
    modal.querySelector('input')?.focus();
    const overflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return ()=>{document.body.style.overflow=overflow;modal.close()};
  },[]);
  return <dialog ref={dialog} aria-label="サイト内検索" onCancel={onClose} onClick={e=>{if(e.target===dialog.current)onClose()}}
    className="mbp-ux fixed inset-0 mx-auto mb-auto mt-3 max-h-[88dvh] w-[94%] max-w-2xl overflow-y-auto rounded-2xl bg-white p-0 shadow-xl backdrop:bg-emerald-950/40 md:mt-16">
    <div className="dialog-search px-3 pb-3">
      <div className="line"><b>サイト内検索</b><button className="mini" onClick={onClose}>閉じる <X size={18}/></button></div>
      <SearchBox onClose={onClose}/>
    </div>
  </dialog>
}
