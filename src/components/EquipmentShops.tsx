import {ComparisonItem} from './ComparisonItem';
import {ShopDisclosure} from './ShopDisclosure';
import {useState} from 'react';
import { trackEvent, trackShopLink } from '../lib/analytics';
import {getAffiliateUrl} from '../utils/affiliate';
import {ballSearch,wedgeSearch} from '../lib/equipmentSearch.mjs';
import type {PublicBagClub} from '../lib/contentProfiles';

const shops=[
  ['RAKUTEN','楽天市場','bg-red-700'],
  ['AMAZON','Amazon','bg-slate-800'],
  ['YAHOO','Yahoo!ショッピング','bg-orange-700'],
] as const;

export function EquipmentShops({slug,name,ball,club}:{slug:string;name:string;ball?:string;club?:PublicBagClub}) {
  const search=club?wedgeSearch(club):ballSearch(ball||'');
  const [specific,setSpecific]=useState(Boolean(club));
  if (!search.term) return <p className="py-3 text-sm leading-6 text-slate-600">{search.note}</p>;
  const spec=specific && search.option;
  const query=spec?search.term+' '+spec:search.term;
  const fields={
    profile_slug:slug,profile_name:name,model_name:club?.model||ball,
    product_type:club?'wedge':'golf_ball',destination_type:'shop_search',
    search_mode:spec?(club?'spec':'dozen'):'model',
    ...(club?{brand:club.brand||'',club_category:club.category,club_loft:club.loft||'unknown',club_spec:club.specLabel||'unknown'}:{}),
  };
  return <section className="mt-3 rounded-xl border border-slate-200 bg-white p-3 text-left">
    <h3 className="text-sm font-bold text-slate-900">{club?'ウェッジ':'ボール'}の購入前に</h3>
    <p className="mt-1 text-sm leading-6 text-slate-600">{search.note} 同じ仕様の在庫は未確認です。</p>
    {search.option && <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1" role="group" aria-label="検索条件">
      {[false,true].map(choice=><button key={String(choice)} type="button" aria-pressed={specific===choice}
        className="min-h-11 rounded-lg px-1 text-sm font-bold text-slate-700 aria-pressed:bg-emerald-800 aria-pressed:text-white"
        onClick={()=>{
          if(choice===specific)return;
          setSpecific(choice);
          trackEvent('change_club_search',{...fields,next_search_mode:choice?(club?'spec':'dozen'):'model'});
        }}>{choice?search.option+'で探す':club?'ロフト指定なし':'個数指定なし'}</button>)}
    </div>}
    <p className="mt-3 text-xs text-slate-600">販売店の検索語<ShopDisclosure/></p>
    <p aria-live="polite" className="my-1 break-words text-sm font-bold text-slate-900">{query}</p>
    {!club && spec && <ComparisonItem term={search.term} profile={slug}/>}
    <div className="mt-3 grid gap-2 md:grid-cols-3">{shops.map(([id,label,color])=>
      <a key={id} href={getAffiliateUrl('',query,id)} target="_blank" rel="sponsored noopener noreferrer"
        onClick={e=>trackShopLink(e.currentTarget,{...fields,shop_id:id,shop_name:label,
          source_page:club?(window.matchMedia('(min-width:768px)').matches?'pro_setting_detail_club_table':'pro_setting_detail_club_card'):'pro_setting_detail_ball_fact'})}
        className={'inline-flex min-h-11 items-center justify-center rounded-lg px-2 py-2 text-sm font-bold text-white '+color}>
        {label}で検索 ↗</a>)}</div>
  </section>;
}
