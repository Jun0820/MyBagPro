// Keep the original search available when a shop uses a different number notation.
const trials = [
  ['momoka-miura','Fairway Wood','QUANTUM MAX FAST Fairway Wood','QUANTUM MAX FAST フェアウェイウッド',['3W','5W']],
  ['momoka-miura','Utility','QUANTUM MAX FAST Hybrid','QUANTUM MAX FAST ユーティリティ',['4U','5U']],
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

// Only exact 1W variants with a dedicated comparison. Keep other branches separate.
export function driverVariant(club) {
  if (club?.category !== 'Driver' || (club.specLabel && club.specLabel !== '1W')) return;
  const key=(club.model || '').normalize('NFKC').toUpperCase()
    .replace(/\s+/g,'').replace(/\(\d+(?:\.\d+)?度\)$/,'').replace(/(DRIVER|ドライバー)$/,'')
    .replace(/^テーラーメイド/,'').replace(/^QI4D(CORE|コア)$/,'QI4D')
    .replace(/◆◆◆\(トリプルダイヤ(?:モンド)?\)|TRIPLEDIAMOND|トリプルダイヤモンド/,'◆◆◆');
  const variants=[
    ['PING','G440 MAX'],['PING','G440 LST'],['PING','G440 K'],
    ['TaylorMade','Qi4D'],['TaylorMade','Qi4D LS'],
    ['Callaway','QUANTUM ◆◆◆'],['Callaway','QUANTUM ◆◆◆ MAX']
  ];
  const match=variants.find(([brand,model])=>model.toUpperCase().replaceAll(' ','')===key &&
    (!club.brand || brand.toUpperCase()===club.brand.toUpperCase()));
  if (!match) return;
  const [brand,model]=match;
  return {brand,model,term:model.replace('◆◆◆','トリプルダイヤモンド')+' ドライバー'};
}

// Require the category and number as well as the exact retail variant.
export function equipmentArticle({brand,category,model,specLabel}) {
  if (category==='Driver' && (!specLabel || specLabel==='1W')) {
    if (/^PING$/i.test(brand) && /^G440 (MAX|K)( Driver)?$/i.test(model)) return 'g440-max-vs-k-driver';
    if (/^Srixon$/i.test(brand) && /^(スリクソン )?ZXi( LS)?( Driver| ドライバー)?$/i.test(model)) return 'srixon-zxi-vs-ls-driver-2024';
  }
  if (/^Callaway$/i.test(brand) && (
    (category==='Fairway Wood' && specLabel==='5W' && /^QUANTUM MAX FAST Fairway Wood$/i.test(model)) ||
    (category==='Utility' && specLabel==='4U' && /^QUANTUM MAX FAST (Hybrid|Utility)$/i.test(model))
  )) return 'quantum-max-fast-5w-4u';
  if (/^PING$/i.test(brand) && category==='Fairway Wood' && specLabel==='5W' &&
      /^G440 (LST|MAX)( Fairway Wood)?$/i.test(model)) return 'g440-lst-max-5w';
}
