import {driverProduct} from '../lib/partnerOffers.mjs';
import {trackEvent} from '../lib/analytics';

type Props = {brand:string;model:string;loft:string;context:Record<string,string>};

// Render only inside the existing disclosed shop section.
export function DriverProductLink({brand,model,loft,context}:Props){
  const link=driverProduct(window.location.hostname,brand,model,loft);
  if(!link)return null;
  return <div className="my-3 rounded-lg border border-slate-200 bg-white p-3">
    <p className="mb-1 text-sm leading-6 text-slate-700">
      {context.profile_slug && '選手と同じシャフトとは限りません。'}{link.note}
    </p>
    <a href={link.href} target="_blank" rel="sponsored nofollow noopener"
      className="flex min-h-12 items-center text-sm font-bold text-emerald-900 underline underline-offset-4"
      onClick={()=>trackEvent('click_affiliate_shop',{...context,shop_id:link.shop,shop_name:link.label,
        brand,model_name:model,club_category:'Driver',club_loft:loft,destination_type:'product'})}>
      <img src={link.pixel} width="0" height="1" alt=""/>
      <span>{link.text} ↗</span>
    </a>
  </div>;
}
