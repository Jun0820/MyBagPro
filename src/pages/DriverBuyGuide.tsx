import {DriverProductLink} from '../components/DriverProductLink';
import {ShopDisclosure} from '../components/ShopDisclosure';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import guide from '../data/qi4d-buy.json';
import { trackEvent } from '../lib/analytics';
import { getAffiliateUrl } from '../utils/affiliate';

const shops = [['RAKUTEN','楽天市場'],['YAHOO','Yahoo!ショッピング'],['AMAZON','Amazon']];
const yen = (amount:number) => amount.toLocaleString('ja-JP')+'円';
const labels = ['商品代','送料','部品・交換工賃など'];
const blank = () => guide.examples.map(()=>labels.map(()=>''));
const parse = (value:string) => {
  const text = value.normalize('NFKC').trim();
  return /^(?:\d{1,8}|\d{1,2},\d{3},\d{3}|\d{1,3},\d{3})$/.test(text)
    ? Number(text.replaceAll(',','')) : NaN;
};

export function DriverBuyGuide() {
  const [inputs,setInputs] = useState(blank);
  const [choice,setChoice] = useState(0);
  const totals = inputs.map(row=>row.reduce((sum,value,i)=>sum+(i && !value.trim()?0:parse(value)),0));
  const diff = totals[0]-totals[1];
  const condition = choice ? 'used' : 'new';
  const term = 'Qi4D ドライバー 9度 右 '+guide.examples[choice].name;
  return <article className="mx-auto max-w-3xl pb-20 text-slate-900">
    <Link className="inline-block py-4 font-bold underline" to="/clubs/drivers/qi4d">← Qi4Dの使用選手と仕様</Link>
    <header className="rounded-3xl bg-slate-900 p-5 text-white sm:p-8">
      <p className="text-sm font-bold text-emerald-200">購入ガイド　／　テーラーメイド</p>
      <h1 className="my-3 text-2xl font-black sm:text-3xl">{guide.title}</h1>
      <p className="leading-7">{guide.description}</p>
    </header>
    <h2 className="mb-3 mt-7 text-xl font-bold">右用・標準モデルの掲載例</h2>
    <div className="grid gap-3 sm:grid-cols-2">
      {guide.examples.map(e=><div key={e.name} className="rounded-2xl border bg-white p-4">
        <strong className="text-emerald-800">{e.name}</strong>
        <p className="my-1 font-bold">{e.shaft}</p><p>{e.spec}</p>
        <a className="inline-block pt-3 text-sm underline" href={e.url} target="_blank" rel="noopener noreferrer">GDOで{e.name}例の仕様を確認 ↗</a>
      </div>)}
    </div>
    <p className="mt-2 text-xs leading-5 text-slate-600">{guide.source}</p>
    {guide.notes.map(note=><p key={note} className="mt-4 leading-7">{note}</p>)}
    <section className="my-7 rounded-2xl bg-emerald-50 p-3 sm:p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">総額を計算する</h2>
        <button className="min-h-12 px-2 text-sm underline" onClick={()=>setInputs(blank())}>入力を消す</button>
      </div>
      <p className="mb-4 text-sm">税込金額を円単位で入力。送料と工賃などの空欄は0円で計算します。入力額は保存・送信しません。</p>
      <div className="grid grid-cols-2 gap-3">
        {guide.examples.map((e,i)=><fieldset key={e.name} className="min-w-0">
          <legend className="font-bold text-emerald-900">{e.name}</legend>
          {labels.map((label,j)=>{
            const value = inputs[i][j];
            const invalid = !!value.trim() && !Number.isFinite(parse(value));
            return <label key={label} className="mt-3 block text-sm">{label}
              <input aria-label={e.name+'の'+label} inputMode="numeric" autoComplete="off"
                className="mt-1 block min-h-12 w-full rounded-lg border border-slate-300 p-2 text-right text-base"
                aria-invalid={invalid} value={value} placeholder={j?'0':'必須'}
                onChange={ev=>setInputs(inputs.map((row,a)=>a===i?row.map((v,b)=>b===j?ev.target.value:v):row))}/>
              {invalid && <span className="text-red-800">8桁以内の整数を入力</span>}
            </label>;
          })}
          <p className="my-3 break-words font-bold">計 {Number.isFinite(totals[i])?yen(totals[i]):'—'}</p>
        </fieldset>)}
      </div>
      <p role="status" className="rounded-xl bg-emerald-900 p-4 text-center font-bold text-white">
        {inputs.some(row=>row.some(v=>v.trim() && !Number.isFinite(parse(v))))?'金額の入力を確認してください':
          !Number.isFinite(diff)?'両方の商品代を入れると差額が出ます':diff===0?'総額は同じです':(diff>0?'中古':'新品')+'が'+yen(Math.abs(diff))+'安い'}
      </p>
    </section>
    <h2 className="text-xl font-bold">販売店で候補を探す<ShopDisclosure/></h2>
    <p className="my-3 text-sm">検索結果には別モデルやヘッド単品も含まれます。</p>
    <div className="grid grid-cols-2 gap-2">{guide.examples.map((e,i)=>
      <button key={e.name} aria-pressed={choice===i} onClick={()=>setChoice(i)}
        className={'min-h-12 rounded-xl font-bold '+(choice===i?'bg-slate-900 text-white':'border bg-white')}>{e.name}を探す</button>)}</div>
    {condition==='new' && <DriverProductLink brand="TaylorMade" model="Qi4D" loft="9°"
      context={{source_page:'driver_buy_guide',item_condition:condition}}/>}
    <p className="my-3 text-sm">検索語　テーラーメイド {term}</p>
    <div className="grid gap-2 sm:grid-cols-3">{shops.map(([id,name])=>
      <a key={id} href={getAffiliateUrl('テーラーメイド',term,id)} target="_blank" rel="sponsored noopener noreferrer"
        className="rounded-xl bg-emerald-800 p-3 text-center text-sm font-bold text-white"
        onClick={()=>trackEvent('click_affiliate_shop',{source_page:'driver_buy_guide',shop_id:id,shop_name:name,
          brand:'テーラーメイド',model_name:'Qi4D',club_category:'Driver',club_loft:'9°',
          destination_type:'shop_search',item_condition:condition})}>{name} ↗</a>)}</div>
  </article>;
}
