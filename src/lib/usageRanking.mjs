import {ballLabel,clubLabel,shaftLabel} from './equipmentDisplay.mjs';

function models(p,kind){
  if(!p.sources.some(s=>s.url) || !p.clubs.length)return [];
  if(kind==='Ball'){
    const name=ballLabel(p.ball).replace(/[（(〈＜]20\d\d[^）)〉＞]*[）)〉＞]| 20\d\d$| イエロー$| コーポレート$/g,'').trim();
    if(!name || /^(-|—|未|確認|Ball$|Prototype$)/i.test(name))return [];
    const brand=/^Pro V1/.test(name)?'Titleist':/^Z-STAR/.test(name)?'SRIXON':/^TP5/.test(name)?'TaylorMade':/^TOUR B/.test(name)?'Bridgestone':/^(CHROME|クロム)/.test(name)?'Callaway':'';
    return brand?[brand+' '+name]:[];
  }
  if(kind==='Driver' || kind==='Shaft'){
    const drivers=p.clubs.filter(c=>c.category==='Driver' && !/mini|ミニ|未確認|相違/i.test(c.model+' '+(c.specLabel||'')) && !/^R7 Quad$/i.test(c.model));
    if(drivers.length!==1)return [];
    const c=drivers[0];
    if(kind==='Shaft'){
      const shaft=shaftLabel(c).model;
      if(!c.shaftModel || shaft===c.shaftBrand)return [];
      return [shaft];
    }
    const label=clubLabel(c);
    return label.brand && label.model?[label.full]:[];
  }
  return p.clubs.map(c=>rankedModel(c,kind));
}
function rankedModel(c,kind){
    if(!(c.category===kind || (kind==='Utility' && c.category==='Hybrid')))return '';
    const label=clubLabel(c);
    if(!label.model || label.model===label.brand)return '';
    return label.full.replace(/(?: Putter|パター)$/i,'')
      .replace(/(?:VOKEY[（(]ボーケイ[）)]|ボーケイ|Vokey)\s*SM/ig,'Vokey SM')
      .replace(/スコッティキャメロン /g,'').trim();
}
export function usageRanking(profiles,kind){
  const players=new Map(profiles.filter(p=>p.seasonYear===2026 && p.type==='Tour Pro' && !['influencer','lesson_pro'].includes(p.category)).map(p=>[p.slug,p]));
  const groups=new Map();
  let count=0;
  for(const p of players.values()){
    const keys=new Set(models(p,kind).filter(v=>v && !/^Scotty Cameron プロトタイプ$|^Prototype$|未確認|不明|確認中|未公表|非公開|未記載|調査中|相違|^[-—]|／|^\d+$/.test(v)));
    if(keys.size)count++;
    for(const key of keys){
      const group=groups.get(key)||[];
      group.push(p);
      groups.set(key,group);
    }
  }
  const sorted=[...groups.entries()].sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0],'ja'));
  const rows=sorted.filter(([,list])=>list.length>=Math.max(2,sorted[4]?.[1].length??2));
  return {rows,count,total:players.size};
}

const typeNames = {
  Driver:'ドライバー','Fairway Wood':'フェアウェイウッド',Utility:'ユーティリティ',
  Iron:'アイアン',Wedge:'ウェッジ',Putter:'パター',Shaft:'シャフト',Ball:'ゴルフボール',
};
export function rankingSearch(kind,name,players){
  if(!typeNames[kind] || !name || /\bproto(?:type)?\b|プロトタイプ|試作|支給品|非売品|未確認|未公表|不明|非公開|要確認/i.test(name))return;
  const model=name.replace('◆◆◆','トリプルダイヤモンド').replace(/^TaylorMade Qi4D Core$/,'TaylorMade Qi4D')
    .replace(/＜(20\d\d)年＞/,' $1').replace(/^SRIXON Z-STAR DIAMOND$/,'SRIXON Z-STAR ダイヤモンド');
  const shaftBrand=/^(VENTUS|SPEEDER) /.test(model)?'フジクラ':/^Tour AD /.test(model)?'グラファイトデザイン':/^Diamana /.test(model)?'三菱ケミカル':'';
  const term=[kind==='Shaft'?shaftBrand:'',model,typeNames[kind]].filter(Boolean).join(' ');
  const options=new Set();
  if(kind==='Iron' && name==='SRIXON ZXi7')options.add('4番単品');
  if(kind==='Driver' && ['PING G440 MAX','SRIXON ZXi LS'].includes(name))options.add('10.5°');
  if(['Fairway Wood','Utility','Wedge'].includes(kind)){
    for(const p of players)for(const c of p.clubs){
      if(rankedModel(c,kind)!==name)continue;
      const spec=(c.specLabel||'').normalize('NFKC').trim();
      if(kind==='Fairway Wood' && /^\dW$/.test(spec))options.add(spec);
      if(kind==='Utility' && !name.includes('APEX UW') && /^\d(?:UT?|H)$/.test(spec))options.add(spec.replace(/UT|H/,'U'));
      if(kind==='Wedge'){
        const loft=(c.loft||spec).match(/^([4-6]\d)(?:°|度)$/)?.[1];
        if(loft)options.add(loft+'度');
      }
    }
  }

  if(kind==='Wedge' && /^SRIXON ZXi[57]$/.test(name)){
    return {term:name+' アイアン PW',options:[],note:'セットのPWです。単品かセットかを確認してください。'};
  }
  const note={
    Ball:'ランキングは年式と色を合算しています。購入先は1ダース単位です。',
    Shaft:'モデル番号・硬さ・長さ・スリーブを確認してください。',
    Wedge:'掲載ロフトには選手の調整値も含みます。市販のロフト・バンス・グラインドをご確認ください。',
    Iron:'単品かセットか、含まれる番手を確認してください。',
    Putter:'ネック形状・長さ・左右を確認してください。',
  }[kind]||'番手・ロフト・シャフト・ヘッド単体かを確認してください。';
  return {term,options:[...options].sort(),note};
}
