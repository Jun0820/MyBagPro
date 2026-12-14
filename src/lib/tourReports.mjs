const irons = (labels,brand,model,...shaft) => labels.split(' ').map(s=>[s,brand,model,null,...shaft]);
const wedges = (lofts,brand,model,...shaft) => lofts.map(d=>[d+'°',brand,model,d+'°',...shaft]);
export const tourReports = {
  'haruka-amamoto': {
    year:2026,period:'2026年2月21日',event:'ALBA記事公開・開幕前',ball:'Titleist Pro V1',
    title:'天本ハルカの14本｜新しいQUANTUMと10年前に発売されたXR 16',
    summary:'2026年2月の開幕前取材で紹介された14本です。1WはQUANTUM トリプルダイヤモンド MAXに替え、3Wは2016年発売のXR 16を使い続けています。',
    detail:'右に打ち出してドローをかける天本選手は、1Wでは球のつかまりを重視しています。地面からも打つ3Wで気に入っているのは、構えたときの顔と球の上がりやすさ。15度の3Wから先は23度と26度のUTを経て、5番アイアンにつなげています。',
    sources:[['article','ALBA Net 天本ハルカの開幕前取材と14本の明細','https://www.alba.co.jp/articles/category/gear/post/jbbztzagy/']],
    clubs:[['1W','Callaway','QUANTUM トリプルダイヤモンド MAX','9°','Diamana RB 43','SR'],
      ['3W','Callaway','XR 16','15°','TOUR AD UB-4','S'],['5UT','Callaway','MAVRIK','23°','TOUR AD U-55','S'],['6UT','Callaway','MAVRIK','26°','TOUR AD U-55','S'],
      ...irons('5I 6I 7I 8I 9I PW','Bridgestone','TOUR B X-CB','TOUR AD 65','S'),
      ...wedges([50,54,58],'Callaway','OPUS SP','N.S.PRO 950GH'),['PT','Scotty Cameron','プロトタイプ']]
  },
  'joaquin-niemann': {
    year:2026,period:'2026年',event:'LIV Golf 韓国大会',ball:'Titleist Pro V1x（2025年モデル）',
    title:'ホアキン・ニーマンの韓国大会優勝時の14本｜7Wと26度のハイブリッド',
    summary:'2026年のLIV Golf韓国大会で優勝したときの14本です。ドライバーはG440 LSTの10.5度。3Wと7Wには同じTOUR AD DI 8Xを挿しています。',
    detail:'20.5度の7Wと5番アイアンの間には26度のハイブリッドが入ります。ツアー公式ではこのクラブをG430 Maxと表記しており、番手の数字は公表していません。5番からPW、さらに3本のウェッジまでシャフトはProject Xの6.5です。',
    sources:[['official','LIV Golf公式 韓国大会の優勝バッグ（World Tour Survey）','https://www.livgolf.com/news/equipment-whats-in-the-bag-joaquin-niemann-liv-golf-korea-2026']],
    clubs:[['1W','PING','G440 LST','10.5°','Graphite Design DI-6 Black','X'],['3W','PING','G440 MAX','15°','TOUR AD DI 8','X'],['7W','PING','G425','20.5°','TOUR AD DI 8','X'],
      ['UT','PING','G430 Max（ツアー表記）','26°','TOUR AD DI-95','X'],...irons('5I 6I 7I 8I 9I PW','PING','Blueprint S','Project X','6.5'),
      ...wedges([52,56,60],'PING','s159','Project X','6.5'),['PT','PING','PLD DS72']]
  },
  'thomas-detry': {
    year:2026,period:'2026年',event:'LIV Golf シンガポール大会',ball:'Callaway Chrome Tour',
    title:'トーマス・デトリーのシンガポール大会の13本と、メキシコ大会で加えたPW',
    summary:'2026年のシンガポール大会でLIV Golfが公表した13本です。4番はAPEX PRO、5〜9番はAPEX MB。後のメキシコ大会ではAPEX MBのPWを追加しています。',
    detail:'3Wは16.5度、7Wは21度。ヘッドはPARADYM Ai SMOKEとELYTEに分かれますが、シャフトはどちらもTENSEI 1K Pro White 80 TXです。シンガポール大会の公式明細は9番の次が50度です。実際に13本でプレーしたかは確認できないため、一覧は公表分に限っています。',
    sources:[['official','LIV Golf公式 シンガポール大会の明細','https://www.livgolf.com/4aces-gc/news/whats-in-bag-equipment-thomas-detry-aramco-liv-golf-singapore-2026'],['official','LIV Golf公式 メキシコ大会での変更記録','https://www.livgolf.com/news/equipment-changes-for-liv-golf-mexico-city-2026']],
    clubs:[['1W','Callaway','QUANTUM トリプルダイヤモンド','9°','TENSEI 1K Pro White 70','TX'],
      ['3W','Callaway','PARADYM Ai SMOKE トリプルダイヤモンド','16.5°','TENSEI 1K Pro White 80','TX'],['7W','Callaway','ELYTE トリプルダイヤモンド','21°','TENSEI 1K Pro White 80','TX'],
      ...irons('4I','Callaway','APEX PRO','Project X','6.5'),...irons('5I 6I 7I 8I 9I','Callaway','APEX MB','Project X','6.5'),
      ...wedges([50,54,60],'Callaway','OPUS SP'),['PT','Odyssey','O-Works #7']]
  },
  'yosuke-tsukada': {
    year:2026,period:'2026年4月9日',event:'ダンロップ公式',ball:'SRIXON Z-STAR XV',
    title:'塚田よおすけの使用クラブ｜3番だけZXi5、4番からPWはZXi7',
    summary:'ダンロップが2026年4月9日時点で公表した12本です。ドライバーはZXi LSの9度。ウェッジは50度、56度、60度です。',
    detail:'2025年12月にALBAが紹介したドライバーは8度、中央のウェッジは55度でした。今回の公式記録ではそれぞれ9度、56度です。ウェッジの型番、ウッドのうちドライバー以外の番手、パター、シャフトは今回の公表範囲に含まれません。',
    sources:[['official','ダンロップ公式 塚田よおすけの使用ギア','https://sports.dunlop.co.jp/golf/players/detail/yosuke_tsukada.html'],['article','ALBA Net 2025年12月の比較資料','https://www.alba.co.jp/articles/category/gear/post/t2wkl6s4y2/']],
    clubs:[['1W','SRIXON','ZXi LS','9°'],...irons('3I','SRIXON','ZXi5'),...irons('4I 5I 6I 7I 8I 9I PW','SRIXON','ZXi7'),...wedges([50,56,60],'Cleveland','ウェッジ（型番未公表）')]
  },
  'celine-boutier': {
    year:2026,period:'2026年9月',event:'ソルハイムカップ・1W記録に相違あり',ball:'Titleist Pro V1x',
    title:'セリーヌ・ブティエのソルハイムカップ｜19度から3度刻みのハイブリッド',
    summary:'2026年9月のソルハイムカップでToday’s Golferが報じた14本です。ティーショット用のクラブは媒体によって記録が異なります。',
    detail:'19度はBlack Ops、22度はGEN6、25度はGEN5。3本のハイブリッドを異なる世代から選んでいます。アイアンは6番から9番が0311 P GEN4、PWは0311 T GEN4です。\n\nToday’s Golferは11度のSecret Weapon、Golf MonthlyはLightning Tourと報じました。ここでは全番手を掲載した前者に沿って記載しています。5月のPXG公式発表でもSecret Weaponを確認できますが、9月の実戦でどちらを使ったかは未確定です。',
    sources:[['article','Today’s Golfer ソルハイムカップ全選手の明細（Yahoo Sports掲載）','https://sports.yahoo.com/articles/solheim-cup-2026-whats-bag-175406116.html'],['article','Golf Monthly 同大会のドライバー一覧（異なる記録）','https://www.golfmonthly.com/news/what-driver-every-player-is-using-at-the-2026-solheim-cup'],['official','PXG公式 5月のショップライト優勝時の記録','https://www.pxg.com/blogs/the-range/pxg-tour-professional-celine-boutier-wins-the-shoprite-lpga-classic']],
    clubs:[['Mini','PXG','Secret Weapon（媒体間で相違）','11°'],['FW','PING','G425 LST','14.5°'],['UT 19°','PXG','0311 Black Ops','19°'],['UT 22°','PXG','0311 GEN6','22°'],['UT 25°','PXG','0311 GEN5','25°'],
      ...irons('6I 7I 8I 9I','PXG','0311 P GEN4'),['PW','PXG','0311 T GEN4'],...wedges([52,56],'PXG','0311 Sugar Daddy Milled III S'),['60°','PXG','0311 Sugar Daddy Milled','60°'],['PT','Scotty Cameron','Phantom 9R']]
  }
};
