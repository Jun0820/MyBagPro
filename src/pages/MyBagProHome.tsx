import { clubLabel } from '../lib/equipmentDisplay.mjs';
import { ArrowRight, ChevronRight, Search, ChartNoAxesColumn, UsersRound } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import picks from '../data/homePicks.json';
import { trackEvent } from '../lib/analytics';
import { driverSeries } from '../lib/driverGuides.mjs';
import { instagramProfileImages } from '../lib/instagramProfileImages';
import { useDiagnosis } from '../context/DiagnosisContext';

import { nameLookup } from '../lib/nameLookup.mjs';

declare const __PUBLIC_PLAYER_NAMES__: string[][];
const lookup=nameLookup(__PUBLIC_PLAYER_NAMES__);
const smallLink = 'inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-bold text-emerald-800 hover:underline';

export function MyBagProHome() {
  const [query,setQuery] = useState('');
  const navigate=useNavigate();
  const {user}=useDiagnosis();
  const [open,setOpen] = useState(false);
  const [active,setActive] = useState(-1);
  const {direct,matches}=lookup(query);
  const choices=matches.slice(0,5);
  const visible=open && choices.length>0;
  function search(slug?:string) {
    const q=query.trim();
    if (q) trackEvent('search_from_home',{destination:slug?'pro_setting_detail':'pros'});
    navigate(slug?'/pros/'+slug:q?'/pros?search='+encodeURIComponent(q):'/pros');
  }
  function diagnosis() {
    trackEvent('start_ai_diagnosis',{source_page:'home_hero',destination:user.isLoggedIn?'diagnosis':'diagnosis_intro'});
    navigate('/diagnosis');
  }
  return <div className="mx-auto max-w-6xl text-[#112e23]">
    <section className="relative isolate overflow-hidden rounded-2xl bg-[#103728] px-4 py-5 text-white md:rounded-3xl md:p-10">
      <img src="/article-visuals/golf-bag-course.jpg" alt="" className="absolute inset-y-0 right-0 -z-20 h-full w-full object-cover object-center md:w-2/3"/>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(95deg,rgba(7,40,27,.98),rgba(8,40,28,.77)_48%,rgba(7,40,27,.14))] md:bg-[linear-gradient(90deg,#0c3326_34%,transparent_92%)]"/>
      <h1 className="text-[clamp(1.4rem,6.5vw,2rem)] font-black leading-[1.35] tracking-tight md:text-[2.6rem]">プロのクラブから、<br/>自分の一本を探す。</h1>
      <form role="search" className="mt-4 max-w-lg rounded-xl bg-white text-slate-900 shadow-sm md:mt-6"
        onBlur={e=>{if (!e.currentTarget.contains(e.relatedTarget)) {setOpen(false);setActive(-1);}}}
        onSubmit={e=>{e.preventDefault();search(visible && active>=0?choices[active]?.slug:direct?.slug);}}>
        <div className="flex items-center gap-2 p-1.5 pl-3">
        <Search size={18} className="shrink-0 text-slate-500"/>
        <input type="search" aria-label="選手名・メーカー・番手で検索" placeholder="選手名・クラブ名" value={query}
          role="combobox" aria-autocomplete="list" aria-controls="player-choices" aria-expanded={visible}
          aria-activedescendant={visible && active>=0?'home-player-'+active:undefined}
          autoComplete="off" onFocus={()=>setOpen(true)} onClick={()=>setOpen(true)}
          onChange={e=>{setQuery(e.target.value);setOpen(true);setActive(-1);}}
          onKeyDown={e=>{
            if (e.nativeEvent.isComposing || e.keyCode===229) return;
            if (e.key==='Escape' && visible) {e.preventDefault();setOpen(false);setActive(-1);}
            if (choices.length && (e.key==='ArrowDown' || e.key==='ArrowUp')) {
              e.preventDefault();setOpen(true);
              setActive(i=>e.key==='ArrowDown'?(i+1)%choices.length:i<=0?choices.length-1:i-1);
            }
          }}
          className="h-11 min-w-0 flex-1 text-base placeholder:text-sm placeholder:text-slate-500 focus:outline-emerald-700"/>
        <button className="h-11 shrink-0 rounded-lg bg-[#166342] px-4 text-sm font-bold text-white hover:bg-emerald-900">検索</button>
        </div>
        <ul id="player-choices" role="listbox" aria-label="選手候補" hidden={!visible} className="border-t border-slate-200">
          {choices.map((player,i)=><li role="option" key={player.slug} id={'home-player-'+i} aria-selected={active===i}
            onMouseDown={e=>e.preventDefault()} onClick={()=>search(player.slug)}
            className="flex min-h-12 cursor-pointer items-center justify-between gap-2 px-4 py-2 text-sm hover:bg-emerald-50 aria-selected:bg-emerald-100">
            <span><b>{player.name}</b>{player.kana && player.kana!==player.name && <span className="ml-2 inline-block text-xs text-slate-600">{player.kana}</span>}</span>
            <ChevronRight size={16} className="shrink-0 text-emerald-800"/>
          </li>)}
        </ul>
        {visible && <button type="button" className="min-h-11 w-full rounded-b-xl border-t px-4 text-left text-sm font-bold text-emerald-800"
          onMouseDown={e=>e.preventDefault()} onClick={()=>search()}>クラブ・資料も含めて一覧で探す →</button>}
      </form>
    </section>
    <nav aria-label="目的から探す" className="mt-3 grid grid-cols-2 gap-2 md:gap-4">
      <Link to="/clubs/drivers" className="flex min-h-14 items-center justify-center gap-1.5 rounded-xl border border-emerald-900/15 bg-white px-1 text-sm font-bold hover:bg-emerald-50 md:text-base">
        <UsersRound size={18} className="hidden min-[370px]:block"/>ドライバー比較<ChevronRight size={16}/></Link>
      <button onClick={diagnosis} className="flex min-h-14 items-center justify-center gap-1.5 rounded-xl bg-[#166342] px-1 text-sm font-bold text-white hover:bg-emerald-900 md:text-base">
        <ChartNoAxesColumn size={18} className="hidden min-[370px]:block"/>クラブ診断<ChevronRight size={16}/></button>
      <Link to="/rankings" className="flex min-h-12 items-center justify-center gap-1 border-y border-slate-200 text-sm font-bold text-emerald-900">使用ランキング<ArrowRight size={14}/></Link>
      <Link to="/rankings?offers=1" className="flex min-h-12 items-center justify-center gap-1 border-y border-slate-200 text-sm font-bold text-emerald-900">セール・特典<ArrowRight size={14}/></Link>
    </nav>
    <section className="mt-5 md:mt-8">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-base font-black min-[370px]:text-lg md:text-2xl">選手のクラブセッティング</h2>
        <Link to="/pros" className={smallLink}>一覧へ<ArrowRight size={15}/></Link>
      </div>
      <div className="grid divide-y rounded-2xl border border-slate-200 bg-white md:grid-cols-2 md:divide-y-0">
        {picks.players.map(([slug,name,year,model,loft])=>{
          const image=instagramProfileImages[slug];
          return <Link key={slug} to={'/pros/'+slug} className="flex min-w-0 items-center gap-3 px-3 py-3 hover:bg-emerald-50 md:gap-4 md:rounded-xl md:p-5">
            {image && <img src={typeof image==='string'?image:image.src} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover md:h-16 md:w-16" onError={e=>{e.currentTarget.hidden=true;}}/>}
            <span className="min-w-0 flex-1"><span className="font-bold md:text-lg">{name}</span>
              <span className="ml-2 inline-block text-xs text-slate-500">{year}年</span>
              <span className="mt-1 block text-[13px] leading-5 text-slate-600 md:text-sm"><b className="mr-2 text-emerald-800">1W</b>{clubLabel({category:'Driver',model}).full}　{loft}</span>
            </span>
            <ChevronRight size={16} className="shrink-0 text-slate-500"/>
          </Link>;
        })}
      </div>
    </section>
    <section className="mt-7 md:mt-10">
      <h2 className="mb-3 text-lg font-black md:text-2xl">シリーズ別に使用プロを比較</h2>
      <div className="grid gap-3 md:grid-cols-3">{driverSeries.map(g=><Link key={g.path} to={g.path} className="flex items-center justify-between gap-2 rounded-xl bg-[#e4eee6] p-4 hover:bg-emerald-100">
        <span><span className="font-black">{g.family}</span><span className="mt-1 block text-sm text-slate-700">{g.rows.length}人のロフト・シャフト</span></span><ArrowRight size={18}/>
      </Link>)}</div>
    </section>
    <section className="mt-6 md:mt-10">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-lg font-black md:text-2xl">クラブ選びのヒント</h2>
        <Link to="/articles" className={smallLink}>記事一覧<ArrowRight size={15}/></Link>
      </div>
      <div className="grid gap-4 md:grid-cols-3">{picks.stories.map(([slug,title,text,image])=>
        <Link to={'/articles/'+slug} key={slug} className="flex items-center gap-3 hover:underline md:block">
          <img src={'/article-visuals/'+image+'.jpg'} alt="" className="h-20 w-24 shrink-0 rounded-xl object-cover md:mb-3 md:aspect-[2/1] md:h-auto md:w-full" loading="lazy"/>
          <div><h3 className="font-bold leading-snug">{title}</h3><p className="mt-1 text-sm text-slate-600">{text}</p></div>
        </Link>)}</div>
    </section>
    <a href="https://golfid.jp/create" onClick={()=>trackEvent('mybagpro_to_golfid_click',{source_page:'home',destination:'https://golfid.jp/create'})}
      className="mt-9 flex items-center justify-between gap-2 border-t py-5 text-sm font-bold text-emerald-800">自分のクラブ構成をGolf IDで共有する<ArrowRight size={18}/></a>
  </div>;
}
