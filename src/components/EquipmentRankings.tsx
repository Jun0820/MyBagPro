import {useMemo,useState} from 'react';
import {Link} from 'react-router-dom';
import type {PublicSettingProfile} from '../lib/contentProfiles';
import {ballLabel,clubLabel} from '../lib/equipmentDisplay.mjs';

const shops=[
 ['楽天市場','メンズ1W','https://ranking.rakuten.co.jp/daily/201706/'],
 ['楽天市場','レディース1W','https://ranking.rakuten.co.jp/daily/214309/'],
 ['楽天市場','ボール','https://ranking.rakuten.co.jp/daily/204964/'],
 ['Yahoo!ショッピング','ドライバー','https://shopping.yahoo.co.jp/categoryranking/3077/list'],
 ['Yahoo!ショッピング','ボール','https://shopping.yahoo.co.jp/categoryranking/3110/list']
];
function usedBy(p:PublicSettingProfile,ball:boolean){
  if(!p.sources.some(s=>s.url) || !p.clubs.length)return '';
  if(ball){
    const name=ballLabel(p.ball).replace(/[（(〈＜]20\d\d[^）)〉＞]*[）)〉＞]| 20\d\d$| イエロー$| コーポレート$/g,'').trim();
    if(!name || /^(-|—|未|確認|Ball$|Prototype$)/i.test(name))return '';
    const brand=/^Pro V1/.test(name)?'Titleist':/^Z-STAR/.test(name)?'SRIXON':/^TP5/.test(name)?'TaylorMade':/^TOUR B/.test(name)?'Bridgestone':/^(CHROME|クロム)/.test(name)?'Callaway':'';
    return brand?brand+' '+name:'';
  }
  const drivers=p.clubs.filter(c=>c.category==='Driver' && !/mini|ミニ|未確認|相違/i.test(c.model+' '+(c.specLabel||'')) && !/^R7 Quad$/i.test(c.model));
  return drivers.length===1 && clubLabel(drivers[0]).brand?clubLabel(drivers[0]).full:'';
}
export function EquipmentRankings({profiles}:{profiles:PublicSettingProfile[]}){
  const [ball,setBall]=useState(false);
  const {rows,count,total}=useMemo(()=>{
    const players=new Map(profiles.filter(p=>p.seasonYear===2026 && p.type==='Tour Pro' && !['influencer','lesson_pro'].includes(p.category)).map(p=>[p.slug,p]));
    const groups=new Map<string,PublicSettingProfile[]>();
    let count=0;
    for(const p of players.values()){
      const name=usedBy(p,ball);
      if(!name)continue;
      count++;
      const group=groups.get(name)||[];
      group.push(p);groups.set(name,group);
    }
    const sorted=[...groups.entries()].sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0],'ja'));
    const rows=sorted.filter(([,list])=>list.length>=(sorted[4]?.[1].length??1));
    return {rows,count,total:players.size};
  },[profiles,ball]);
  return <details className="rounded-xl border border-emerald-100 bg-white px-4">
    <summary className="cursor-pointer py-3 text-sm font-bold text-emerald-900">使用人数ランキング・販売店の売れ筋</summary>
    <div className="mx-auto max-w-2xl pb-5 text-sm">
      <h2 className="mt-2 font-bold">2026年版の番手表に多いモデル</h2>
      <div className="my-3 grid grid-cols-2 rounded-xl bg-slate-100 p-1">{['ドライバー','ボール'].map((name,i)=>
        <button key={name} aria-pressed={ball===Boolean(i)} className="min-h-11 rounded-lg font-bold aria-pressed:bg-emerald-800 aria-pressed:text-white" onClick={()=>setBall(Boolean(i))}>{name}</button>)}</div>
      <p className="leading-6">掲載プロ{total}人中{count}人を集計。対象外・未確認{total-count}人。モデル名を開くと選手を確認できます。</p>
      {rows.map(([name,list])=><details key={name} className="border-b border-slate-100">
        <summary className="cursor-pointer py-3 font-bold"><span className="mr-2 text-emerald-800">{rows.findIndex(([,v])=>v.length===list.length)+1}位</span>{name}　{list.length}人</summary>
        <div className="flex flex-wrap gap-x-4">{list.map(p=><Link className="inline-flex min-h-11 items-center text-emerald-800 underline" key={p.slug} to={'/pros/'+p.slug}>{p.name}</Link>)}</div>
      </details>)}
      <p className="my-3 text-xs leading-5 text-slate-600">{new Date().toLocaleDateString('ja-JP',{timeZone:'Asia/Tokyo'})} 閲覧時の全掲載データから上位5位までを同順位も含めて表示。検索条件は反映しません。出典付きの2026年版番手表を選手ごとに1件集計し、練習日も含めます。{ball?'モデル名を確認できた記録が対象。年式と色をまとめ、V1とV1xなどの種類は区別します。':'ミニを除き、通常の1Wを1本に特定できる選手が対象。◆◆◆ Sは別集計です。'}ツアー全体の使用率や現在の使用状況とは異なります。</p>
      <h2 className="mt-5 font-bold">販売店の人気ランキング</h2>
      <p className="mt-1 text-xs leading-5 text-slate-600">各社の公式ランキングが開きます。順位は各社の集計基準によるもので、全国の購入本数順とは異なります。</p>
      {shops.map(([name,kind,url])=><a className="flex min-h-12 flex-wrap items-center justify-between gap-x-2 border-b text-emerald-800" href={url} key={url} target="_blank" rel="noopener noreferrer"><span>{name}</span><b>{kind} ↗</b></a>)}
    </div>
  </details>;
}
