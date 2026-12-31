import {SaleGuide} from '../components/SaleGuide';
import {useMemo,useState,useId,useRef,useEffect} from 'react';
import {Link,useLocation,useSearchParams} from 'react-router-dom';
import type {PublicSettingProfile} from '../lib/contentProfiles';
import {officialProduct} from '../lib/partnerOffers.mjs';
import {ShopDisclosure} from './ShopDisclosure';
import {ballListing,getAffiliateUrl,rankedClubListing} from '../utils/affiliate';
import { trackEvent, trackShopLink } from '../lib/analytics';
import {usageRanking,rankingSearch} from '../lib/usageRanking.mjs';

const shops=[
 ['楽天市場','メンズ1W','https://ranking.rakuten.co.jp/daily/201706/'],
 ['楽天市場','レディース1W','https://ranking.rakuten.co.jp/daily/214309/'],
 ['楽天市場','ボール','https://ranking.rakuten.co.jp/daily/204964/'],
 ['Yahoo!ショッピング','ドライバー','https://shopping.yahoo.co.jp/categoryranking/3077/list'],
 ['Yahoo!ショッピング','ボール','https://shopping.yahoo.co.jp/categoryranking/3110/list']
];
const categories=[
  ['Driver','ドライバー'],['Fairway Wood','FW'],['Utility','UT'],['Iron','アイアン'],
  ['Wedge','ウェッジ'],['Putter','パター'],['Shaft','1Wシャフト'],['Ball','ボール']
];
export function EquipmentRankings({profiles}:{profiles:PublicSettingProfile[]}){
  const [params,setParams]=useSearchParams();
  const [kind,title]=categories.find(([id])=>id===params.get('category'))||categories[0];
  const {rows,count,total}=useMemo(()=>usageRanking(profiles,kind),[profiles,kind]);
  return <>
    <div className="grid grid-cols-4 border-y border-slate-300 md:grid-cols-8">
      {categories.map(([id,label])=><button key={id} aria-pressed={kind===id}
        className="min-h-12 px-0.5 text-xs font-bold hover:underline aria-pressed:bg-emerald-900 aria-pressed:text-white min-[380px]:text-sm"
        onClick={()=>setParams({category:id},{preventScrollReset:true})}>{label}</button>)}
    </div>
    <section key={kind} className="py-6">
      <h2 className="text-xl font-black">{title}の使用人数</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">掲載プロ{total}人中{count}人を集計。対象外・未確認{total-count}人。モデル名で使用選手を、価格ボタンで販売店を確認できます。</p>
      {rows.length===0 && <p className="py-4">使用者が2人以上のモデルはありません。</p>}
      {rows.map(([name,list])=><RankRow key={name} name={name} list={list} kind={kind}
        rank={rows.findIndex(([,v])=>v.length===list.length)+1} peak={rows[0][1].length}/> )}
      <p className="mt-4 text-sm leading-6">{kind==='Ball'?'年式と色をまとめ、V1とV1xなどは区別しています。':kind==='Driver'||kind==='Shaft'?'ミニを除く1Wを1本に特定できた記録が対象です。'+(kind==='Shaft'?'フレックスは合算し、モデル番号は記録された場合だけ区別します。':'◆◆◆ Sは別モデルです。'):'同じモデルは何本あっても1人。異なるモデルの併用はそれぞれに数えます。'+(kind==='Wedge'?'番手表でウェッジに分類されたセットのPWも含みます。':kind==='Utility'?'ハイブリッドを含みます。':'')}</p>
      <p className="mt-3 text-xs leading-5 text-slate-600">{new Date().toLocaleDateString('ja-JP',{timeZone:'Asia/Tokyo'})} 閲覧時点。出典付きの2026年版番手表を選手ごとに1件集計。練習日を含み、判別できない記録は除外します。2人以上が使う上位5位までを同順位も含めて表示。ツアー全体の使用率や現在の使用状況とは異なります。</p>
    </section>
    <section className="border-t-2 border-slate-900 py-5">
      <h2 className="text-lg font-black">販売店の人気ランキング</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">各社の公式ランキングが開きます。集計方法は各社で異なり、全国の購入本数順ではありません。</p>
      {shops.map(([name,label,url])=><a className="flex min-h-12 flex-wrap items-center justify-between gap-x-2 border-b text-sm text-emerald-800" href={url} key={url} onClick={()=>trackEvent('ranking_retail_click',{source_page:'rankings',shop_name:name,retail_category:label,club_category:kind})} target="_blank" rel="noopener noreferrer"><span>{name}</span><b>{label} ↗</b></a>)}
    </section>
  </>;
}

const retailers=[['RAKUTEN','楽天市場'],['YAHOO','Yahoo!ショッピング'],['AMAZON','Amazon']] as const;

