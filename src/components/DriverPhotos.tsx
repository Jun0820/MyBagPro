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
  if(!profile && visible.length!==2) return null;
  return <section className="my-4 bg-white" aria-label="PING ドライバーのソール写真">
    {!profile && <p className="text-right text-xs text-slate-600">写真　ヴィクトリアゴルフ 楽天市場店<ShopDisclosure/></p>}
    <div className={profile?'mx-auto max-w-[212px]':'mx-auto grid max-w-[608px] grid-cols-2'}>
      {visible.map(name=><figure key={name} className="min-w-0 text-center">
        <div className="aspect-square p-0.5 [&_a]:block [&_img]:mx-auto [&_img]:h-auto [&_img]:max-w-full" role="group" aria-label={name+'のソール写真。楽天市場の商品ページを開く'}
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
        <figcaption className="pb-2 text-sm font-bold tracking-wide text-slate-900 md:text-base">{name}</figcaption>
      </figure>)}
    </div>
    {profile && <p className="pb-2 text-center text-xs leading-5 text-slate-600">市販モデルの写真。選手の使用仕様とは異なる場合があります。</p>}
  </section>;
}
