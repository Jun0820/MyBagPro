import { decemberReports } from './decemberReports.mjs';
// Dated reports. Never fill an omitted spec or distance from another bag.
const checked = '2026-12-14T04:40:00Z';
const club = (spec, brand, model, loft = null, shaft = null, flex = null, weight = null) => ({
  category: ['1W','Mini'].includes(spec) ? 'Driver' : spec.startsWith('PT') ? 'Putter' :
    /UT/.test(spec) || (spec.includes('UW') && brand === 'Callaway') ? 'Utility' : spec === 'FW' || /^\d(W|T|HL)$/.test(spec) ? 'Fairway Wood' :
    spec.endsWith('°') || spec === 'AW' ? 'Wedge' : 'Iron',
  spec_label: spec, brand, model_name: model, loft_label: loft,
  shaft_model: shaft, shaft_flex: flex, shaft_weight: weight, shaft_brand: null,
  carry_distance: null, total_distance: null
});
const irons = (specs, ...args) => specs.split(' ').map(spec => club(spec,...args));
const srixon = 'SRIXON', bs = 'Bridgestone', tm = 'TaylorMade';
const reports = {
  'karen-fujita': {
    checked:'2026-12-17T10:30:00Z',period:'2026年6月21日',event:'PING公式一覧',ball:null,
    title:'藤田かれんの使用クラブ｜G440 LSTと2本のハイブリッド',
    summary:'2026年6月21日のPING公式一覧で確認できた11本。ドライバーはG440 LSTの9°、パターはSCOTTSDALE OSLO 3です。',
    detail:'## 3Wから5番アイアンをどうつなぐ？\n\n3WはG430 MAX。次の2本はG440の3U（20°）と4U（23°）です。ロフト差は3°。同じ間隔で組む場合も、芝から打ったときのキャリーが重ならないかを確かめてください。\n\n## 3月の記録との違い\n\n3月4日の一覧では1WはG440 MAX、パターはPLD OSLO Cでした。6月の一覧にはウェッジとボールの記載がなく、3月の仕様は引き継いでいません。',
    sources:[['official','PING公式 藤田かれん 2026年6月21日','https://clubping.jp/tourpros/fujita.html']],
    clubs:[club('1W','PING','G440 LST Driver','9°'),club('3W','PING','G430 MAX Fairway Wood'),
      club('3UT','PING','G440 Hybrid','20°'),club('4UT','PING','G440 Hybrid','23°'),
      ...irons('5I 6I 7I 8I 9I PW','PING','i240 Iron'),club('PT','PING','SCOTTSDALE OSLO 3')]
  },
  'daijiro-izumida': {
    period: '2026年4月9日', event: 'ダンロップ公式', ball: 'SRIXON Z-STAR XV',
    title: '出水田大二郎の使用クラブ｜4・5番はZXi5、6番からAWはZXi7',
    summary: 'ダンロップが2026年4月9日時点で公表した13本。パターとシャフトは公式一覧に記載がないため未掲載です。',
    detail: '長いアイアンと短いアイアンの境目は5番と6番です。ZXi7はPWの先のAWまで続き、その下に56度と60度のRTZが入ります。3番ハイブリッドはブランドと番手までの公表です。以前の2019年の取材で使っていたパターは引き継いでいません。',
    sources: [['official','ダンロップ公式 出水田大二郎の使用ギア','https://sports.dunlop.co.jp/golf/players/detail/daijiro_izumida.html']],
    clubs: [club('1W',srixon,'ZXi LS','9°'),club('3W',srixon,'ZXi'),club('3UT',srixon,'ハイブリッド（型番未公表）'),
      ...irons('4I 5I',srixon,'ZXi5'),...irons('6I 7I 8I 9I PW AW',srixon,'ZXi7'),
      ...['56°','60°'].map(d=>club(d,'Cleveland','RTZ',d))]
  },
  'yuuka-yasuda': {
    period:'2026年8月', event:'NEC軽井沢72', ball:'SRIXON Z-STAR ダイヤモンド（2025年モデル）',
    title:'安田祐香の14本｜ZXiと2本のハイブリッド、48度だけ異なるシャフト',
    summary:'2026年8月のNEC軽井沢72でGDOが取材。ドライバーはZXiの10.5度で、5番ウッドから22度、25度のハイブリッドを経て6番アイアンにつながります。',
    detail:'注目は3本のRTZです。48度は6番からPWと同じ850GHを使い、52度と58度は950GH。ヘッドは同じシリーズでも、シャフトの切り替えは48度と52度の間にあります。ドライバーは以前掲載していたZX5 Mk IIから、今回の取材で確認できるZXiに更新しました。',
    sources:[['article','GDO 安田祐香のNEC軽井沢72取材','https://news.golfdigest.co.jp/players/setting/17793/2026/1/']],
    clubs:[club('1W',srixon,'ZXi','10.5°','SPEEDER NX GOLD','S','50g台'),
      club('3W',srixon,'ZX Mk II','15°','Miyazaki CODEX','S','50g台'),club('5W',srixon,'ZX Mk II','18°','Miyazaki CODEX','S','50g台'),
      ...['22°','25°'].map((d,i)=>club((i+4)+'UT',srixon,'ZX Mk II Hybrid',d,'UST Mamiya ATTAS MB HY','R','75g')),
      ...irons('6I 7I 8I 9I PW',srixon,'ZXi5',null,'N.S.PRO 850GH','S'),
      ...['48°','52°','58°'].map((d,i)=>club(d,'Cleveland','RTZ',d,i?'N.S.PRO 950GH':'N.S.PRO 850GH','S')),
      club('PT','Odyssey','トリプル・トラック TEN プロトタイプ')]
  },
  'collin-morikawa': {
    period:'2026年5月4日',event:'GolfWRX 掲載',ball:'TaylorMade TP5x',
    title:'コリン・モリカワの14本｜Qi4D LSと3種類のアイアンをどう組み合わせたか',
    summary:'2026年5月4日にGolfWRXが掲載した構成です。1WはQi4D LSの8度。4番からPWまでを3種類のヘッドでつないでいます。',
    detail:'4番はP·DHY、5・6番はP7CB、7番からPWはP730。ヘッドが変わっても4番からPWのシャフトはX100で共通です。50度からはS400に切り替えています。以前のQi10 LSで測った飛距離は、今回のQi4D LSの欄には掲載していません。',
    sources:[['article','GolfWRX モリカワの5月の使用クラブ','https://golfwrx.com/777621/collin-morikawa-witb-2026-may/'],
      ['official','TaylorMade 選手紹介（モデルの照合）','https://www.taylormadegolf.com/tourplayers/collin-morikawa.html?lang=en_US']],
    clubs:[club('1W',tm,'Qi4D LS','8°','Diamana D+ Limited 60','TX'),club('3W',tm,'SIM Tour','14°','Diamana D+ Limited 80','TX'),
      club('5W',tm,'Qi4D Tour','18°','Diamana D+ Limited 80','TX'),
      ...['4I','5I','6I','7I','8I','9I','PW'].map((s,i)=>club(s,tm,i===0?'P·DHY':i<3?'P7CB':'P730',null,'Dynamic Gold Tour Issue','X100')),
      ...['50°','56°','60°'].map((d,i)=>club(d,tm,'MG5 '+['SB09','LB08','SB09'][i],d,'Dynamic Gold Tour Issue','S400')),
      club('PT',tm,'Spider Tour X')]
  },
  'shiho-kuwaki': {
    period:'2026年11月',event:'伊藤園レディス',ball:'Bridgestone TOUR B XS イエロー',
    title:'桑木志帆の伊藤園レディス優勝時の14本｜ドライバーの記録を照合',
    summary:'2026年11月の伊藤園レディス。GDOの優勝取材とブリヂストンの公式発表に基づき、1WはB-Limited BX TOUR MAXを掲載。ALBAの記録とは一部異なります。',
    detail:'GDOの11月17日付の取材では、ドライバーは9.5度。5番からPWまでは241CBで、48度と52度にBITING SPIN 2、58度にBITING SPINの試作品を入れています。\n\n一方、ALBAの11月18日付の一覧では1WがBX1LSの9度で、ウェッジの記載も異なります。今回は選手への取材内容があり、11月16日時点のメーカー公式情報ともモデルが一致するGDOの記録を採用しました。相違の理由は未確認です。',
    sources:[['article','GDO 伊藤園レディス優勝取材（11月17日）','https://news.golfdigest.co.jp/news/winnersbag/jlpga/article/197245/1/'],
      ['official','ブリヂストン公式（11月16日時点）','https://jp.golf.bridgestone/pro/member/shiho_kuwaki'],
      ['article','ALBA 伊藤園レディス（11月18日・一部相違）','https://www.alba.co.jp/tour/club-setting/lm_mbkfysm/']],
    clubs:[club('1W',bs,'B-Limited BX TOUR MAX','9.5°','Diamana BB','S','53g'),club('3W',bs,'B1ST','15°','Diamana WB','S','53g'),
      ...['19°','22°'].map((d,i)=>club((i+3)+'UT',bs,'BX2HT',d,'TENSEI 1K Hybrid 70 HY','S')),
      ...irons('5I 6I 7I 8I 9I PW',bs,'241CB',null,'N.S.PRO 850GH','S'),
      ...['48°','52°','58°'].map((d,i)=>club(d,bs,i===2?'BITING SPIN プロトタイプ':'BITING SPIN 2',d,'N.S.PRO 950GH','S')),
      club('PT','Piretti','GSS ツアーオンリー')]
  }
};
for (const [slug, report] of Object.entries(decemberReports)) {
  reports[slug] = { ...report, clubs: report.clubs.map(row => club(...row)) };
}

