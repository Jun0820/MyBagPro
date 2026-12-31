// Keep the original search available when a shop uses a different number notation.
const trials = [
  ['momoka-miura','Fairway Wood','QUANTUM MAX FAST Fairway Wood','QUANTUM MAX FAST フェアウェイウッド',['3W','5W']],
  ['momoka-miura','Utility','QUANTUM MAX FAST Hybrid','QUANTUM MAX FAST ユーティリティ',['4U','5U']],
  ['erina-hara','Fairway Wood','G440 MAX Fairway Wood','G440 MAX フェアウェイウッド',['3W','5W']],
  ['erina-hara','Utility','STEALTH Rescue','ステルス レスキュー',['4U','5U','6U']],
];

export function clubSearch(slug,club,broad=false) {
  const reviewed=reviewedQuery(slug,club);
  if(reviewed){
    const [model,spec]=reviewed;
    const narrow=Boolean(spec && !broad);
    return {term:narrow ? model+' '+spec.replace('°','') : model,spec,
      params:{club_spec:club.specLabel||'unknown',club_loft:club.loft||'unknown',
        destination_type:'shop_search',search_mode:narrow?'spec':'model',search_trial:'category_20261217'}};
  }
  const trial=trials.find(([player,category,model,,specs])=>
    slug===player && club.category===category && club.model===model && specs.includes(club.specLabel));
  const g440Seven = club.category==='Fairway Wood' && club.brand==='PING'
    && club.specLabel==='7W' && ['G440 MAX','G440 MAX Fairway Wood'].includes(club.model);
  const okada=okadaDriver(slug,club);
  const spec=okada ? club.loft : trial || g440Seven ? club.specLabel : '';
  const narrow=Boolean(spec && !broad);
  const term=narrow && okada ? 'ZXi LS ドライバー 10.5' : narrow ? (g440Seven ? 'G440 MAX フェアウェイウッド' : trial[3])+' '+spec.replace('°','') : club.model;
  return {term,spec,params:{
    club_spec:okada ? '1W' : club.specLabel || 'unknown',
    club_loft:club.loft || 'unknown',
    destination_type:'shop_search',
    search_mode:narrow ? 'spec' : 'model',
    search_trial:okada ? 'loft_20261217' : g440Seven ? 'g440_7w_20261215' : trial ? 'number_20261214' : 'none',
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

export function bagComparison(c,player){
  if(c.brand==='PING' && c.category==='Iron' && c.model==='i240 Iron' &&
    ((player==='sakuma-akari' && c.specLabel==='5I') ||
     (player==='karen-fujita' && /^(#[5-9]|[5-9]I|PW)$/.test(c.specLabel)) ||
     (player==='aihi-takano' && /^(#[7-9]|[7-9]I|PW)$/.test(c.specLabel))))
    return {slug:'i240-single-iron-pros',label:'i240は単品かセットか？佐久間朱莉・藤田かれん・髙野愛姫を比較'};
  if(c.brand==='PING' && c.category==='Utility' && /^G430 Hybrid$/i.test(c.model) &&
    ((player==='sakuma-akari' && c.specLabel==='5H' && c.loft==='26°') ||
     (player==='kaneda-kumiko' && ['4U:22°','5U:26°','6U:30°'].includes(c.specLabel+':'+c.loft))))
    return {slug:'g430-hybrid-26-pros',label:'G430の5Uで何番を抜く？金田久美子と佐久間朱莉の26度'};
  if(c.category==='Utility' && c.brand==='TaylorMade' && /^STEALTH Rescue$/i.test(c.model) &&
    ['erina-hara','yoshimoto-hikaru'].includes(player) &&
    ((c.specLabel==='4U' && c.loft==='22°') || (c.specLabel==='5U' && c.loft==='25°') ||
      (player==='erina-hara' && c.specLabel==='6U' && c.loft==='28°')))
    return {slug:'stealth-rescue-5u-6u-pros',label:'ステルスの6Uと6番アイアンは両方必要？原江里菜と吉本ひかる'};
  const zxiWood=c.category==='Fairway Wood' && (
    (player==='kohei-okada' && c.brand==='Srixon' && c.model==='ZXi Fairway Wood' && ['3W','5W'].includes(c.specLabel)) ||
    (['minami-katsu','suga-fuka'].includes(player) && c.brand==='Dunlop' && c.model==='Srixon ZXi Fairway Wood' &&
      ((c.specLabel==='3W' && c.loft==='15°') || (player==='minami-katsu' && c.specLabel==='5W' && c.loft==='18°'))));
  if(zxiWood || (player==='suga-fuka' && c.category==='Utility' && c.brand==='Dunlop' &&
    c.model==='Srixon ZXi Hybrid Utility' && c.specLabel==='3UT' && c.loft==='19°'))
    return {slug:'zxi-3w-5w-or-3h',label:'ZXiの3Wの次は5Wか3番UTか？岡田・勝・菅の番手比較'};
  if(c.category==='Fairway Wood' && c.brand==='TaylorMade' && c.model==='Qi4D Fairway Wood' &&
    ((['scottie-scheffler','kota-kaneko'].includes(player) && c.specLabel==='7W' && c.loft==='21°') ||
      (player==='kota-kaneko' && c.specLabel==='9W' && c.loft==='24°')))
    return {slug:'qi4d-7w-9w-pros',label:'Qi4Dの7Wに9Wも必要？シェフラーと金子駆大の比較'};
  if(c.category==='Driver' && c.brand==='PING' && c.model==='G440 K Driver' &&
    ((player==='lydia-ko' && c.loft==='7.5°') || (['ai-suzuki','viktor-hovland'].includes(player) && c.loft==='9°')))
    return {slug:'g440-k-9-loft-adjustment',label:'G440 Kの7.5度は買える？9度と10.5度の調整範囲'};
  if(c.category==='Wedge' && ((c.brand==='Cleveland' && c.model==='RTZ Wedge') || (!c.brand && c.model==='RTZ ウェッジ')) &&
    ((player==='kohei-okada' && ['50°','56°','60°'].includes(c.loft)) ||
     (player==='suga-fuka' && ['48°','54°','58°'].includes(c.loft)) ||
     (player==='hibiki-iriya' && ['48°','52°','58°'].includes(c.loft))))
    return {slug:'rtz-wedge-loft-gaps',label:'RTZの52度・54度・56度｜3人のロフト差を比較'};
  const firstIron = player==='sakura-koiwai' ? 5 : player==='miyuu-yamashita' ? 7 : player==='hibiki-iriya' ? 8 : undefined;
  if(firstIron && c.brand==='Srixon' && ['スリクソン ZXi7 アイアン','ZXi7 Iron'].includes(c.model) &&
    ((c.category==='Iron' && /^[5-9]I$/.test(c.specLabel) && Number(c.specLabel[0])>=firstIron) ||
     (c.category==='Wedge' && c.specLabel==='PW')))
    return {slug:'zxi7-zxi5-combo-irons',label:'ZXi7は何番から？小祝・山下・入谷の組み合わせ'};

  const driver=driverVariant(c);
  if(driver?.model==='G440 MAX' && c.loft==='10.5°')
    return {slug:'g440-max-105-shaft-length',label:'G440 MAXの10.5°｜原江里菜と金子駆大のシャフト比較'};
  if(driver?.model==='Qi4D')
    return {slug:'qi4d-core-weight-settings',label:'Qi4D Coreのウエイト配置｜マキロイとコルダの違い'};
  if(c.category==='Fairway Wood' && ['5W','7W'].includes(c.specLabel) &&
    ((c.brand==='XXIO' && c.model==='14') || (!c.brand && c.model==='ゼクシオ 14 フェアウェイウッド')))
    return {slug:'xxio-14-5w-7w-or-hybrid',label:'ゼクシオ14の5Wの次は7WかUTか｜吉本ここねと小祝さくら'};
  if(c.category==='Utility' && c.brand==='Callaway' && /^QUANTUM MAX FAST (Hybrid|Utility)$/.test(c.model) && /^[45]U(T)?$/.test(c.specLabel))
    return {slug:'quantum-max-fast-5u-pros',label:'QUANTUM MAX FASTの5Uに4Uも必要？ 3人の番手を比較'};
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

// Keep the shortcut tied to the clubs in the displayed bag, including the season.
export function featuredComparison(slug,season,clubs){
  const has=(article,spec)=>clubs.some(c=>equipmentArticle(c)===article && c.specLabel===spec);
  if(season===2026 && ['shua-matsubara','ayumi-tokunaga'].includes(slug) &&
    clubs.some(c=>c.brand==='PING' && c.category==='Fairway Wood' && c.model==='G440 MAX Fairway Wood' &&
      c.specLabel===(slug==='shua-matsubara'?'4W':'5W')))
    return {article:'g440-max-3w-4w-5w',label:'G440 MAX｜4Wを1本入れるか、3Wと5Wに分けるか'};
  if(season===2026 && ['monami-tamura','reina-maeda'].includes(slug) && has('g440-max-vs-k-driver','1W'))
    return {article:'g440-max-vs-k-driver',label:'G440 MAXとG440 Kのドライバーを比較する'};
  if(season===2026 && slug==='misaki-miyazawa' && clubs.some(c=>
    c.brand==='PING' && c.category==='Iron' && c.model==='i240 Iron' && c.specLabel==='6I'))
    return {article:'i240-single-iron-pros',label:'i240を単品で使う選手とセットで使う選手を比較する'};
  if(slug==='momoka-miura' && season===2026 && has('quantum-max-fast-5w-4u','5W') && has('quantum-max-fast-5w-4u','4U'))
    return {article:'quantum-max-fast-5w-4u',label:'QUANTUM MAX FAST｜5Wと4Uの使い分け'};
  if(slug==='erina-hara' && season===2025 && ['3W','5W'].every((spec,i)=>clubs.some(c=>
    c.category==='Fairway Wood' && c.brand==='PING' && c.model==='G440 MAX Fairway Wood' &&
    c.specLabel===spec && c.loft===['15°','19°'][i])))
    return {article:'g440-max-3w-4w-5w',label:'G440 MAX｜3W（15°）と5W（19°）の間に4Wは必要？'};
  if(slug==='kohei-okada' && season===2026 && clubs.some(c=>okadaDriver(slug,c)))
    return {article:'srixon-zxi-vs-ls-driver-2024',label:'ZXi LSとZXiをソール写真で見比べる'};
}
function okadaDriver(slug,c){
  return slug==='kohei-okada' && c.brand==='Srixon' && c.model==='ZXi LS Driver' &&
    c.category==='Driver' && (!c.specLabel || c.specLabel==='1W') && c.loft==='10.5°';
}
export function miuraFairway(slug,c){
  return slug==='momoka-miura' && c.brand==='Callaway' && c.category==='Fairway Wood' &&
    c.model==='QUANTUM MAX FAST Fairway Wood' && (c.specLabel==='3W' || c.specLabel==='5W') && c.shaftModel==='Diamana WB 53';
}

// A model shared by different categories needs a category even after removing the spec.
function reviewedQuery(slug,c){
  const {brand,category,model,specLabel:s,loft}=c;
  const match=retailSpecs[slug]?.find(([maker,type,name,spec,angle])=>
    (brand||'')===maker && category===type && model===name && (s||'')===spec && (loft||'')===angle);
  if(match)return match.slice(5);
  if(brand==='TaylorMade' && slug==='nelly-korda'){
    if(category==='Driver' && model==='Qi4D Driver' && loft==='10.5°')return ['Qi4D ドライバー',loft];
    if(category==='Fairway Wood' && model==='Stealth 2 Fairway Wood' && /^(3|7)W$/.test(s))
      return ['ステルス2 フェアウェイウッド',s];
    if(category==='Iron' && model==='P770 Iron' && s==='5I')return ['P770 アイアン','5番'];
  }
  if(brand==='TaylorMade' && slug==='scottie-scheffler'){
    if(category==='Driver' && model==='Qi4D Driver' && loft==='8°')return ['Qi4D ドライバー',loft];
    if(category==='Driver' && model==='Qi10 Driver' && loft==='8°')return ['Qi10 ドライバー',loft];
    if(category==='Fairway Wood' && model==='Qi10 Fairway Wood' && s==='3W')return ['Qi10 フェアウェイウッド',s];
    if(category==='Fairway Wood' && model==='Qi4D Fairway Wood' && s==='7W')return ['Qi4D フェアウェイウッド',s];
  }
  if(brand==='PING' && slug==='ai-suzuki'){
    if(category==='Driver' && model==='G440 K Driver' && loft==='9°')return ['G440 K ドライバー',loft];
    if(category==='Fairway Wood' && ((model==='G440 LST Fairway Wood' && s==='3W') || (model==='G440 MAX Fairway Wood' && s==='5W')))
      return [model.split(' Fairway')[0]+' フェアウェイウッド',s];
    if(category==='Utility' && model==='G440 Hybrid Utility' && /^(22|26)°$/.test(loft))return ['G440 ハイブリッド',loft];
  }
  if(brand==='Yamaha' && slug==='nozomi-uetake'){
    if(category==='Driver' && model==='RMX 120 Driver' && loft==='9.5°')return ['RMX 120 ドライバー',loft];
    if(category==='Fairway Wood' && model==='RMX Fairway Wood' && /^(3|5)W$/.test(s))return ['RMX フェアウェイウッド',s];
    if(category==='Utility' && model==='RMX VD Utility' && /^(22|25)°$/.test(loft))return ['RMX VD ユーティリティ',loft];
  }
  if(slug==='kokone-yoshimoto' && brand==='XXIO'){
    if(category==='Driver' && model==='14' && loft==='10.5°')return ['14 ドライバー','10.5°'];
    if(category==='Fairway Wood' && model==='14' && /^(3|5|7)W$/.test(s))return ['14 フェアウェイウッド',s];
    if(category==='Iron' && model==='14＋')return ['14＋ アイアン',''];
  }
  if(slug==='karen-fujita' && brand==='PING'){
    if(category==='Driver' && model==='G440 LST Driver' && loft==='9°')return ['G440 LST ドライバー','9°'];
    if(category==='Fairway Wood' && model==='G430 MAX Fairway Wood' && s==='3W')return ['G430 MAX フェアウェイウッド',s];
    if(category==='Utility' && model==='G440 Hybrid' && ((s==='3UT' && loft==='20°') || (s==='4UT' && loft==='23°')))
      return ['G440 ハイブリッド',loft];
  }
  if(slug==='riki-kawamoto' && category==='Driver' && !brand){
    if(model==='ELYTE(エリート) MINI ドライバー' && loft==='13.5°')return ['キャロウェイ ELYTE MINI ドライバー',loft];
    if(model==='QUANTUM ◆◆◆(トリプルダイヤモンド)ドライバー' && loft==='10.5°')return ['キャロウェイ QUANTUM トリプルダイヤモンド ドライバー',loft];
  }
  if(slug==='katsumasa-miyamoto' && brand==='Bridgestone' && category==='Iron' && model==='200CB＋')
    return ['200CB＋ アイアン',''];
}

export function retailNotice(slug,c){
  if(slug==='hideki-matsuyama' && (c.model==='ZXi MB' || c.model.includes('プロトタイプ') || c.model==='ZXi RKT D'))
    return '試合と同じ仕様の市販品を確認できないため、購入先は掲載していません。';
  if(slug==='aoki-serena' && c.brand==='SRIXON' && c.model.includes('型番未確認'))
    return '型番を確認できていないため、購入先の掲載を保留しています。';
  if(slug==='ko-kurabayashi' && c.category==='Wedge' && c.specLabel==='58°')return 'バウンスを本人用に調整したため、市販品へのリンクは掲載していません。';
  if(slug==='jj-spaun' && /TOUR RACK/.test(c.model))return 'TOUR RACK仕様です。通常モデルへのリンクは掲載していません。';
  if(slug==='tiger-woods' && c.category==='Fairway Wood' && c.specLabel==='3W' && c.model.includes('型名未確定'))
    return 'GolfWRXはQi35 TOUR、GDOはQi10 TOURと記載。型名が一致しないため購入先は保留しています。';
  if(slug==='tiger-woods' && /Proto/i.test(c.model))return '試作品と報じられているため、市販品へのリンクは掲載していません。';
  if(slug==='nagai-kana' && c.model==='Spider TOUR V')return 'サイトラインとインサートは本人用の特注仕様です。通常品へのリンクは掲載していません。';
  if(slug==='wakimoto-hana' && c.model==='Newport 2 Circle T')
    return 'ツアー用のサークルTです。通常のニューポート2と仕様が異なるため、購入先は掲載していません。';
  if(slug==='kokone-yoshimoto' && c.category==='Utility' && /未確認|^レディス ハイブリッド$/.test(c.model))
    return '公式一覧ではハイブリッドの世代を特定できません。H6は通常仕様とレディス仕様の両方が掲載されています。';
  if(['aoki-serena','katsumasa-miyamoto','riki-kawamoto','nelly-korda','max-homa'].includes(slug) && /プロトタイプ|試作|Proto/i.test(c.model))
    return '試作品です。同名の市販品とは仕様が異なる可能性があるため、購入先は掲載していません。';
}

// Exact brand, category, model, recorded number and loft → retail family and optional filter.
const retailSpecs={
  'aoki-serena':[
    ['XXIO','Driver','14＋','1W','10.5°','14＋ ドライバー','10.5°'],
    ...['15°','18°','20°','23°'].map((loft,i)=>['XXIO','Fairway Wood','14＋',(3+2*i)+'W',loft,'14＋ フェアウェイウッド',(3+2*i)+'W']),
    ...['25°','28°'].map((loft,i)=>['SRIXON','Utility','Z H65',(5+i)+'UT',loft,'Z H65 ハイブリッド',loft]),
    ['SRIXON','Utility','ZX ハイブリッド','7UT','30°','ZX ハイブリッド','30°']
  ],
  'arimura-chie':[
    ['Yamaha','Driver','RMX 116 Driver','1W','10.5°','RMX 116 ドライバー','10.5°'],
    ['Yamaha','Fairway Wood','RMX VD Fairway Wood','5W','18°','RMX VD フェアウェイウッド','5W'],
    ['Yamaha','Fairway Wood','RMX Fairway Wood','7W','20°','RMX フェアウェイウッド','7W'],
    ['Yamaha','Utility','RMX VD Utility','5UT','24°','RMX VD ユーティリティ','24°']
  ],
  'asuka-kashiwabara':[
    ...['3UW','4UW'].map((n,i)=>['Callaway','Utility','APEX UW 2023',n,['19°','23°'][i],'APEX UW 2023 ユーティリティ',['19°','23°'][i]])
  ],
  'ayako-kimura':[
    ['Callaway','Driver','ELYTE Triple Diamond MAX Driver','','9°','ELYTE トリプルダイヤモンド MAX ドライバー','9°'],
    ['Callaway','Fairway Wood','ELYTE Fairway Wood','3W','15°','ELYTE フェアウェイウッド','3W'],
    ...['4U','5U'].map((n,i)=>['PING','Utility','G425 Hybrid',n,['22°','26°'][i],'G425 ハイブリッド',['22°','26°'][i]])
  ],
  'in-gee-chun':[
    ['PING','Driver','G430 LST','','10.5°','G430 LST ドライバー','10.5°'],
    ['PING','Fairway Wood','G430 MAX','3W','15°','G430 MAX フェアウェイウッド','3W'],
    ...['3U','4U'].map((n,i)=>['PING','Utility','G430 Hybrid',n,['19°','22°'][i],'G430 ハイブリッド',['19°','22°'][i]])
  ],
  'kanazawa-shina':[
    ['HONMA','Driver','TOUR WORLD TR20 460 Driver','1W','9.5°','TR20 460 ドライバー','9.5°'],
    ...['3W','5W','7W'].map((n,i)=>['HONMA','Fairway Wood','TOUR WORLD GS Fairway Wood',n,['15°','18°','21°'][i],'TOUR WORLD GS フェアウェイウッド',n]),
    ...['5UT','6UT'].map((n,i)=>['HONMA','Utility','TW717 Utility',n,['25°','28°'][i],'TW717 ユーティリティ',['25°','28°'][i]])
  ],
  'nanoko-hayashi':[
    ['Honma','Driver','TW GS Driver','','10.5度','TW GS ドライバー','10.5°'],
    ...['3W','5W','7W'].map((n,i)=>['Honma','Fairway Wood','TR21 Fairway Wood',n,['15度','18度','21度'][i],'TR21 フェアウェイウッド',n]),
    ['Honma','Utility','TR21 Utility','4UT','24°','TR21 ユーティリティ','24°']
  ],
  'shiho-kawasaki':[
    ['Bridgestone','Driver','BRIDGESTONE GOLF TOUR B B2 Driver','','','TOUR B B2 ドライバー',''],
    ['Bridgestone','Fairway Wood','BX BX1ST Fairway Wood','','','BX1ST フェアウェイウッド',''],
    ['Ping','Utility','G440 Hybrid','','','G440 ハイブリッド','']
  ],
  'nagai-kana':[
    ['TaylorMade','Driver','Qi4D LS Driver','1W','9°','Qi4D LS ドライバー','9°'],
    ...['3W','5W'].map((n,i)=>['Callaway','Fairway Wood','ELYTE TITANIUM Fairway Wood',n,['15°','18°'][i],'ELYTE TITANIUM フェアウェイウッド',n])
  ],
  'mei-fukuda':[
    ['Titleist','Driver','GTS2 Driver','1W','9°','GTS2 ドライバー','9°'],
    ...['3U','4U'].map((n,i)=>['Titleist','Utility','GT2 Utility Metal',n,['18°','21°'][i],'GT2 ユーティリティ',['18°','21°'][i]])
  ],
  'reina-kato':[
    ['Bridgestone','Driver','BX1LS Driver','1W','9°','BX1LS ドライバー','9°'],
    ...['3W','5W'].map((n,i)=>['Bridgestone','Fairway Wood','BX1ST Fairway Wood',n,['15°','18°'][i],'BX1ST フェアウェイウッド',n]),
    ...['4U','5U'].map((n,i)=>['Bridgestone','Utility','BX1ST Hybrid',n,['22°','25°'][i],'BX1ST ハイブリッド',['22°','25°'][i]])
  ],
  'wakimoto-hana':[
    ['PING','Driver','G440 MAX Driver','1W','9°','G440 MAX ドライバー','9°'],
    ['PING','Fairway Wood','G425 MAX Fairway Wood','5W','17.5°','G425 MAX フェアウェイウッド','5W'],
    ['PING','Utility','G425 Hybrid','4U','22°','G425 ハイブリッド','22°'],
    ['PING','Utility','G425 Hybrid','5U','26°','G425 ハイブリッド','26°'],
    ['PING','Utility','G440 Hybrid','6U','30°','G440 ハイブリッド','30°']
  ],
  'akira-yamaji':[
    ['TaylorMade','Driver','Qi4D LS Driver','1W','9°','Qi4D LS ドライバー','9°'],
    ['TaylorMade','Fairway Wood','Qi4D TOUR Fairway Wood','3W','15°','Qi4D TOUR フェアウェイウッド','3W'],
    ['TaylorMade','Utility','Qi4D Rescue','3U','19°','Qi4D レスキュー','19°'],
    ['TaylorMade','Utility','Qi4D Rescue','4U','22°','Qi4D レスキュー','22°']
  ],
  'sakura-koiwai':[
    ['Srixon','Driver','スリクソン ZXi LS ドライバー','1W','9°','ZXi LS ドライバー','9°'],
    ['','Fairway Wood','ELYTE(エリート) フェアウェイウッド','3W','15°','キャロウェイ ELYTE フェアウェイウッド','3W'],
    ['','Fairway Wood','ゼクシオ 14 フェアウェイウッド','5W','18°','ゼクシオ 14 フェアウェイウッド','5W'],
    ['Srixon','Utility','スリクソン ZXi ハイブリッドユーティリティ','3UT','19°','ZXi ハイブリッド','19°'],
    ['Srixon','Utility','スリクソン ZXi ユーティリティアイアン','4UT','23°','ZXi ユーティリティアイアン','23°']
  ],
  'kaneda-kumiko':[
    ['PING','Driver','G410 PLUS Driver','1W','10.5°','G410 PLUS ドライバー','10.5°'],
    ['Yamaha','Fairway Wood','RMX VD Fairway Wood','3W','15°','RMX VD フェアウェイウッド','3W'],
    ['Titleist','Fairway Wood','TSR2 Fairway Wood','5W','18°','TSR2 フェアウェイウッド','18°'],
    ['Titleist','Fairway Wood','TSR2 Fairway Wood','7W','21°','TSR2 フェアウェイウッド','21°'],
    ...['22°','26°','30°'].map((angle,i)=>['PING','Utility','G430 HYBRID',(4+i)+'U',angle,'G430 ハイブリッド',angle])
  ],
  'max-homa':[
    ['Cobra','Driver','DS-Adapt X Driver','','9.6°','DS-ADAPT X ドライバー','10.5°'],
    ['Cobra','Fairway Wood','DS-Adapt X Fairway Wood','3W','15.6°','DS-ADAPT X フェアウェイウッド','15°'],
    ['TaylorMade','Fairway Wood','Qi10 Fairway Wood','7W','21°','Qi10 フェアウェイウッド','7W']
  ],
  'jinichiro-kozuma':[
    ['','Driver','QUANTUM ◆◆◆(トリプルダイヤモンド)MAX ドライバー','1W','9°','キャロウェイ QUANTUM トリプルダイヤモンド MAX ドライバー','9°'],
    ['','Fairway Wood','G440 MAX フェアウェイウッド','3W','15°','ピン G440 MAX フェアウェイウッド','3W'],
    ['Callaway','Fairway Wood','キャロウェイ QUANTUM ◆◆◆ フェアウェイウッド','5W','18°','QUANTUM トリプルダイヤモンド フェアウェイウッド','5W'],
    ['','Utility','APEX UW＜2022年＞','UW','19°','キャロウェイ APEX UW 2022 ユーティリティ','19°']
  ],
  'yoshinori-fujimoto':[
    ['Titleist','Driver','GT3 Driver','','9°','GT3 ドライバー','9°'],
    ['TaylorMade','Fairway Wood','Qi10 Fairway Wood','3W','15°','Qi10 フェアウェイウッド','3W'],
    ['TaylorMade','Fairway Wood','M5 Fairway Wood','5W','19°','M5 フェアウェイウッド','5W'],
    ['Titleist','Utility','U505 Utility Iron＜2023年＞','3U','','U505 2023 ユーティリティアイアン','3番']
  ]
};
