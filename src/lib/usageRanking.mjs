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
  return p.clubs.filter(c=>c.category===kind || (kind==='Utility' && c.category==='Hybrid')).map(c=>{
    const label=clubLabel(c);
    if(!label.model || label.model===label.brand)return '';
    return label.full.replace(/(?: Putter|パター)$/i,'')
      .replace(/(?:VOKEY[（(]ボーケイ[）)]|ボーケイ|Vokey)\s*SM/ig,'Vokey SM')
      .replace(/スコッティキャメロン /g,'').trim();
  });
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
