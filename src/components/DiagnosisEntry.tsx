import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { trackEvent } from '../lib/analytics';

import { diagnosisPaths as paths, diagnosisDestination } from '../lib/diagnosisEntry';
type Kind = keyof typeof paths;
const examples = {
  driver: [
    ['右曲がり','左右の散らばり','今のクラブを基準に、同じ目標に向けて打ち比べます。最も飛んだ一球だけでなく、右に外れた回数も記録しましょう。'],
    ['低い弾道','打ち出しの高さとキャリー','同じボールでロフトの違う候補を試し、着地点を比べます。転がりを含む総距離と分けて確認しましょう。'],
    ['振り心地','振り切りやすさと打点','同じヘッドでシャフトの重さを変えて試します。振りやすさに加え、打点のばらつきも比べましょう。'],
  ],
  ball: [
    ['飛距離','キャリーの安定感','同じドライバーでいつものボールと候補を打ち比べ、着地点と左右のばらつきを記録しましょう。'],
    ['止まり方','着地してからの転がり','同じウェッジで同じ場所を狙い、落下地点から止まるまでの距離を比べましょう。'],
    ['打感','短い距離での感触','パターで同じ距離を打ち、音や手に伝わる感触と、距離を合わせやすいかを比べましょう。'],
  ],
};

export function DiagnosisEntry({signedIn=false}:{signedIn?:boolean}) {
  const location=useLocation();
  const navigate=useNavigate();
  const [kind,setKind]=useState<Kind>(location.pathname.startsWith(paths.ball)?'ball':'driver');
  const [index,setIndex]=useState(0);
  const driver=kind==='driver';
  const title=driver?'ドライバー':'ボール';
  const [,focus,tip]=examples[kind][index];
  useEffect(()=>{
    trackEvent('view_diagnosis_intro',{source_path:location.pathname,signed_in:signedIn});
  },[location.pathname,signedIn]);
  function begin(mode:'login'|'register') {
    const next = new URLSearchParams(location.search);
    for(const key of ['auth','next','returnTo']) next.delete(key);
    const target = diagnosisDestination(paths[kind] + location.search);
    if(signedIn){navigate(target);return;}
    trackEvent(mode==='register'?'open_register':'open_login',{source_surface:'diagnosis_intro',next_destination:'diagnosis'});
    trackEvent('diagnosis_auth_required',{source_path:location.pathname,diagnosis_category:kind,auth_mode:mode,next_destination:'diagnosis'});
    next.set('auth',mode);
    next.set('next','diagnosis');
    next.set('returnTo',target);
    navigate({pathname:location.pathname,search:next.toString()},{replace:true});
  }
  return <div className="mx-auto max-w-4xl pb-6">
    <h1 className="text-2xl font-black tracking-tight md:text-3xl">クラブ診断</h1>
    <p className="mt-2 text-sm leading-6 text-slate-600">気になる悩みから、試打のポイントを確認。</p>
    <div role="group" aria-label="診断の種類" className="my-3 grid grid-cols-2 gap-1 rounded-xl bg-slate-200/70 p-1">
      {(['driver','ball'] as const).map(k=><button key={k} aria-pressed={kind===k}
        onClick={()=>{if(kind!==k){setKind(k);setIndex(0);}}}
        className="min-h-11 rounded-lg text-sm font-bold text-slate-600 aria-pressed:bg-white aria-pressed:text-emerald-900 aria-pressed:shadow-sm">
        {k==='driver'?'ドライバー':'ボール'}</button>)}
    </div>
    <div className="grid gap-4 md:grid-cols-2">
      <section className="rounded-2xl border bg-white p-4 md:p-6">
        <h2 className="font-black">{driver?'どんな悩みがありますか？':'何を重視しますか？'}</h2>
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {examples[kind].map(([label],i)=><button key={label} aria-pressed={index===i}
            onClick={()=>{setIndex(i);trackEvent('select_diagnosis_example',{diagnosis_category:kind});}}
            className="min-h-11 rounded-lg border px-1 text-sm font-bold aria-pressed:border-emerald-800 aria-pressed:bg-emerald-800 aria-pressed:text-white">{label}</button>)}
        </div>
        <div aria-live="polite" className="mt-3 rounded-xl bg-emerald-50 p-3 text-emerald-950">
          <p className="text-xs font-bold text-emerald-800">試打のポイント</p>
          <h3 className="my-1 font-black">{focus}</h3>
          <p className="text-sm leading-6">{tip}</p>
        </div>
      </section>
      <section className="rounded-2xl border bg-white p-4 md:p-6">
        <h2 className="font-black">{title}の候補を絞る</h2>
        <p className="my-2 text-sm leading-6 text-slate-700">{driver?'今のクラブとミスの傾向から、ヘッドやシャフトの候補を提案します。':'簡易診断ではヘッドスピードや重視する性能から候補を探します。詳しく比べたい場合は、プレースタイルを考慮するプロ診断も選べます。'}</p>
        {!signedIn && <p className="mb-3 flex gap-2 text-sm leading-6 text-slate-600"><CheckCircle2 size={17} className="mt-1 shrink-0 text-emerald-800"/>個別診断はログイン後に利用できます。</p>}
        <button onClick={()=>begin('register')} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#166342] text-sm font-bold text-white">
          {signedIn?title+'診断を始める':'無料登録して診断へ'}<ArrowRight size={17}/>
        </button>
        {!signedIn && <button onClick={()=>begin('login')} className="mt-1 min-h-11 w-full text-sm font-bold text-emerald-800 underline underline-offset-4">ログインして診断へ</button>}
      </section>
    </div>
    <Link className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-emerald-800" to={driver?'/clubs/drivers':'/pros?search=ボール'}>
      {driver?'プロのドライバーを比較する':'選手の使用ボールを見る'} →
    </Link>
  </div>;
}
