import {ShopDisclosure} from './ShopDisclosure';
import {getAffiliateUrl} from '../utils/affiliate';
import { trackEvent, trackShopLink } from '../lib/analytics';

const stores=[['RAKUTEN','楽天市場','bg-red-700'],['AMAZON','Amazon','bg-slate-800'],['YAHOO','Yahoo!ショッピング','bg-orange-700']] as const;

export function TrialShops({brand,model,ball=false,rank=1}:{brand:string;model:string;ball?:boolean;rank?:number}) {
  if(!brand?.trim() || !model?.trim()) return null;
  const category=ball?'ゴルフボール':'ドライバー';
  const term=model.replace(/\s+Driver$/i,'')+' '+category;
  return <details className="mt-3 rounded-xl border border-slate-200 bg-white px-3 text-left text-slate-900"
    onToggle={e=>{if(e.currentTarget.open) trackEvent('open_diagnosis_shops',{diagnosis_category:category,candidate_rank:rank});}}>
    <summary className="min-h-12 cursor-pointer py-3 text-sm font-bold text-emerald-800">販売店で型名を検索</summary>
    <p className="text-sm font-bold">{brand} {term}<ShopDisclosure/></p>
    <p className="my-2 text-xs leading-5 text-slate-600">{ball?'世代・色・個数・新品か中古かを確認してください。':'左右・ロフト・シャフト・硬さを確認してください。ヘッド単体や別世代の製品も含まれます。'}同じ仕様の在庫は未確認です。</p>
    <div className="grid gap-2 pb-3">{stores.map(([id,name,color])=>
      <a key={id} className={'flex min-h-11 items-center justify-center rounded-lg px-2 text-sm font-bold text-white '+color}
        href={getAffiliateUrl(brand,term,id)} target="_blank" rel="sponsored noopener noreferrer"
        onClick={e=>trackShopLink(e.currentTarget,{source_page:'diagnosis_result',shop_id:id,shop_name:name,diagnosis_category:category,brand,model_name:model,destination_type:'shop_search',candidate_rank:rank})}>
        {name}で検索 ↗</a>)}</div>
  </details>;
}
