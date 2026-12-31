import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigationType } from 'react-router-dom';
import { ArrowRight, ChevronRight, ScanLine } from 'lucide-react';
import { SearchBox } from '../components/SiteSearch';
import { fetchPublishedSettingProfiles, type PublicSettingProfile } from '../lib/contentProfiles';
import { usageRanking } from '../lib/usageRanking.mjs';
import { clubLabel, guideShaft, shaftLabel } from '../lib/equipmentDisplay.mjs';
import { driverSeries } from '../lib/driverGuides.mjs';
import { trackEvent } from '../lib/analytics';
import picks from '../data/homePicks.json';

const slots=['1W','5W','7I','パター'];
const pairs=[
  ['ai-suzuki','viktor-hovland','同じヘッド、同じ9°。','シャフトはRとTX。'],
  ['ryo-hisatsune','keita-nakajima','ロフトも硬さも同じ。','2人が選んだシャフトは？'],
  ['kamiya-sora','yumeno-masada','同じ大会で、同じ10.5°。','2人のフレックスは？']
];
const featured=[1,3,2,0].map(i=>picks.players[i]);
const visits=new Map<string,{slot:number;series:number;y:number}>();

function Heading({title,to,label}:{title:string;to:string;label:string}){
  return <div className="heading"><h2>{title}</h2><Link className="mini" to={to}>{label}<ArrowRight size={16}/></Link></div>
}

