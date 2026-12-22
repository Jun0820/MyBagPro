// Numbers transcribed from the linked reports. Match the original bag exactly. Leave disputed flex unset.
const reviewedAt='2026-12-22T02:06:36Z';
const fourthReview='2026-12-22T02:37:00Z';
const reports = {
  'reina-kato': {
    year: 2026, publisher: 'ALBA Net', checkedAt: fourthReview,
    source: 'https://news.golfdigest.co.jp/news/winnersbag/jlpga/article/193507/1/',
    reference: 'https://www.alba.co.jp/tour/club-setting/l6h-ea0f4_l/',
    event: '大東建託・いい部屋ネットレディス',
    clubs: [
      ['1W','BX1LS Driver','9°','SPEEDER NX WHITE','S','SPEEDER NX WHITE 50'],
      ['3W','BX1ST Fairway Wood','15°','SPEEDER NX GREEN','S','SPEEDER NX GREEN 50'],
    ],
  },
  'ayako-kimura': {
    year: 2025,
    source: 'https://news.golfdigest.co.jp/players/setting/17038/2025/1/',
    reference: 'https://www.alba.co.jp/articles/category/tour/jlpga/post/wz9-r--tir/',
    publisher: 'ALBA Net', checkedAt: reviewedAt, event: '富士通レディース',
    clubs: [
      ['1W','ELYTE Triple Diamond MAX Driver','9°','SPEEDER NX BLACK','S','SPEEDER NX BLACK 50'],
      ['3W','ELYTE Fairway Wood','15°','SPEEDER NX BLACK','S','SPEEDER NX BLACK 50'],
      ['5W','ELYTE Tour Version Fairway Wood','18°','SPEEDER NX VIOLET','S','SPEEDER NX VIOLET 50'],
    ],
  },
  'yusaku-hosono': {
    year: 2026,
    source: 'https://news.golfdigest.co.jp/players/setting/18615/2026/1/',
    reference: 'https://www.alba.co.jp/articles/category/tour/jgto/post/nh43sjegzgyk/',
    publisher: 'ALBA Net', checkedAt: reviewedAt, event: '日本プロゴルフ選手権',
    clubs: [
      ['1W','G440 LST Driver','10.5°','Tour AD GC','TX','Tour AD GC 6',
        {loft_label:'10.5°→11.5°',source_note:'長さ44.75インチ。表示ロフト10.5°を1°寝かせ、11.5°に調整。日本プロでのALBA Netの取材で確認。'}],
      ['4W','G440 MAX Fairway Wood','17°','Tour AD GC','X','Tour AD GC 7',
        {shaft_flex:'TX',source_note:'日本プロの4W。GDOとALBA Netの両記事で硬さはTX。'}],
      ['7W','G440 MAX Fairway Wood','21°','Tour AD GC','X','Tour AD GC 8',
        {shaft_flex:'TX',source_note:'日本プロの7W。GDOとALBA Netの両記事で硬さはTX。'}],
    ],
  },
  'shugo-imahira': {
    year: 2026,
    source: 'https://news.golfdigest.co.jp/players/setting/6535/2026/1/',
    reference: 'https://www.golfdigest-minna.jp/_ct/17843914',
    publisher: 'みんなのゴルフダイジェスト', checkedAt: reviewedAt, event: '東建ホームメイトカップ',
    title: '2026年東建ホームメイトカップ撮影時のクラブ',
    reviewNote: '1Wは東建で撮影した記事にTour AD PT 6（X）と記載。GDOはSのため硬さは保留。3W・5Wは番号と硬さを確認。',
    clubs: [
      ['1W','GT2 ドライバー','10°','Tour AD(ツアー エーディ)PT','S','Tour AD PT 6',
        {shaft_flex:null,source_note:'みんなのゴルフダイジェストの東建撮影記事でPT 6を確認。硬さは同記事がX、GDOがS。'}],
      ['3W','コブラ KING LTDx LS','15°','Tour AD(ツアー エーディ)PT','X','Tour AD PT 7'],
      ['5W','M5 フェアウェイウッド','19°','Tour AD(ツアー エーディ)TP','X','Tour AD TP 8'],
    ],
  },
  'mei-fukuda': {
    year: 2026,
    source: 'https://news.golfdigest.co.jp/players/setting/19170/2026/1/',
    reference: 'https://store.alpen-group.jp/Page/Feature/golf_260909_02.aspx',
    publisher: 'Alpen Group Magazine',
    checkedAt: '2026-12-22T01:50:58Z',
    event: 'ゴルフ5レディス',
    clubs: [
      ["1W","GTS2 Driver","9°","Tour AD UB","S","Tour AD UB 6"],
      ["3W","PARADYM Ai SMOKE MAX Fairway Wood","15°","Tour AD UB","S","Tour AD UB 6"],
      ["3U","GT2 Utility Metal","18°","Tour AD HY","S","Tour AD HY 75"],
      ["4U","GT2 Utility Metal","21°","Tour AD HY","S","Tour AD HY 75"],
    ],
  },
  'kosuke-sunagawa': {
    year: 2026,
    source: 'https://news.golfdigest.co.jp/news/winnersbag/jgto/article/195004/1/',
    reference: 'https://www.alba.co.jp/tour/club-setting/1daqhz3ls9l/',
    publisher: 'ALBA Net',
    checkedAt: '2026-12-22T01:50:58Z',
    event: 'Shinhan Donghae Open',
    reviewNote: '3WはALBA NetでSPEEDER NX GREEN 60（X）。GDOはSのため硬さは保留。1W・5Wは番号と硬さを確認。',
    clubs: [
      ['3W','Qi4D Fairway Wood','15°','SPEEDER NX GREEN','S','SPEEDER NX GREEN 60',
        {shaft_flex:null,source_note:'ALBA Netの優勝時の記録でGREEN 60を確認。硬さは同記事がX、GDOがS。'}],
      ["1W","Qi4D Driver","10.5°","SPEEDER NX GOLD","S","SPEEDER NX GOLD 60"],
      ["5W","Qi4D Fairway Wood","18°","SPEEDER NX GREEN","X","SPEEDER NX GREEN 70"],
    ],
  },
  'shiho-kuwaki': {
    year: 2026,
    source: 'https://news.golfdigest.co.jp/news/winnersbag/jlpga/article/197245/1/',
    reference: 'https://www.alba.co.jp/tour/club-setting/lm_mbkfysm/',
    publisher: 'ALBA Net',
    checkedAt: '2026-12-22T01:50:58Z',
    event: '伊藤園レディス',
    clubs: [
      ["3W","B1ST","15°","Diamana WB","S","Diamana WB 53"],
    ],
  },
  'jj-spaun': {
    year: 2026,
    source: 'https://news.golfdigest.co.jp/news/winnersbag/jgto/article/197503/1/',
    reference: 'https://www.alba.co.jp/tour/club-setting/sxvkx0qoo/',
    publisher: 'ALBA Net',
    checkedAt: '2026-12-22T01:50:58Z',
    event: 'ダンロップフェニックス',
    clubs: [
      ["1W","GTS3 Driver","9°","24 VENTUS BLACK","X","24 VENTUS BLACK 6"],
      ["3W","Qi10 Fairway Wood","15°","Diamana PD","TX","Diamana PD 70"],
      ["7W","Qi10 Fairway Wood","21°","Diamana PD","TX","Diamana PD 80"],
    ],
  },
  'kasa-ritsuko': {
    year: 2026,
    source: 'https://news.golfdigest.co.jp/players/setting/434/2026/1/',
    reference: 'https://www.alba.co.jp/articles/category/tour/jlpga/post/6qi3lokdr/',
    publisher: 'ALBA Net',
    checkedAt: '2026-12-22T01:50:58Z',
    event: 'Vポイント×SMBCレディス',
    supporting: {
      checked_at: fourthReview, source_title:'ゴルフのニュース｜2026年Vポイント×SMBCレディス',
      source_url:'https://egolf.jp/gear/231581/2/',
      notes:'1Wはパラダイム ◆◆◆の10.5°。GDOの10°と異なり、ALBA Netと一致。',
    },
    reviewNote: '1WはTour AD TP 6（SR）、3WはTour AD DI 6（SR）。1WのロフトはGDOの10°と異なり、ゴルフのニュースと一致する10.5°を掲載。',
    clubs: [
      ['1W','Paradym Triple Diamond Driver','10°','Tour AD TP','SR','Tour AD TP 6',
        {loft_label:'10.5°',source_note:'ALBA Netで1WのTour AD TP 6（SR）を確認。ロフトはGDOの10°と異なり、ALBA Netとゴルフのニュースで一致した10.5°を掲載。'}],
      ["3W","G440 MAX Fairway Wood","15°","Tour AD DI","SR","Tour AD DI 6"],
    ],
  },
  'yuuka-yasuda': {
    year: 2026,
    source: 'https://news.golfdigest.co.jp/players/setting/17793/2026/1/',
    reference: 'https://www.golfdigest-minna.jp/_ct/17881729',
    publisher: 'みんなのゴルフダイジェスト',
    checkedAt: '2026-12-22T01:50:58Z',
    event: 'NEC軽井沢72',
    clubs: [
      ["1W","ZXi","10.5°","SPEEDER NX GOLD","S","SPEEDER NX GOLD 50"],
    ],
  },
  'nana-suganuma': {
    year: 2026,
    source: 'https://news.golfdigest.co.jp/news/winnersbag/jlpga/article/190767/1/',
    publisher: 'ALBA Net',
    reference: 'https://www.alba.co.jp/articles/category/tour/jlpga/post/4m6bt9ag-2/',
    event: 'NTTドコモビジネスレディス',
    supporting: {
      checked_at: fourthReview, source_title:'ダンロップ公式｜2026年NTTドコモビジネスレディス',
      source_url:'https://sports.dunlop.co.jp/golf/updates/detail/20260507094823.html',
      notes:'5番ハイブリッドはゼクシオ 14+。GDOの14と異なり、ALBA Netと一致。',
    },
    reviewNote: '1W・3W・7Wに加え、5U（23°）はTour AD HY 65（S）と確認。ヘッドはダンロップ公式と一致する14+を掲載。',
    clubs: [
      ['5H','XXIO 14 Hybrid','23°','TOUR AD HY','S','Tour AD HY 65',
        {model_name:'XXIO 14+ Hybrid',source_note:'ALBA Netで5U（23°）のTour AD HY 65（S）を確認。ヘッドはダンロップ公式と一致する14+。'}],
      ["1W","XXIO 14+ Driver","8°","TOUR AD PT","S","TOUR AD PT 5"],
      ["3W","XXIO 14+ Fairway Wood","15°","TOUR AD PT","S","TOUR AD PT 5"],
      ["7W","XXIO 14+ Fairway Wood","20°","TOUR AD PT","S","TOUR AD PT 5"],
    ],
  },
  'yui-kawamoto': {
    year: 2026,
    source: 'https://news.golfdigest.co.jp/players/setting/12505/2026/1/',
    publisher: 'ALBA Net',
    reference: 'https://www.alba.co.jp/articles/category/tour/jlpga/post/ulxs6v4_864/',
    event: 'サロンパスカップ',
    clubs: [
      ["1W","QUANTUM ◆◆◆(トリプルダイヤモンド)MAX ドライバー","9°","SPEEDER NX GOLD(長さ45.5インチ、、)","S","SPEEDER NX GOLD 50"],
      ["3W","QUANTUM MAX TOUR","16.5°","SPEEDER NX GOLD","S","SPEEDER NX GOLD 50"],
    ],
  },
  'mikumu-horikawa': {
    year: 2026,
    source: 'https://news.golfdigest.co.jp/players/setting/9890/2026/1/',
    publisher: 'ALBA Net',
    reference: 'https://www.alba.co.jp/articles/category/tour/jgto/post/v4miapkz8i/',
    event: '中日クラウンズ',
    clubs: [
      ["1W","Paradym Triple Diamond Driver","9°+","Tour AD GC","X","Tour AD GC 6"],
    ],
  },
  'hiroshi-iwata': {
    year: 2026,
    source: 'https://news.golfdigest.co.jp/players/setting/93/2026/1/',
    publisher: 'ALBA Net',
    reference: 'https://www.alba.co.jp/articles/category/tour/jgto/post/g5q-7rsno/',
    event: '日本ゴルフツアー選手権',
    clubs: [
      ["1W","GTS3 Driver","9°","Tour AD PT","X","Tour AD PT 7"],
      ["3W","Qi10 Fairway Wood","15°","Tour AD PT","X","Tour AD PT 8"],
      ["5W","Qi10 Fairway Wood","18°","Tour AD PT","X","Tour AD PT 8"],
    ],
  },
  'yoshinori-fujimoto': {
    year: 2026,
    source: 'https://news.golfdigest.co.jp/players/setting/1123/2026/1/',
    publisher: 'ALBA Net',
    reference: 'https://www.alba.co.jp/articles/category/tour/jgto/post/6spgxp-p-sn/',
    event: '関西オープン',
    supporting: {
      source_title: 'Pro’s Choice Golf Shafts｜2026年関西オープン優勝者のシャフト',
      source_url: 'https://proschoicegolfshafts.com/winner-of-the-japan-mens-jgto-kansai-open-golf-championship-was-playing-graphite-design/',
      notes: '1WはTour AD GC 7（TX）、5WはTour AD DI 9（X）。',
    },
    clubs: [
      ['1W','GT3 Driver','9°','Tour AD GC','XXX','Tour AD GC 7',
        {shaft_flex:'TX',source_note:'GDOはトリプルXと記載。関西オープン優勝時のALBA Netの取材と、5月19日のPro’s Choice Golf Shaftsの発表が一致するTXを採用。'}],
      ["3W","Qi10 Fairway Wood","15°","Diamana RF","X","Diamana RF 80"],
      ["5W","M5 Fairway Wood","19°","Tour AD DI","X","Tour AD DI 9"],
    ],
  },
  'ryo-katsumata': {
    year: 2026,
    source: 'https://news.golfdigest.co.jp/news/winnersbag/jgto/article/197843/1/',
    publisher: 'ALBA Net',
    reference: 'https://www.alba.co.jp/articles/category/tour/jgto/post/zcu2u13zrh/',
    event: 'ゴルフ日本シリーズJTカップ',
    clubs: [
      ["3W","RS JUST Fairway Wood","15°","VENTUS BLUE","X","VENTUS BLUE 7"],
    ],
  },
  'yuna-araki': {
    year: 2026,
    source: 'https://news.golfdigest.co.jp/players/setting/18499/2026/2/',
    publisher: 'ALBA Net',
    reference: 'https://www.alba.co.jp/tour/club-setting/q1n48xsac37/',
    event: '大王製紙エリエールレディス',
    clubs: [
      ["1W","QUANTUM Triple Diamond MAX","9°","SPEEDER NX GOLD","S","SPEEDER NX GOLD 50"],
      ["3HL","QUANTUM Ti","16.5°",null,"S","SPEEDER NX GOLD 50"],
      ["7W","QUANTUM Triple Diamond","21°",null,"S","SPEEDER NX GOLD 60"],
    ],
  },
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
  // The later interview does not establish April's tournament specifications.
  if (profile.slug==='kota-kaneko' && profile.season_year===2026 &&
      sources?.some(s=>s.source_url==='https://news.golfdigest.co.jp/players/setting/18407/2026/1/')) {
    const url='https://www.golfdigest-minna.jp/_ct/17859516';
    if (!sources.some(s=>s.source_url===url)) return {...entry,sources:[...sources,{
      profile_id:profile.id,source_type:'article',source_url:url,checked_at:reviewedAt,
      source_title:'用具別記録｜2026年8月22日公開・みんなのゴルフダイジェスト',
      notes:'8月公開の取材では、1WのG440 MAXはVENTUS TR BLUE 6（X）。Qi4Dの3HLはVENTUS TR BLUE 7（X）、7Wと9WはVENTUS TR BLUE 9（X）です。東建ホームメイトカップでの番号は未確認です。',
    }]};
  }
  // Keep records from other dates separate from the Daikin tournament bag.
  const separate={
    'ai-suzuki':['6807','https://www.golfdigest-minna.jp/_ct/17840907','5月23日公開・みんなのゴルフダイジェスト',
      '5月公開の取材では1WのG440 K（9°）にVENTUS BLUE 5（R）。'],
    'yumeno-masada':['15109','https://www.alba.co.jp/articles/category/tour/jlpga/post/tymyhqpsf9qt/','2月28日公開・ALBA Net',
      '開幕前の取材では1WのQUANTUM ◆◆◆に24 VENTUS BLUE 5（R）、5WのQUANTUM MAXに24 VENTUS BLUE 6（R）。7Wの24 VENTUS BLUE 6（R）はテスト時の記録。'],
  }[profile.slug];
  if (separate && profile.season_year===2026 &&
      sources?.some(s=>s.source_url==='https://news.golfdigest.co.jp/players/setting/'+separate[0]+'/2026/1/') &&
      !sources.some(s=>s.source_url===separate[1])) {
    return {...entry,sources:[...sources,{
      profile_id:profile.id,source_type:'article',source_url:separate[1],checked_at:fourthReview,
      source_title:'用具別記録｜2026年'+separate[2],notes:separate[3]+'ダイキンでの番号は未確認です。',
    }]};
  }
  const report=reports[profile.slug];
  if (!report || profile.season_year!==report.year ||
      !sources?.some(s=>s.source_url===report.source)) return entry;

  const matt=profile.slug==='matt-mccarty';
  const publication=report.publisher ?? ((matt || report.source.includes('golfwrx.com'))?'GolfWRX':'Golf Monthly');
  let revised=false;
  const items=bagItems.map(c=>{
    const slot=c.spec_label || (c.category==='Driver'?'1W':'');
    const found=report.clubs.find(([label,head,loft,model,flex])=>
      label===slot && head===c.model_name && loft===c.loft_label &&
      model===c.shaft_model && flex===c.shaft_flex);
    if (!found) return c;
    const shaft_model=report.reference ? found[5] : c.shaft_model+' '+found[5];
    if (report.reviewNote && found[6]) revised=true;
    if (found[6]) return {...c,shaft_model,...found[6]};
    // The Hong Kong report lists 16.5° on the HL and 18° on the standard Triple Diamond.
    const rahm=profile.slug==='jon-rahm';
    const correction=rahm && slot==='3W' ? {loft_label:'16.5°'} :
      rahm && slot==='5W' ? {model_name:'Paradym Ai Smoke Triple Diamond Fairway Wood'} : {};
    return {...c,...correction,shaft_model,
      source_note:[c.source_note,c.shaft_model?.includes('長さ45.5インチ')?'長さ45.5インチ。':'',publication+'の'+slot+'の記録でシャフト番号を確認。'].filter(Boolean).join(' ')};
  });
  if (items.every((c,i)=>c===bagItems[i])) return entry;
  const refs=sources.map(s=>!report.reference && !matt && s.source_url===report.source ? {...s,checked_at:checked} : s);
  if (report.reference && !refs.some(s=>s.source_url===report.reference)) {
    const verified=items.flatMap((c,i)=>c===bagItems[i]?[]:[c.spec_label || '1W']);
    refs.push({profile_id:profile.id,source_type:'article',
      source_title:publication+'｜'+(report.title || report.year+'年'+report.event+' 優勝時のクラブ'),
      source_url:report.reference,checked_at:report.checkedAt ?? '2026-12-22T00:39:00Z',
      notes:verified.join('・')+'のシャフトモデルとフレックスを照合。'});
  }
  if (revised) {
    const index=refs.findIndex(s=>s.source_url===report.reference);
    refs[index]={...refs[index],source_title:'用具別記録｜'+report.year+'年'+report.event+'｜'+publication,
      notes:report.reviewNote,checked_at:fourthReview};
  }
  if (report.supporting && (!report.reviewNote || revised) && !refs.some(s=>s.source_url===report.supporting.source_url)) {
    refs.push({profile_id:profile.id,source_type:'article',checked_at:reviewedAt,...report.supporting});
  }
  if (matt && !refs.some(s=>s.source_url===blackDesert)) refs.push({
    profile_id:profile.id,source_type:'article',source_title:'GolfWRX｜2024年ブラックデザート選手権 優勝時の用具',
    source_url:blackDesert,checked_at:checked,notes:'1W・3W・7Wのシャフト番号を確認。世代表記はGDOに準拠。'
  });
  return {...entry,bagItems:items,sources:refs};
}
