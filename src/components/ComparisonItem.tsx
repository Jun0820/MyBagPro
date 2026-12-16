import {comparisonItem} from '../lib/partnerOffers.mjs';
import {getRakutenAffiliateUrl} from '../utils/affiliate';
import {trackEvent} from '../lib/analytics';

type Props = {term:string} & ({article:string;profile?:never}|{profile:string;article?:never});
export function ComparisonItem({term,article,profile}:Props){
  const item=comparisonItem(window.location.hostname,term);
  if(!item || (profile && item.kind!=='golf_ball'))return null;
  return <div className="my-3 border-y border-slate-200 py-2">
    <p className="text-sm leading-6 text-slate-700">{item.note}</p>
    <a href={getRakutenAffiliateUrl(item.url)} target="_blank" rel="sponsored nofollow noopener noreferrer"
      className="flex min-h-12 items-center py-2 text-sm font-bold text-emerald-900 underline underline-offset-4"
      onClick={()=>trackEvent('click_affiliate_shop',{
        ...(profile ? {source_page:'pro_setting_detail_ball_fact',profile_slug:profile}
          : {source_page:'article_product_comparison',article_slug:article}),
        shop_id:'RAKUTEN',shop_name:'楽天市場',destination_type:'product',product_name:term,
        product_type:item.kind,club_spec:item.spec,model_name:term
      })}>{item.label} ↗</a>
  </div>;
}
