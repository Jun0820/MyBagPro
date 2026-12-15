import { driverGuides } from './driverGuides.mjs';
import { DiagnosisMode, MissType, type UserProfile } from '../types/golf';
import { getBrands, getModels } from './data';

export function driverPlan(p:UserProfile) {
  const misses=p.missTendencies || [];
  const fast=p.headSpeed>=50;
  const low=misses.includes(MissType.LOW_TRAJECTORY);
  const high=misses.includes(MissType.HIGH_TRAJECTORY) || misses.includes(MissType.SPIN_TOO_MUCH);
  const right=misses.includes(MissType.SLICE) || misses.includes(MissType.PUSH_OUT);
  const left=misses.includes(MissType.HOOK) || misses.includes(MissType.PULL);
  const shaftOnly=p.diagnosisMode===DiagnosisMode.SHAFT_ONLY;
  const focus=shaftOnly ? '同じヘッドで、シャフトの重さと振り心地を比較' :
    low || high ? '打ち出しの高さとキャリーを比較' :
    right || left ? '左右に外れた回数と曲がり幅を比較' : 'キャリーの中央値と左右のばらつきを比較';
  const prefer=p.brandPreferenceMode!=='any' && p.preferredBrands?.length ? p.preferredBrands : [];
  const required=p.brandPreferenceMode==='strict';
  const [rule,tags,condition] = right && !left ? [/\b(SFT|MAX[- ]D)\b/i,'SFT・MAX D','右へのミス'] as const :
    !low && (high || fast) ? [/\b(LST?|Triple Diamond)\b/i,'LS・LST・Triple Diamond',high?'高い弾道・スピン過多':'ヘッドスピード50m/s以上'] as const :
    p.headSpeed<42 || low ? [/\b(MAX FAST|MAX LITE|HL)\b/i,'MAX FAST・MAX LITE・HL',low?'低い弾道':'ヘッドスピード42m/s未満'] as const :
    [/\bMAX\b/i,'MAX','ヘッドスピード42m/s以上50m/s未満'] as const;
  const pool=getBrands('DRIVER').flatMap(brand=>{
    const selected=prefer.some(b=>b.toLowerCase()===brand.toLowerCase());
    if(required && !selected) return [];
    return getModels(brand,'DRIVER').filter(name=>!/mini|ミニ|^ZXi[57]$|\/|その他|不明/i.test(name)).map(modelName=>{
      const marker=modelName.match(rule)?.[0];
      const label=modelName.replace(/ Driver$/i,'').replace(/Triple Diamond/i,'◆◆◆').toLowerCase();
      const guide=driverGuides.find(g=>g.model && g.model.toLowerCase()===label);
      return {brand,modelName,selected,marker,guidePath:guide?.path,
        priority:Number(selected)*4+Number(Boolean(marker))*2+Number(Boolean(guide))};
    });
  }).sort((a,b)=>b.priority-a.priority);
  const choices:typeof pool=[];
  for(const distinct of [true,false]) for(const item of pool) {
    if(choices.length===3 || shaftOnly) break;
    if(choices.some(c=>c.brand===item.brand && (distinct || c.modelName===item.modelName))) continue;
    choices.push(item);
  }
  const rankings=choices.map(({brand,modelName,selected,marker,guidePath},i)=>({
    brand,modelName,guidePath,rank:i+1,trialOnly:true,
    reasoning:[selected?'希望メーカーに一致':'',marker?'型名に「'+marker+'」を含む':''].filter(Boolean).join('。') || '違いを確かめるための比較用モデル',
  }));
  return {rankings,trial:{focus,shaftOnly,condition,required,misses,tags,
    speed:p.headSpeed,headOnly:p.diagnosisMode===DiagnosisMode.HEAD_ONLY}};
}
