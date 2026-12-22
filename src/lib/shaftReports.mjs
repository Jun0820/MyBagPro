// Numbers transcribed from the linked reports. Require the same bag, head and flex.
const reports = {
  'shane-lowry': {
    year: 2026,
    source: 'https://www.golfwrx.com/773954/shane-lowry-witb-2026-march/',
    clubs: [
      ["3W","Qi35 Fairway Wood","16.5°","Tour AD DI","X",8],
      ["3I","ZXi Utility","20°","Ventus VeloCore+ Blue HB","X",9],
    ],
  },
  'alex-smalley': {
    year: 2026,
    source: 'https://www.golfmonthly.com/tour/alex-smalley-whats-in-the-bag-2026',
    clubs: [
      ["4W","G440 MAX Fairway Wood","17°","Tour AD DI","X",8],
      ["7W","G440 MAX Fairway Wood","21°","Diamana BB","TX",83],
    ],
  },
  'aaron-rai': {
    year: 2026,
    source: 'https://www.golfmonthly.com/tour/aaron-rai-whats-in-the-bag-2026',
    clubs: [
      ["3W","Qi10 Fairway Wood","15°","Ventus Blue","X",8],
      ["5W","Qi10 Fairway Wood","18°","Ventus Blue","X",8],
    ],
  },
  'jon-rahm': {
    year: 2026,
    source: 'https://www.golfmonthly.com/news/jon-rahm-winning-whats-in-the-bag-liv-golf-hong-kong-2026',
    clubs: [
      ["1W","Quantum Triple Diamond Driver","10.5°","Ventus Black","X",7],
      ["3W","Paradym Ai Smoke Triple Diamond HL Fairway Wood","16°","Tour AD DI","X",8],
      ["5W","Paradym Ai Smoke Triple Diamond HL Fairway Wood","18°","Tour AD DI","X",8],
    ],
  },
  'lottie-woad': {
    year: 2026,
    source: 'https://www.golfmonthly.com/tour/lottie-woad-whats-in-the-bag',
    clubs: [
      ["1W","TSR3 Driver","9°","Ventus TR Red","S",6],
      ["3W","GT2 Fairway Wood","15°","Diamana BB","S",63],
    ],
  },
  'max-homa': {
    year: 2025,
    source: 'https://www.golfwrx.com/766329/max-homa-witb-2025-september/',
    clubs: [
      ["1W","DS-Adapt X Driver","9.6°","Ventus Blue VeloCore+","X",6],
      ["3W","DS-Adapt X Fairway Wood","15.6°","Ventus Blue VeloCore+","X",8],
      ["7W","Qi10 Fairway Wood","21°","Ventus Black VeloCore+","X",9],
      ["4I","3DP Tour Iron",null,"Tour AD VF","X",105],
    ],
  },
  'scottie-scheffler': {
    year: 2026,
    source: 'https://www.golfwrx.com/772379/scotties-scheffler-winning-witb-the-2026-american-express/',
    clubs: [
      ["1W","Qi10 Driver","8°","Ventus Black","X",7],
      ["3W","Qi10 Fairway Wood","15°","Ventus Black","X",8],
      ["7W","Qi4D Fairway Wood","21°","Ventus Black","X",9],
    ],
  },
  'matt-mccarty': {
    year: 2024,
    source: 'https://news.golfdigest.co.jp/players/setting/19177/2024/1/',
    clubs: [
      ["1W","G430 LST Driver","10.5°","24 VENTUS BLUE","X",6],
      ["3W","G410 Fairway Wood","14.5°","24 VENTUS BLUE","X",7],
      ["7W","G430 MAX Fairway Wood","21°","24 VENTUS BLACK","X",8],
    ],
  },
};

const blackDesert = 'https://www.golfwrx.com/748065/matt-mccartys-winning-witb-2024-black-desert-championship/';
const checked = '2026-12-22T00:31:20Z';

export function applyShaftReport(entry) {
  const {profile,bagItems,sources}=entry;
  const report=reports[profile.slug];
  if (!report || profile.season_year!==report.year ||
      !sources?.some(s=>s.source_url===report.source)) return entry;

  const matt=profile.slug==='matt-mccarty';
  const publication=(matt || report.source.includes('golfwrx.com'))?'GolfWRX':'Golf Monthly';
  const items=bagItems.map(c=>{
    const slot=c.spec_label || (c.category==='Driver'?'1W':'');
    const found=report.clubs.find(([label,head,loft,model,flex])=>
      label===slot && head===c.model_name && loft===c.loft_label &&
      model===c.shaft_model && flex===c.shaft_flex);
    if (!found) return c;
    const shaft_model=c.shaft_model+' '+found[5];
    // The Hong Kong report lists 16.5° on the HL and 18° on the standard Triple Diamond.
    const rahm=profile.slug==='jon-rahm';
    const correction=rahm && slot==='3W' ? {loft_label:'16.5°'} :
      rahm && slot==='5W' ? {model_name:'Paradym Ai Smoke Triple Diamond Fairway Wood'} : {};
    return {...c,...correction,shaft_model,
      source_note:[c.source_note,publication+'の'+slot+'の記録でシャフト番号を確認。'].filter(Boolean).join(' ')};
  });
  if (items.every((c,i)=>c===bagItems[i])) return entry;
  const refs=sources.map(s=>!matt && s.source_url===report.source ? {...s,checked_at:checked} : s);
  if (matt && !refs.some(s=>s.source_url===blackDesert)) refs.push({
    profile_id:profile.id,source_type:'article',source_title:'GolfWRX｜2024年ブラックデザート選手権 優勝時の用具',
    source_url:blackDesert,checked_at:checked,notes:'1W・3W・7Wのシャフト番号を確認。世代表記はGDOに準拠。'
  });
  return {...entry,bagItems:items,sources:refs};
}
