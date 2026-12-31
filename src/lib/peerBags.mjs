import {clubLabel} from './equipmentDisplay.mjs';

// Exact model and category, with the number shown separately. Never infer an identical build.
function candidates(p){
  if(!p.year || !p.sourced)return [];
  const found=[];
  for(const c of p.clubs){
    if(!['Driver','Fairway Wood','Utility','Iron'].includes(c.category))continue;
    const label=clubLabel(c);
    if(!label.brand || !label.model || label.model===label.brand ||
      /proto|試作|支給|未確認|不明|未公|未記載|相違|非公開|ミニ|mini|◆◆◆|モデル不詳|[／?？]/i.test(label.full+' '+(c.sourceNote??c.source_note??'')))continue;
    let spec=(c.specLabel??c.spec_label??(c.category==='Driver'?'1W':'')).normalize('NFKC').toUpperCase();
    if(c.category==='Utility')spec=spec.replace(/^(\d)(UT|H)$/,'$1U');
    if(!/^(1W|[3-9][WIUH]|PW)$/.test(spec))continue;
    const name=label.full.toUpperCase();
    const key=c.category+':'+(c.category==='Utility'?name.replace(/^CALLAWAY QUANTUM MAX FAST UTILITY$/,'CALLAWAY QUANTUM MAX FAST HYBRID'):name);
    found.push({key,model:label.full,spec,loft:c.loft??c.loft_label});
  }
  return found;
}
export function peerBags(current,players){
  const own=candidates(current);
  if(!own.length)return [];
  const matches=[];
  for(const p of players){
    if(p.slug===current.slug || !p.pro || !p.name || !p.year)continue;
    const clubs=candidates(p);
    const shared=own.filter(c=>clubs.some(other=>other.key===c.key && other.spec===c.spec));
    if(!shared.length)continue;
    const first=shared[0];
    const other=clubs.find(c=>c.key===first.key && c.spec===first.spec);
    matches.push({slug:p.slug,name:p.name,year:p.year,model:first.model,spec:first.spec,loft:other.loft,
      score:new Set(shared.map(c=>c.key)).size*10+(first.spec==='1W'?2:first.key.startsWith('Utility:')?1:0)});
  }
  return matches.sort((a,b)=>b.score-a.score||b.year-a.year||a.slug.localeCompare(b.slug)).slice(0,2);
}
