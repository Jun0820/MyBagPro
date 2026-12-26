import {useState} from 'react';
import zxi from '../data/rakuten/zxi.html?raw';
import ls from '../data/rakuten/zxi-ls.html?raw';
import v1 from '../data/rakuten/pro-v1.html?raw';
import v1x from '../data/rakuten/pro-v1x.html?raw';
import star from '../data/rakuten/z-star.html?raw';
import xv from '../data/rakuten/z-star-xv.html?raw';
import diamond from '../data/rakuten/z-star-diamond.html?raw';
import max from '../data/rakuten/g440-max.html?raw';
import k from '../data/rakuten/g440-k.html?raw';
import {trackEvent} from '../lib/analytics';
import {ShopDisclosure} from './ShopDisclosure';

// Static, reviewed Rakuten image-only snippets. Never pass profile or API HTML here.
type PhotoGroup = {brand:string; category:'Driver'|'Ball'; photos:Record<string,string>};
const groups = new Map<string,PhotoGroup>([
  ['g440-k-9-loft-adjustment',{brand:'PING',category:'Driver',photos:{'G440 K':k}}],
  ['g440-max-105-shaft-length',{brand:'PING',category:'Driver',photos:{'G440 MAX':max}}],
  ['zxi-ls-9-vs-10-5-pros',{brand:'SRIXON',category:'Driver',photos:{'ZXi LS':ls}}],
  ['g440-max-vs-k-driver',{brand:'PING',category:'Driver',photos:{'G440 MAX':max,'G440 K':k}}],
  ['srixon-zxi-vs-ls-driver-2024',{brand:'SRIXON',category:'Driver',photos:{ZXi:zxi,'ZXi LS':ls}}],
  ['pro-v1-v1x-2025-ball-comparison',{brand:'Titleist',category:'Ball',photos:{'Pro V1':v1,'Pro V1x':v1x}}],
  ['srixon-z-star-xv-diamond-2025',{brand:'SRIXON',category:'Ball',photos:{'Z-STAR':star,'Z-STAR XV':xv,'Z-STAR ◆':diamond}}],
]);

type Props = {article:string;profile?:never;model?:never} | {article?:never;profile:string;model:string};
export function ProductPhotos({article,profile,model}:Props) {
  const [failed,setFailed]=useState(false);
  const group=groups.get(article??'g440-max-vs-k-driver');
  if(!group || failed)return null;
  const {brand,category,photos}=group;
  const ball=category==='Ball';
  const visible=Object.keys(photos).filter(name=>!profile || model===name);
  if(!visible.length)return null;
  const shop=ball?'ヒマラヤ楽天市場店':'ヴィクトリアゴルフ 楽天市場店';
  return <section className="my-4 bg-white" aria-label={brand+(ball?' ボールの側面写真':' ドライバーのソール写真')}>
    {!profile && <p className="text-right text-xs text-slate-600">写真　{shop}<ShopDisclosure/></p>}
    {article==='srixon-zxi-vs-ls-driver-2024' && <p className="text-xs leading-5 text-slate-600">写真はヘッド形状の比較用です。リンク先のZXi LSは確認時に9°のみ選択できました。10.5°は記事下の販売店検索をご利用ください。</p>}
    {article==='g440-max-105-shaft-length' && <p className="text-center text-xs leading-5 text-slate-600">市販ヘッドの写真です。リンク先でロフトとシャフトを確認してください。</p>}
    {article==='zxi-ls-9-vs-10-5-pros' && <p className="text-center text-xs leading-5 text-slate-600">市販モデルのソール写真。ロフト別の検索は記事下にあります。</p>}
    <div className={profile || visible.length===1?'mx-auto max-w-[212px]':visible.length===3?'mx-auto grid grid-cols-3':'mx-auto grid max-w-[608px] grid-cols-2'}>
      {visible.map(name=><figure key={name} className="relative min-w-0 text-center">
        <div className="aspect-square p-0.5 [&_a]:block [&_a]:after:absolute [&_a]:after:inset-0 [&_a]:after:z-10 [&_a]:after:content-[''] [&_a]:focus-visible:after:ring-2 [&_img]:mx-auto [&_img]:h-auto [&_img]:max-w-full" role="group" aria-label={name+'の製品写真。楽天市場で現在の価格を見る'}
          onErrorCapture={()=>setFailed(true)}
          onClick={e=>{
            if(!(e.target instanceof Element && e.target.closest('a'))) return;
            trackEvent('click_affiliate_shop',{
              shop_id:'RAKUTEN',shop_name:'楽天市場',destination_type:'product_image',
              brand,model_name:name,club_category:category,
              ...(profile?{source_page:'pro_driver_photo',profile_slug:profile}:
                {source_page:ball?'article_ball_photo':'article_driver_photo',article_slug:article}),
            });
          }}
          dangerouslySetInnerHTML={{__html:photos[name].trim()}} />
        <figcaption className="pb-2 text-xs font-bold text-slate-900 min-[380px]:text-sm md:text-base">{name}
          <span className="block py-1 text-xs leading-5 text-emerald-900 underline underline-offset-4">現在の価格を見る</span>
        </figcaption>
      </figure>)}
    </div>
    {profile && <p className="pb-2 text-center text-xs leading-5 text-slate-600">市販モデルの写真。選手の使用仕様とは異なる場合があります。</p>}
  </section>;
}