export function applyReport(entry) {
  const x=entry.profile, r=reports[x.slug];
  const verified=r?.checked || checked;
  if (x.slug==='karen-fujita' && !x.summary?.includes('2026年3月4日'))return entry;
  if (!r || x.summary===r.summary || [x.verified_at,x.updated_at].some(date => Date.parse(date)>=Date.parse(verified))) return entry;
  return {
    profile:{...x,season_year:r.year ?? 2026,summary:r.summary,feature_1:r.period,feature_2:r.event,feature_3:r.clubs.length+'本掲載',ball_name:r.ball,verified_at:verified},
    bagItems:r.clubs.map((club,i)=>({...club,profile_id:x.id,slot_order:i+1,source_note:r.clubNotes?.[club.spec_label] ?? (r.period+'・'+r.event)})),
    sources:r.sources.map(([source_type,source_title,source_url],i)=>({profile_id:x.id,source_type,source_title,source_url,checked_at:verified,notes:i?null:r.period+'・'+r.event}))
  };
}
export function reportArticle(row,slug) {
  const r=reports[slug];
  if (!r) return row;
  const caveat = r.year && r.year < 2026 ? 'この資料以降の使用状況は未確認です。' : '';
  const revised=(r.checked || checked).slice(0,10).split('-').map(Number);
  const links=r.sources.map(([,label,url])=>'['+label+']('+url+')').join('\n\n');
  return {...row,title:r.title,excerpt:r.summary,season_year:r.year ?? 2026,published_at:r.checked || checked,
    body:r.summary+'\n\n'+r.detail+(r.detail.includes('2026年') ? '' : caveat)+'\n\n## 番手別の構成\n\n/pros/'+slug+'\n\n## 参考資料\n\n'+links+'\n\n'+revised[0]+'年'+revised[1]+'月'+revised[2]+'日改訂。初出は'+row.published_at.slice(0,10)+'。'};
}
