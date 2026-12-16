import {useMemo} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import type {PublicSettingProfile} from '../lib/contentProfiles';
import {usageRanking} from '../lib/usageRanking.mjs';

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
      <p className="mt-2 text-sm leading-6 text-slate-600">掲載プロ{total}人中{count}人を集計。対象外・未確認{total-count}人。モデル名を押すと選手が分かります。</p>
      {rows.length===0 && <p className="py-4">使用者が2人以上のモデルはありません。</p>}
      {rows.map(([name,list])=><details key={name} className="group border-b border-slate-200">
        <summary className="flex cursor-pointer list-none items-center gap-3 py-4 [&::-webkit-details-marker]:hidden">
          <span className="w-7 shrink-0 text-2xl font-black italic text-emerald-800">{rows.findIndex(([,v])=>v.length===list.length)+1}<span className="sr-only">位</span></span>
          <span className="min-w-0 flex-1 font-bold [overflow-wrap:anywhere]">{name}
            <span className="mt-2 block h-1 bg-slate-100"><span className="block h-full bg-emerald-600" style={{width:100*list.length/rows[0][1].length+'%'}}/></span></span>
          <span className="text-lg font-black">{list.length}<small>人</small></span>
          <span aria-hidden="true" className="group-open:rotate-45">＋</span>
        </summary>
        <div className="flex flex-wrap gap-x-5 pb-2">{list.map(p=><Link className="inline-flex min-h-11 items-center text-sm font-bold text-emerald-800 underline" key={p.slug} to={'/pros/'+p.slug}>{p.name}</Link>)}</div>
      </details>)}
      <p className="mt-4 text-sm leading-6">{kind==='Ball'?'年式と色をまとめ、V1とV1xなどは区別しています。':kind==='Driver'||kind==='Shaft'?'ミニを除く1Wを1本に特定できた記録が対象です。'+(kind==='Shaft'?'フレックスは合算し、モデル番号は記録された場合だけ区別します。':'◆◆◆ Sは別モデルです。'):'同じモデルは何本あっても1人。異なるモデルの併用はそれぞれに数えます。'+(kind==='Wedge'?'番手表でウェッジに分類されたセットのPWも含みます。':kind==='Utility'?'ハイブリッドを含みます。':'')}</p>
      <p className="mt-3 text-xs leading-5 text-slate-600">{new Date().toLocaleDateString('ja-JP',{timeZone:'Asia/Tokyo'})} 閲覧時点。出典付きの2026年版番手表を選手ごとに1件集計。練習日を含み、判別できない記録は除外します。2人以上が使う上位5位までを同順位も含めて表示。ツアー全体の使用率や現在の使用状況とは異なります。</p>
    </section>
    <section className="border-t-2 border-slate-900 py-5">
      <h2 className="text-lg font-black">販売店の人気ランキング</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">各社の公式ランキングが開きます。集計方法は各社で異なり、全国の購入本数順ではありません。</p>
      {shops.map(([name,label,url])=><a className="flex min-h-12 flex-wrap items-center justify-between gap-x-2 border-b text-sm text-emerald-800" href={url} key={url} target="_blank" rel="noopener noreferrer"><span>{name}</span><b>{label} ↗</b></a>)}
    </section>
  </>;
}
