// Dates refer to the original upload, not the date of play.
const video = (label, id) => [['youtube',label,'https://www.youtube.com/watch?v='+id]];
const irons = (specs,brand,model,...shaft) => specs.split(' ').map(s=>[s,brand,model,null,...shaft]);
export const videoReports = {
  'miyuki-takeuchi': {
    period:'2026年5月30日', event:'動画公開・入れ替え候補を含む', year:2026, ball:null,
    title:'竹内美雪のクラブ選び｜UTを2本にするときに加える48度',
    summary:'2026年5月30日公開の本人解説で紹介された、入れ替え候補を含む15本です。コースに合わせてUTを3本にするか、2本にして48度のOPUSを入れます。',
    detail:'3番ウッドは球をつかまえやすくするために標準のELYTEを選び、逆につかまりすぎを抑えたい5番にはトリプルダイヤを選んでいます。\n\n動画の3分13秒からはUTの本数を変える理由、5分7秒からは6番からPWまでのX FORGED MAXを紹介。どのUTを外すかは未確認です。日付は動画の公開日で、特定の大会で使った14本は未確認です。',
    sources:video('橋本龍位のりゅーちゅーぶ｜竹内美雪の本人解説（3:13から入れ替えの説明）','ASHhhN75kEc'),
    clubs:[['1W','Callaway','ELYTE トリプルダイヤモンド','10.5°'],['3W','Callaway','ELYTE','15°'],['5W','Callaway','ELYTE トリプルダイヤモンド'],
      ...[4,5,6].map(n=>[n+'UT','Callaway','APEX']),...irons('6I 7I 8I 9I PW','Callaway','X FORGED MAX'),
      ...['48°','52°','58°'].map(d=>[d,'Callaway','OPUS',d]),['PT','Odyssey','GIRAFFE-BEAM']]
  },
  'mikiya-akutsu': {
    period:'2026年2月19日', event:'動画公開・本人解説', year:2026, ball:'Titleist Pro V1x',
    title:'阿久津未来也の14本｜GT1と、5番だけに入れたT350',
    summary:'2026年2月19日公開の本人解説動画と概要欄に掲載された14本です。16.5度の3Wと21度の7Wから、23度の4番ハイブリッドにつないでいます。',
    detail:'ドライバーは10度のGT1。フェアウェイウッドにも同じVENTUS TR BLUEを挿し、重量は60g台から70g台に上がります。アイアンは5番にT350、6番から9番に620 CBを採用。46度からウェッジが4本並びます。\n\nパターは2025年のミズノオープン優勝時のデルマーから、動画で紹介したマスタフル ボタンバックに替わっています。撮影日とその後の試合での使用状況は未確認です。',
    sources:video('コアゴルフTV｜阿久津未来也の本人解説と概要欄の14本','ORWUpmHsrNk'),
    clubs:[['1W','Titleist','GT1','10°','VENTUS TR BLUE','S','60g台'],['3W','TaylorMade','Qi10 HL','16.5°','VENTUS TR BLUE','S','70g台'],
      ['7W','PING','G440 MAX','21°','VENTUS TR BLUE','S','70g台'],['4UT','PING','G440 Hybrid','23°','VENTUS HB','TX','90g台'],
      ...irons('5I','Titleist','T350','AMT TOUR WHITE','S200'),...irons('6I 7I 8I 9I','Titleist','620 CB','AMT TOUR WHITE','S200'),
      ...['46°','52°','56°','60°'].map(d=>[d,'Titleist',d==='60°'?'Vokey WedgeWorks SM9':'Vokey SM9',d,'Dynamic Gold EX','S200']),
      ['PT','Scotty Cameron','MASTERFUL BUTTONBACK プロトタイプ']]
  },
  'keegan-bradley': {
    period:'2026年6月25日',event:'動画公開・アイアンとウェッジ',year:2026,ball:'SRIXON Z-STAR DIAMOND',
    title:'キーガン・ブラッドリーのアイアン選び｜5番と6番の境目、PWだけ異なるヘッド',
    summary:'2026年6月25日公開のスリクソン公式動画で本人が紹介したバッグから、概要欄に明記されたアイアンとウェッジ計10本を掲載しています。',
    detail:'4番と5番はZXi5、6番から9番はZXi7。PWだけはZ-FORGED IIを組み合わせています。ウェッジは52度、55度、58度と3度刻み。RTZのソールは52度と55度がMID、58度がLOWです。撮影日や大会での採用は未確認です。ウッドとパターは今回の明細に含まれていません。',
    sources:video('Srixon Golf公式｜Keegan Bradley 本人出演・概要欄に番手別明細','jzPnun2mLqo'),
    clubs:[...irons('4I 5I','SRIXON','ZXi5'),...irons('6I 7I 8I 9I','SRIXON','ZXi7'),['PW','SRIXON','Z-FORGED II'],
      ...['52°','55°','58°'].map(d=>[d,'Cleveland',d==='58°'?'RTZ LOW':'RTZ MID',d])]
  }
};

// Keep dated observations separate from the historical full set.
export const videoNotes = {
  'konosuke-nakazato': ['2022年11月27日','堀川未来夢チャンネル','Cz4DFJmFKQs',368,
    '5番から9番はキャロウェイのAPEX。続く6分33秒からはJAWSウェッジ4本（46度・52度・56度・60度）を紹介しています。'],
  'shunya-takeyasu': ['2021年8月21日','堀川未来夢チャンネル','MwNYQk5Kj-I',334,
    'PWの下に52度と58度のウェッジを入れています。2026年7月の切り抜きも、元の映像は2021年のものです。'],
  'nanoko-hayashi': ['2025年4月25日','本間ゴルフ公式・林菜乃子と金澤志奈の対談','xTi7nIbTGCE',185,
    '林選手はドライバーの下に4Wと7Wを入れています。16.5度の4Wは、ティーショットで刻むときも、球を高く上げてグリーンを狙うときも使いやすいと話しています。'],
  'kanazawa-shina': ['2025年4月25日','本間ゴルフ公式・林菜乃子と金澤志奈の対談','xTi7nIbTGCE',105,
    '金澤選手は、試合で使うアイアンは7番からで、長い距離にはウッドやユーティリティを多く入れると説明しています。']
};
export function videoNote(slug) {
  const note = videoNotes[slug];
  if (!note) return null;
  const [date,channel,id,seconds,description] = note;
  return {title:channel+'（'+date+'公開）',url:'https://www.youtube.com/watch?v='+id+'&t='+seconds+'s',
    text:date+'公開の本人解説では、'+description.replace(/^林選手は|^金澤選手は、/,'')};
}
