import { Link } from 'react-router-dom';
import type { driverPlan } from '../lib/trialPlan';
import { TrialShops } from './TrialShops';

type Plan=ReturnType<typeof driverPlan>;
export function DriverTrial({plan,restart,compare,save}:{plan:Plan;restart:()=>void;compare:()=>void;save?:()=>void}) {
  const {trial,rankings}=plan;
  return <div className="mx-auto max-w-5xl space-y-4 [overflow-wrap:anywhere]">
    <header>
      <p className="text-sm font-bold text-emerald-800">ドライバー診断　／　試打プラン</p>
      <h1 className="my-2 text-2xl font-black">{trial.focus}</h1>
      <p className="text-sm leading-6 text-slate-700">
        {trial.speed>0 && 'ヘッドスピードの設定値 '+trial.speed+' m/s　'}{trial.misses.join('・')}
      </p>
    </header>
    <section className="rounded-2xl bg-emerald-950 p-5 text-sm leading-6 text-white">
      <h2 className="mb-2 font-bold text-emerald-200">試打で確かめること</h2>
      <p>{trial.shaftOnly?'今のヘッドとロフトを固定し、同じ長さで重さや硬さを一つずつ変えましょう。':trial.headOnly?'今のシャフトを使えるか店頭で確認し、同じシャフトでヘッドを比べましょう。':'まずシャフトとロフトを揃えてヘッドを比べ、次に同じヘッドでシャフトを替えましょう。'}</p>
      <p className="mt-2">同じボールで今のクラブと候補を交互に5球ずつ。ミスも含めて記録し、差が小さければ今のクラブを使い続けるのも選択肢です。</p>
    </section>
    {trial.shaftOnly ? <p className="rounded-xl border bg-white p-4 leading-7">この診断ではスリーブの互換性や適切な長さを確認できません。今のクラブを持参し、試打したシャフトの型名・重量帯・硬さ・長さを記録してください。</p> :
    <>
      <h2 className="text-lg font-black">試打候補 {rankings.length}件</h2>
      <p className="text-sm leading-6 text-slate-700">{trial.required?'指定メーカーに限定。':'希望メーカーがあれば優先。'}「{trial.condition}」を手がかりに、型名に {trial.tags} を含むモデルを優先し、同条件では選手の比較記事があるモデルを優先。最大3件を表示します。表記の意味はメーカーによって異なります。適合率や飛距離の向上は判定できません。</p>
      {!rankings.length && <p>条件に合う登録モデルがありません。メーカー条件を見直してください。</p>}
      <div className="grid gap-3 lg:grid-cols-3">
        {rankings.map((item,i)=>{
          return <article key={item.brand+item.modelName} className="flex min-w-0 flex-col rounded-xl border bg-white p-4">
            <span className="text-sm font-bold text-emerald-800">{item.brand}</span>
            <h3 className="my-1 text-xl font-black">{item.modelName}</h3>
            <p className="mb-2 text-sm leading-6 text-slate-600">{item.reasoning}</p>
            {item.guidePath && <Link to={item.guidePath} className="flex min-h-11 items-center text-sm font-bold text-emerald-800">使用選手の仕様を比較 →</Link>}
            <div className="mt-auto"><TrialShops brand={item.brand} model={item.modelName} rank={i+1}/></div>
          </article>;
        })}
      </div>
      {!!rankings.length && <div className="flex flex-wrap gap-2">
        <button onClick={compare} className="min-h-12 rounded-xl bg-emerald-800 px-4 font-bold text-white">候補をこの端末に保存して比較</button>
        {save && <button onClick={save} className="min-h-12 rounded-xl border bg-white px-4 text-sm font-bold">{rankings[0].modelName} をマイバッグに追加</button>}
      </div>}
    </>}
    <div className="flex flex-wrap gap-x-5 text-sm font-bold text-emerald-800">
      <button className="min-h-11" onClick={restart}>条件を変えて再診断</button>
      <Link className="flex min-h-11 items-center" to="/clubs/drivers">ほかのドライバーを比較 →</Link>
    </div>
  </div>;
}
