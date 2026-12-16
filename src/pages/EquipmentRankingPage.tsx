import {SaleGuide} from '../components/SaleGuide';
import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {EquipmentRankings} from '../components/EquipmentRankings';
import {fetchPublishedSettingProfiles,type PublicSettingProfile} from '../lib/contentProfiles';

export default function EquipmentRankingPage(){
  const [profiles,setProfiles]=useState<PublicSettingProfile[]>();
  useEffect(()=>{
    let active=true;
    fetchPublishedSettingProfiles().catch(()=>[]).then(data=>{if(active)setProfiles(data)});
    return ()=>{active=false};
  },[]);
  return <article className="mx-auto max-w-3xl bg-white px-3 pb-12 text-slate-950 md:px-8">
    <Link className="inline-flex min-h-12 items-center text-sm font-bold text-emerald-800" to="/pros">← 選手一覧へ</Link>
    <header className="border-t-4 border-slate-950 py-5">
      <p className="text-xs font-black tracking-widest text-emerald-800">GEAR DATA　/　2026</p>
      <h1 className="my-3 text-2xl font-black leading-snug md:text-4xl">プロの使用ギアランキング</h1>
      <p className="text-sm leading-6">MyBagPro掲載プロの番手表から、8部門で使用人数を比べました。</p>
    </header>
    <SaleGuide/>
    {!profiles?<p role="status">番手表を集計しています…</p>:profiles.length?<EquipmentRankings profiles={profiles}/>:<p role="alert">番手表を読み込めませんでした。<a className="underline" href="/rankings">再読み込み</a></p>}
  </article>;
}
