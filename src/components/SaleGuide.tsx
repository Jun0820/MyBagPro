import {useEffect,useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {campaignUrl} from '../utils/affiliate';
import {membershipNote,saleCalendar} from '../lib/saleCalendar.mjs';
import { trackEvent, trackShopLink } from '../lib/analytics';
import {partnerOffers,type PartnerOffer} from '../lib/partnerOffers.mjs';
import {ShopDisclosure} from './ShopDisclosure';

const makers=[
  {brand:'TaylorMade',label:'テーラーメイド',title:'会員特典',url:'https://www.taylormadegolf.jp/loyalty'},
  {brand:'Callaway',label:'キャロウェイ',title:'クラブのアウトレット',url:'https://www.callawaygolf.jp/outlet/golf/clubs'},
];
const linkStyle='flex min-h-11 items-center justify-between gap-2 font-bold text-emerald-900 hover:underline';
export function SaleGuide({model,kind}:{model?:string;kind?:string}){
  const [params]=useSearchParams();
  const [now,setNow]=useState(Date.now);
  const [open,setOpen]=useState(!model && params.get('offers')==='1');
  useEffect(()=>{
    const refresh=()=>setNow(Date.now());
    const timer=window.setInterval(refresh,15000);
    document.addEventListener('visibilitychange',refresh);
    return ()=>{window.clearInterval(timer);document.removeEventListener('visibilitychange',refresh)};
  },[]);
  const sales=saleCalendar(now);
  const context={source_page:'rankings',placement:model?'model':'overview',model_name:model,club_category:kind};
  const brands=makers.filter(m=>!model || (model.startsWith(m.brand+' ') && !(m.brand==='Callaway' && kind==='Ball')));
  const partners=open?partnerOffers(window.location.hostname):null;
  function partnerLink(item:PartnerOffer){
    return <a href={item.href} className={linkStyle} target="_blank" rel="nofollow sponsored noopener"
      onClick={e=>trackShopLink(e.currentTarget,{...context,shop_id:item.shop,shop_name:item.label,
        destination_type:'campaign',offer_id:item.offer})}>
      <span><img src={item.pixel} width="0" height="1" alt="" className="inline border-0"/>{item.label}｜{item.title}</span>
      <span aria-hidden="true">↗</span>
    </a>;
  }
  function marketLink(shop:'RAKUTEN'|'YAHOO'|'AMAZON',label:string,offer:string,text:string){
    return <a href={campaignUrl(shop)} className={linkStyle} target="_blank" rel="sponsored noopener noreferrer"
      onClick={e=>trackShopLink(e.currentTarget,{...context,shop_id:shop,shop_name:label,destination_type:'campaign',offer_id:offer})}>
      {text}<span aria-hidden="true">↗</span></a>;
  }
  return <details className={model?'mt-2 text-sm':'mb-4 border-y border-emerald-900/20 bg-emerald-50/60 px-3 text-sm'} open={open}
    onToggle={e=>{const next=e.currentTarget.open;setOpen(next);if(next){setNow(Date.now());trackEvent('sale_guide_open',context)}}}>
    <summary className="cursor-pointer py-3 font-bold text-emerald-950">{model?'セール・特典の条件を見る':'セール・メーカー公式特典'}</summary>
    <div className="pb-3 leading-6">
      <p className="text-xs leading-5 text-slate-600">2026年12月16日確認・日本時間。掲載モデルが対象か、購入前に商品ページとカートでご確認ください。</p>
      <h3 className="mt-3 font-bold">販売店のセール・ポイント企画<ShopDisclosure/></h3>
      {sales.map(s=><div key={s.id} className="border-b border-slate-200 py-2">
        <p className="text-xs font-bold text-emerald-800">{s.status}　{s.period}</p>
        {marketLink(s.shop,s.label,s.id,s.label+'｜'+s.title)}
        <p className="text-slate-700">{s.note}</p>
      </div>)}
      {marketLink('AMAZON','Amazon','amazon-deals','Amazon｜タイムセール一覧')}
      {partners && partnerLink(partners.Victoria)}
      {brands.length>0 && <><h3 className="mt-3 border-t border-slate-300 pt-3 font-bold">メーカー公式{partners && brands.some(m=>m.brand==='TaylorMade') && <ShopDisclosure/>}</h3>
        {brands.map(m=><div key={m.brand}>
          {partners && m.brand==='TaylorMade'?partnerLink(partners.TaylorMade):<a href={m.url} target="_blank" rel="noopener noreferrer" className={linkStyle}
            onClick={()=>trackEvent('manufacturer_offer_click',{...context,brand:m.brand})}>{m.label}｜{m.title}<span aria-hidden="true">↗</span></a>}
          <p className="text-slate-700">{m.brand==='TaylorMade'?membershipNote(now):'QUANTUMシリーズなどの在庫を確認。通常モデル、MAX、MAX FASTの違いと左右・番手にご注意ください。'}</p>
        </div>)}</>}
    </div>
  </details>;
}