export function MyBagProHome(){
  const {key}=useLocation();
  const back=useNavigationType()==='POP'?visits.get(key):undefined;
  const [slot,setSlot]=useState(back?.slot??0);
  const [series,setSeries]=useState(back?.series??0);
  const [profiles,setProfiles]=useState<PublicSettingProfile[]>();
  const [attempt,setAttempt]=useState(0);
  useEffect(()=>{
    let live=true;
    fetchPublishedSettingProfiles().catch(()=>[]).then(data=>{if(live)setProfiles(data)});
    return ()=>{live=false};
  },[attempt]);
  useEffect(()=>{
    if(profiles && back){
      const frame=requestAnimationFrame(()=>window.scrollTo(0,back.y));
      return ()=>cancelAnimationFrame(frame);
    }
  },[profiles,key]);
  const rank=useMemo(()=>usageRanking(profiles??[],'Driver'),[profiles]);
  const guide=driverSeries[series];
  const [a,b,line1,line2]=pairs[series];
  const rows=[a,b].flatMap(slug=>guide.rows.filter(r=>r.slug===slug));
  const status=!profiles?<p className="helper" role="status">番手表を読み込んでいます…</p>:
    !profiles.length?<button className="mini" onClick={()=>{setProfiles(undefined);setAttempt(v=>v+1)}}>データを読み込めませんでした。再試行</button>:null;
  return <div className="mbp-ux mx-auto max-w-6xl" onClickCapture={e=>{
    if((e.target as Element).closest('a')){
      if(visits.size>20)visits.clear();
      visits.set(key,{slot,series,y:window.scrollY});
    }
  }}>
    <section className="hero" id="home-search">
      <p className="kicker">2026年版{rank.total>0?'　掲載プロ'+rank.total+'人':''}</p>
      <h1>プロのクラブを、<br/>番手ごとに見比べる。</h1>
      <SearchBox/>
    </section>
    <div className="panels">
      <section>
        <Heading title="プロのセッティング" label="選手一覧" to="/pros"/>
        <div className="tabs" role="group" aria-label="比べる番手">
          {slots.map((s,i)=>{
            const label=['ドライバー','ウッド','アイアン',''][i];
            return <button key={s} aria-label={(s+' '+label).trim()} aria-pressed={slot===i} onClick={()=>setSlot(i)}>{s}{label&&<em>{label}</em>}</button>
          })}
        </div>
        {status}
        <div aria-live="polite">{featured.map(([slug,name])=>{
          const player=profiles?.find(p=>p.slug===slug);
          const c=player?.clubs.find(c=>slot===0?c.category==='Driver':slot===3?c.category==='Putter':c.specLabel===slots[slot]);
          const shaft=c?shaftLabel(c):null;
          return <Link className="row" key={slug} to={'/pros/'+slug} onClick={()=>trackEvent('home_player_click',{player_slug:slug,club_slot:slots[slot]})}>
            <span className="cell"><img src={'/profile-images/'+slug+'.jpg'} alt=""/><b>{name}</b></span>
            <span className="model"><span className="mobileName">{name}</span>
              {c?[clubLabel(c).full,c.loft].filter(Boolean).join(' '):player?'記録なし':''}
              {shaft?.model&&<small>{[shaft.model,shaft.flex].filter(Boolean).join(' ／ ')}</small>}
            </span><ChevronRight className="ic"/>
          </Link>
        })}</div>
        <p className="helper">選手を選ぶと、番手表と出典を確認できます。</p>
      </section>
      <section>
        <Heading title="ドライバー比較" label="すべて見る" to="/clubs/drivers"/>
        <div className="feature">
          <div className="tabs" role="group" aria-label="比較するシリーズ">
            {driverSeries.map((g,i)=><button key={g.slug} aria-pressed={series===i} onClick={()=>setSeries(i)}>{g.family.split(' ').at(-1)}</button>)}
          </div>
          <div className="fact" aria-live="polite">
            {rows.length===2&&<>
              <p className="hint">{guide.family.split(' ')[0]} {rows[0].model}　{rows[0].loft}°</p>
              <h3>{line1}<br/>{line2}</h3>
              <div className="pair">{rows.map(r=>{
                const [shaft,flex]=guideShaft(r.shaft).split(' ／ ');
                return <div key={r.slug}><b>{r.name}</b><strong>{flex}</strong><span>{shaft}</span></div>
              })}</div>
            </>}
            <Link className="action" to={guide.path} onClick={()=>trackEvent('home_compare_click',{series:guide.slug})}>{guide.family.split(' ').at(-1)} 全{guide.rows.length}人の仕様を見る <ArrowRight size={17}/></Link>
          </div>
          <p className="helper">{guide.method.split('。')[0]}。出典でモデルとロフトを確認した選手が対象です。</p>
        </div>
      </section>
    </div>
    <section className="diagnosis">
      <ScanLine className="ic"/><div><h2>今のドライバー、どこを変える？</h2>
      <p>ミスの傾向から試したい候補を絞れます。シャフトだけの見直しもできます。</p></div>
      <div className="tools max-w-full flex-wrap"><Link className="action" to="/diagnosis/driver" onClick={()=>trackEvent('start_ai_diagnosis',{source_page:'home_compare',destination:'driver'})}>ドライバー診断 <ArrowRight size={16}/></Link>
      <Link to="/ball-diagnosis">ボールも診断</Link>
      <Link to="/articles/club-setting-carry-chart">飛距離表を作る</Link></div>
    </section>
    <div className="lower">
      <section>
        <Heading title="ドライバー使用ランキング" label="全8部門" to="/rankings"/>
        {status}
        {rank.rows.filter(([,group])=>rank.rows.findIndex(([,v])=>v.length===group.length)<3).map(([model,group])=>
          <Link className="rank" key={model} to="/rankings" state={{rankingModel:model}}><b>{rank.rows.findIndex(([,v])=>v.length===group.length)+1}</b>
            <span>{model}</span><span><strong>{group.length}</strong>人</span></Link>)}
        {rank.total>0&&<p className="helper">2026年版の掲載プロ{rank.total}人のうち、ドライバーを特定できた{rank.count}人を集計。ロフトの確認は問いません。</p>}
        <Link className="mini" to="/rankings?offers=1">セール・メーカー特典を見る <ArrowRight size={16}/></Link>
      </section>
      <section>
        <Heading title="クラブ選びのヒント" label="記事一覧" to="/articles"/>
        {picks.stories.map(([slug,title,desc,img])=><Link key={slug} className="story" to={'/articles/'+slug}>
          <img loading="lazy" src={'/article-visuals/'+img+'.jpg'} alt=""/><span>{title}<small>{desc}</small></span>
        </Link>)}
      </section>
    </div>
    <section className="end"><div className="line">
      <div><h2>自分のセッティングも共有したい方へ</h2><p className="helper">Golf IDに使用クラブやスコアをまとめて、ひとつのリンクで紹介できます。</p></div>
      <a className="mini" href="https://golfid.jp/create" onClick={()=>trackEvent('mybagpro_to_golfid_click',{source_page:'home',destination:'https://golfid.jp/create'})}>無料でGolf IDを作る <ArrowRight size={16}/></a>
    </div></section>
  </div>
}