function RankRow({name,list,kind,rank,peak}:{name:string;list:PublicSettingProfile[];kind:string;rank:number;peak:number}){
  const {state}=useLocation();
  const [panel,setPanel]=useState<'players'|'shops'|undefined>(
    kind==='Driver' && state?.rankingModel===name?'players':undefined
  );
  const [option,setOption]=useState(kind==='Ball'?'1ダース':'');
  const id=useId();
  const row=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(panel)row.current?.scrollIntoView({block:'nearest'});
  },[panel]);
  const search=useMemo(()=>rankingSearch(kind,name,list),[kind,name,list]);
  const official=panel==='shops'?officialProduct(window.location.hostname,kind,name,option):null;
  const listing=panel==='shops' && search
    ? (kind==='Ball'?ballListing(search.term,'ranking'):rankedClubListing(kind,name,option))
    : undefined;
  const query=[search?.term,option].filter(Boolean).join(' ');
  const fields={source_page:'rankings',model_name:name,club_category:kind,model_rank:rank,player_count:list.length};
  function toggle(next:'players'|'shops'){
    if(next===panel){setPanel(undefined);return;}
    setPanel(next);
    trackEvent('ranking_open',{...fields,panel:next});
  }
  return <div ref={row} className="scroll-my-20 border-b border-slate-200">
    <div className="flex items-center gap-2">
      <button className="flex min-h-16 min-w-0 flex-1 items-center gap-2 py-3 text-left md:gap-4"
        aria-label={rank+'位 '+name+' 使用選手 '+list.length+'人'} aria-expanded={panel==='players'} aria-controls={id+'-players'} onClick={()=>toggle('players')}>
        <span className="w-5 shrink-0 text-xl font-black italic text-emerald-800 md:w-7 md:text-2xl">{rank}<span className="sr-only">位</span></span>
        <span className="min-w-0 flex-1 text-sm font-bold [overflow-wrap:anywhere] min-[380px]:text-base">{name}
          <span className="mt-2 block h-1 bg-slate-100"><span className="block h-full bg-emerald-600" style={{width:100*list.length/peak+'%'}}/></span></span>
        <span className="sr-only">使用選手</span>
        <span className="shrink-0 font-black">{list.length}<small>人</small></span>
        <span aria-hidden="true">{panel==='players'?'−':'＋'}</span>
      </button>
      {search && <button className="min-h-11 shrink-0 rounded-lg border border-emerald-800/25 px-2 text-sm font-bold text-emerald-900 aria-expanded:bg-emerald-900 aria-expanded:text-white md:px-4"
        aria-label={name+'の価格を調べる'} aria-controls={id+'-shops'} aria-expanded={panel==='shops'} onClick={()=>toggle('shops')}>価格<span className="hidden md:inline">を調べる</span></button>}
    </div>
    <div hidden={panel!=='players'} id={id+'-players'}>
      {panel==='players' && <div className="flex flex-wrap gap-x-5 pb-2">{list.map(p=><Link className="inline-flex min-h-11 items-center text-sm font-bold text-emerald-800 underline" key={p.slug} to={'/pros/'+p.slug}>{p.name}</Link>)}</div>}
    </div>
    <div hidden={panel!=='shops'} id={id+'-shops'}>
      {panel==='shops' && search && <section className="mb-4 rounded-lg bg-slate-50 p-3 text-sm">
        <h3 className="font-bold">販売店で価格を調べる<ShopDisclosure/></h3>
        <p className="mt-2 leading-6 text-slate-600">選手と同じ仕様の在庫は未確認です。{search.note}</p>
        {kind==='Driver' && search.options.length>0 && <p className="mt-2 font-bold">市販モデルのロフト</p>}
        {kind!=='Ball' && search.options.length>0 && <div role="group" aria-label="検索条件" className="mt-2 flex flex-wrap gap-1">
          {['',...search.options].map(v=><button key={v} aria-pressed={option===v} className="min-h-11 min-w-11 rounded-lg border bg-white px-2 font-bold aria-pressed:bg-emerald-900 aria-pressed:text-white" onClick={()=>setOption(v)}>{v||'指定なし'}</button>)}
        </div>}
        {official && <div className="mt-3 border-b border-slate-200 pb-3">
          <a className="flex min-h-11 items-center justify-center rounded-lg border border-emerald-800 bg-white p-2 text-center font-bold text-emerald-900 hover:underline"
            href={official.href} target="_blank" rel="sponsored nofollow noopener"
            onClick={e=>trackShopLink(e.currentTarget,{...fields,shop_id:official.shop,shop_name:official.label,destination_type:'product',club_spec:option||'unspecified'})}>
            <img src={official.pixel} width="0" height="1" alt=""/>
            <span>テーラーメイド公式で<wbr/>{official.title}の現在の価格を見る ↗</span>
          </a>
          {option && <p className="mt-1 text-xs leading-5 text-slate-600">公式サイトで{option}を選び直してください。</p>}
        </div>}
        {kind==='Wedge' && name==='Cleveland RTZ' &&
          <Link className="mt-2 flex min-h-11 items-center text-emerald-900 underline" to="/articles/rtz-wedge-loft-gaps">52°と54°、どちらを選ぶ？ プロ3人の組み合わせを見る →</Link>}
        <p aria-live="polite" className="my-3 font-bold">{listing ? (kind==='Wedge'?'Cleveland':name)+' '+listing.spec : '検索語　'+query}</p>
        {listing && <p className="mb-3 text-sm leading-6">市販品の一例です。{listing.note}</p>}
        <div className="grid gap-2 md:grid-cols-3">{retailers.map(([shop,label])=>{
          const direct=listing?.[shop];
          return (
          <a key={shop} className="flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-1 text-center font-bold text-emerald-900 hover:underline"
            href={direct||getAffiliateUrl('',query,shop)} target="_blank" rel="sponsored noopener noreferrer"
            onClick={e=>trackShopLink(e.currentTarget,{...fields,shop_id:shop,shop_name:label,destination_type:direct?'product':'shop_search',search_mode:option?'spec':'model',club_spec:direct?listing.spec:option||'unspecified'})}>
            {label}で{direct?(shop==='AMAZON' && listing.amazonUsed?'中古の価格を見る':'現在の価格を見る'):'検索'} ↗</a>);
        })}</div>
      <SaleGuide model={name} kind={kind}/>
      </section>}
    </div>
  </div>;
}
