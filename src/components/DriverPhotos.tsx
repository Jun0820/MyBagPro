import {useState} from 'react';
import max from '../data/rakuten/g440-max.html?raw';
import k from '../data/rakuten/g440-k.html?raw';
import {trackEvent} from '../lib/analytics';
import {ShopDisclosure} from './ShopDisclosure';

// Static, reviewed Rakuten image-only snippets. Never pass profile or API HTML here.
const photos = {'G440 MAX':max.trim(), 'G440 K':k.trim()} as const;
type Model = keyof typeof photos;
const models: Model[] = ['G440 MAX','G440 K'];

export function DriverPhotos({profile,model}:{profile?:string;model?:string}) {
  const [failed,setFailed]=useState<Model[]>([]);
  const visible=models.filter(m=>(!profile || model===m) && !failed.includes(m));
  if(!visible.length) return null;
  return <section className="mt-3 text-center" aria-label="楽天市場の市販ドライバー">
    {!profile && <h3 className="mb-2 text-base font-bold text-trust-navy">ソールの形を見比べる<ShopDisclosure/></h3>}
    <p className="text-sm leading-6 text-slate-600">市販のALTA J CB BLUE装着例{profile?'。選手の使用仕様とは異なる場合があります。':''}</p>
    <div className="mt-2 flex flex-wrap justify-center gap-2 sm:gap-8">
      {visible.map(name=><figure key={name} className="w-[132px]">
        <figcaption className="font-bold text-slate-900">{name}</figcaption>
        <div className="mt-1 flex h-[132px] justify-center bg-white" role="group" aria-label={name+'の楽天市場商品ページ'}
          onErrorCapture={()=>setFailed(prev=>[...prev,name])}
          onClick={e=>{
            if(!(e.target instanceof Element && e.target.closest('a'))) return;
            trackEvent('click_affiliate_shop',{
              shop_id:'RAKUTEN',shop_name:'楽天市場',destination_type:'product_image',
              brand:'PING',model_name:name,club_category:'Driver',
              ...(profile?{source_page:'pro_driver_photo',profile_slug:profile}:
                {source_page:'article_driver_photo',article_slug:'g440-max-vs-k-driver'}),
            });
          }}
          dangerouslySetInnerHTML={{__html:photos[name]}} />
      </figure>)}
    </div>
    <p className="mt-2 text-sm leading-6 text-slate-600">写真から楽天市場の商品ページへ</p>
  </section>;
}
