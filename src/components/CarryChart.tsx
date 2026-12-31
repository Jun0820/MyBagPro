import { useRef, useState } from 'react';
import { trackEvent } from '../lib/analytics';

const clubs = '1W 3W 4W 5W 7W 9W 2U 3U 4U 5U 6U 7U 3I 4I 5I 6I 7I 8I 9I PW AW GW SW LW'.split(' ')
  .concat(Array.from({length: 21}, (_, i) => (42 + i) + '°'));
const initial = ['5U','6I','7I'].map(club => ({club, value:''}));

export function CarryChart() {
  const [rows,setRows] = useState(initial);
  const [message,setMessage] = useState('');
  const measured = useRef(false);
  const available = clubs.filter(c => !rows.some(r => r.club === c));
  const valid = (s:string) => /^[0-9]{1,3}$/.test(s) && +s > 0 && +s <= 400;
  const invalid = rows.some(r => r.value && !valid(r.value));
  const sorted = rows.filter(r => valid(r.value)).sort((a,b) => +b.value - +a.value);
  const gaps = sorted.slice(1).map((r,i) => ({
    pair: sorted[i].club + 'と' + r.club, gap: +sorted[i].value - +r.value
  }));
  const widest = Math.max(...gaps.map(g => g.gap));
  const narrowest = Math.min(...gaps.map(g => g.gap));
  const summary = (gap:number) => gaps.filter(g => g.gap === gap).map(g => g.pair).join('、') + '（' + gap + ' yd）';
  function change(next: typeof rows) {
    setMessage('');
    setRows(next);
    if (!measured.current && next.filter(r => valid(r.value)).length >= 3 && next.every(r=>!r.value || valid(r.value))) {
      measured.current = true;
      trackEvent('carry_chart_used', {source_page:'carry_chart'});
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(['番手別キャリー', ...sorted.map(r => r.club + '  ' + Number(r.value) + ' yd'), window.location.origin + window.location.pathname].join('\n'));
      setMessage('飛距離表とページのURLをコピーしました');
    } catch {
      setMessage('コピーできませんでした。画面を撮影して保存してください。');
    }
  }
  return <section aria-label="飛距離表を作成" className="my-6 rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:p-6">
    <h2 className="text-lg font-black text-slate-900">番手とキャリーを入力</h2>
    <p className="mb-3 mt-1 text-sm leading-6 text-slate-600">番手は変更できます。着地までの距離を整数で入力してください。空欄は集計せず、入力値は保存しません。</p>
    {rows.map(({club,value},i) => <div key={i} className="mt-2 flex items-center gap-2">
      <select aria-label={i+1+'本目の番手'} className="h-11 w-20 rounded-lg border border-slate-300 bg-white px-2 font-bold" value={club}
        onChange={e=>change(rows.map((r,j)=>i===j?{club:e.target.value,value:''}:r))}>
        {clubs.filter(c=>c===club || available.includes(c)).map(c=><option key={c}>{c}</option>)}
      </select>
      <input aria-label={club+'のキャリー'} aria-invalid={!!value && !valid(value)} inputMode="numeric" autoComplete="off"
        className="h-11 w-16 min-w-0 flex-1 rounded-lg border border-slate-300 px-2 text-right text-base aria-invalid:border-red-600"
        value={value} onChange={e=>change(rows.map((r,j)=>i===j?{...r,value:e.target.value.normalize('NFKC')}:r))}/>
      <span className="text-sm">yd</span>
      <button type="button" disabled={rows.length<=2} aria-label={club+'を削除'} className="h-11 w-11 text-xl disabled:opacity-30"
        onClick={()=>change(rows.filter((_,j)=>i!==j))}>×</button>
    </div>)}
    <button type="button" disabled={!available.length} className="mt-3 min-h-11 w-full rounded-lg border border-emerald-800 font-bold text-emerald-900 disabled:opacity-40"
      onClick={()=>change([...rows,{club:available.includes('8I')?'8I':available[0],value:''}])}>＋ 番手を追加</button>
    <div role="status" className="mt-4 text-sm leading-6">
      {invalid ? <p className="text-red-700">1〜400の整数を入力してください。</p> : !gaps.length ? '2本で差を表示し、3本以上で間隔を比較します。' :
        <div className="rounded-xl bg-emerald-950 p-3 text-white sm:p-5">
          <h3 className="mb-3 font-bold">飛距離表 ｜ {sorted.length}本</h3>
          {sorted.map(({club,value})=><div key={club} className="flex items-center gap-2 tabular-nums">
            <span className="w-9 font-bold">{club}</span>
            <span className="flex-1"><span className="block h-2 rounded bg-emerald-300" style={{width:100*Number(value)/Number(sorted[0].value)+'%'}}/></span>
            <span className="w-14 text-right">{Number(value)} yd</span>
          </div>)}
          <div className="mt-3 border-t border-emerald-700 pt-3">
            {gaps.length===1 ? '差は'+widest+' ydです。' : widest===narrowest ? 'すべての間隔が'+widest+' ydです。' :
              <><p>最大差　{summary(widest)}</p><p>最小差　{summary(narrowest)}</p></>}
          </div>
          {narrowest===0 && <p>同じ距離の番手は、球の高さや着地後の転がりも比べましょう。</p>}
          <button type="button" className="mt-3 min-h-11 w-full rounded-lg bg-white font-bold text-emerald-950" onClick={copy}>表とURLをコピー</button>
          {message}
        </div>}
    </div>
  </section>;
}
