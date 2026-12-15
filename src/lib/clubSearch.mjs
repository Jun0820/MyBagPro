// Keep the original search available when a shop uses a different number notation.
const trials = [
  ['momoka-miura','Fairway Wood','QUANTUM MAX FAST Fairway Wood','QUANTUM MAX FAST フェアウェイウッド',['3W','5W']],
  ['momoka-miura','Utility','QUANTUM MAX FAST Hybrid','QUANTUM MAX FAST ユーティリティ',['4U','5U']],
  ['momoka-miura','Wedge','X FORGED Wedge','X FORGED ウェッジ',['52°','58°']],
  ['erina-hara','Fairway Wood','G440 MAX Fairway Wood','G440 MAX フェアウェイウッド',['3W','5W']],
  ['erina-hara','Utility','STEALTH Rescue','ステルス レスキュー',['4U','5U','6U']],
];

export function clubSearch(slug,club,broad=false) {
  const trial=trials.find(([player,category,model,,specs])=>
    slug===player && club.category===category && club.model===model && specs.includes(club.specLabel));
  const g440Seven = club.category==='Fairway Wood' && club.brand==='PING'
    && club.specLabel==='7W' && ['G440 MAX','G440 MAX Fairway Wood'].includes(club.model);
  const spec=trial || g440Seven ? club.specLabel : '';
  const narrow=Boolean(spec && !broad);
  const term=narrow ? (g440Seven ? 'G440 MAX フェアウェイウッド' : trial[3])+' '+spec.replace('°','') : club.model;
  return {term,spec,params:{
    club_spec:club.specLabel || 'unknown',
    club_loft:club.loft || 'unknown',
    destination_type:'shop_search',
    search_mode:narrow ? 'spec' : 'model',
    search_trial:g440Seven ? 'g440_7w_20261215' : trial ? 'number_20261214' : 'none',
  }};
}
