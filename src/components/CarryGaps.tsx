import {useState} from 'react';

export function CarryGaps({wood}: {wood:boolean}) {
  const [values,setValues]=useState(['','','']);
  const [useFive,setUseFive]=useState(false);
  const labels=wood ? ['5W','7W','UT'] : [useFive?'5W':'7W','4U','5U'];
  const [a,b,c]=values.map(Number);
  const invalid=values.some(x=>x!=='' && (!/^\d{1,3}$/.test(x)||Number(x)<1||Number(x)>400));
  const ready=!invalid && !values.includes('');
  const gap=(i:number)=>Math.abs(Number(values[i])-Number(values[i+1]));
  const result=a<=c ? '両端の飛距離が同じか逆転しています。入力順と測定条件を確認してください。'
    : b>=a || b<=c ? b===a || b===c ? labels[1]+'は'+(b===a?labels[0]:labels[2])+'と同じ距離です。高さや転がりも比べましょう。'
    : labels[1]+'のキャリーは両端の範囲外です。打点やライをそろえて再測定しましょう。'
    : labels[1]+'を入れると、'+(a-c)+' ydの間隔が'+gap(0)+' ydと'+gap(1)+' ydに分かれます。';
  return <section aria-label="キャリーの差を計算" className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-slate-900 sm:p-6">
    <h2 className="text-lg font-bold">自分のキャリーで比べる</h2>
    <p className="mt-2 text-sm leading-6">同じライで各5球打ち、真ん中の距離を整数で入力します。入力値は保存されません。</p>
    {!wood && <div className="mt-3 flex items-center gap-2 text-sm"><span>長い方のウッド</span>
      {['7W','5W'].map((w,i)=><button type="button" key={w} aria-pressed={useFive===!!i}
        className="min-h-11 rounded-lg border border-emerald-700 px-4 font-bold text-emerald-900 aria-pressed:bg-emerald-900 aria-pressed:text-white"
        onClick={()=>{if(useFive!==!!i){setUseFive(!!i);setValues(['',values[1],values[2]])}}}>{w}</button>)}
    </div>}
    <div className="mt-3 grid grid-cols-3 gap-2">
      {labels.map((l,i)=><label key={l} className="min-w-0 text-sm font-bold">{l} <span className="font-normal">yd</span>
        <input type="text" inputMode="numeric" autoComplete="off" className="mt-1 block min-h-12 w-full rounded-lg border border-emerald-800 bg-white px-1 text-center text-lg"
          value={values[i]} onChange={e=>{const next=e.target.value.normalize('NFKC').trim();setValues(values.map((v,j)=>j===i?next:v))}}/>
      </label>)}
    </div>
    <div aria-live="polite" className="mt-4 text-sm leading-6">
      {invalid?'1〜400の整数で入力してください。':ready?<><p className="font-bold text-emerald-900">{result}</p>
        {a>c && b<a && b>c && <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-emerald-300" aria-hidden="true">
          <span className="bg-emerald-800" style={{width:(a-b)/(a-c)*100+'%'}}/></div>}</>:
        (a>c && values[0] && values[2]?labels[0]+'と'+labels[2]+'は'+(a-c)+' yd差。中央の番手も入力してください。':'3本の距離を入れると番手ごとの差が分かります。')}
    </div>
    <button type="button" className="mt-1 min-h-11 text-sm font-bold text-emerald-900 underline underline-offset-4" onClick={()=>setValues(['','',''])}>入力をクリア</button>
  </section>;
}
