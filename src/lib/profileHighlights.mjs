import {clubLabel} from './equipmentDisplay.mjs';
// Only use these headlines for the reviewed source editions.
import {december18} from './december18.mjs';
const editions = {
  'ayumi-tokunaga':['2026年11月の山口周南レディースカップ優勝時の徳永歩','初優勝のG440 LSTとBLUEPRINT S・Tの使い分け',
    'ステップ・アップ・ツアーでプロ初優勝したときの1WはG440 LSTの9°。アイアンは6・7番がBLUEPRINT S、8番からPWがBLUEPRINT Tです。ウェッジは48°、52°、58°と並びます。'],
  'shua-matsubara':['2026年9月30日公開の本人取材時の松原柊亜','G440 MAXを9°に戻した理由と4Wの構成',
    '春先にドライバーの調子を崩し、ツアー担当と相談してG440 MAXのロフトを7.5°から9°に戻しました。FWは4Wだけで、3U・4Uの次はi230の5番。46°から58°まで4°刻みでウェッジを入れています。'],
  'monami-tamura':['2026年6月21日時点の田村萌来美','G440 KとG440 MAXの番手、i240は6番から',
    'ドライバーはG440 Kの9°、3Wと5WはG440 MAX。23°と26°のハイブリッドから、i240の6番につなぎます。パターはPING 2021のDS 72です。'],
  'reina-maeda':['2026年6月21日時点の前田羚菜','G440の6Uと6番アイアンを併用、8番からBLUEPRINT S',
    'FWはG440 LSTの5Wだけ。ハイブリッドを23°、26°、30°と3本入れ、6Uの次にi240の6番を入れています。7番までがi240で、8番からPWがBLUEPRINT Sです。'],
  'misaki-miyazawa':['2026年6月21日時点の宮澤美咲','G440 LSTとハイブリッド3本、i240の番手',
    'G440 MAXの3W・5Wと、G440の3U・4U・5Uを併用。ハイブリッドは20°から3°刻みです。6番からPWはi240で、PWの下は50°と56°の2本に絞っています。'],
  'cocoro-nakamura':['2026年4月10日時点の中村心','ゼクシオ14＋の1W・3W・5WとZXi5の構成',
    'ゼクシオ14＋の1Wは9°。3W・5Wも同じシリーズで、4Uはスリクソン ZXi、5番からPWはZXi5です。パターは公式一覧に記載がないため、表には含めていません。'],
  'ko-kurabayashi':['2026年資生堂・JALレディス優勝時の倉林紅','初優勝のEZONE GT 425とデルモンテ7',
    '1WはEZONE GT 425の10.5°にREXIS KAIZA-MのS。今大会から替えたFWは15°と18°で、次は22°の4Uです。ルーキー初優勝の一戦で本人が最も活躍したと語ったのは、パターのデルモンテ7でした。'],
  'ryo-katsumata':['2026年ゴルフ日本シリーズJTカップ優勝時の勝俣陵','JTカップ優勝のGTS2とSM11の4本構成',
    '1WはGTS2の10°。最終戦を前にVENTUS BLUEを7Xから6Xに変更しました。4番はT250、5〜9番はT100。セットのPWを入れず、46°から60°までをボーケイSM11でそろえています。'],
  'kosuke-sunagawa':['2026年Shinhan Donghae Open優勝時の砂川公佑','初優勝のQi4D Coreと200CB＋の番手',
    '1WはQi4D Core（10.5°）にSPEEDER NX GOLD 60（S）を装着。5WはSPEEDER NX GREEN 70（X）です。ブリヂストン公式は5番がBX2HT、6番〜PWが200CB＋です。GDOは200CB＋の5番も挙げていますが、両資料で確認できる13本を表に載せました。'],
  'jj-spaun':['2026年ダンロップフェニックス優勝時のJ.J.スポーン','日本初優勝のGTS3とQi10の7W',
    'ダンロップフェニックスではGT3からGTS3に変更し、24 VENTUS BLACK 6（X）を装着。Qi10の3WはDiamana PD 70（TX）、7WはDiamana PD 80（TX）です。4番だけZXi5、5番からPWはZXi7を入れました。アイアンとZ-STAR ダイヤモンドは2027年モデルです。'],
  'nagai-kana':['2026年10月2日公開のALBA取材に基づく永井花奈','Qi4D LSのシャフトとスパイダーの特注仕様',
    '1WはQi4D LSの9°にATTAS RX PURE BLUE 5のR。パターはSpider TOUR Vで、赤いサイトラインと黒いインサートが特徴です。10月公開の取材にある14本を掲載しています。'],
  'mei-fukuda':['2026年ゴルフ5レディスでGDOが取材した福田萌維','初優勝のGTS2とT250・T150の組み合わせ',
    'ゴルフ5レディスでツアー初優勝を飾った福田萌維。1WのGTS2（9°）と3WにはTour AD UB 6（S）、18°と21°のUTにはTour AD HY 75（S）を装着。アイアンは5〜7番がT250、8番〜PWがT150で、どちらも2025年モデルです。'],
  'reina-kato':['2026年大東建託・いい部屋ネットレディス優勝時の加藤麗奈','優勝時のBX1LSと241CB、ウェッジ3本',
    'ドライバーはブリヂストン BX1LSの9°。BX1STは3W・5Wと4U・5Uに使い、6番からPWは241CB。ウェッジはBITING SPINの48°・52°・58°です。'],
  'tiger-woods':['2026年12月のヒーローワールドチャレンジでの使用候補','復帰戦のQi35 LSとP770・P7TW',
    '12月の復帰戦で報じられた1WはQi35 LS、5WはM3。3番アイアンはP770、4番からPWはP7TWとみられます。3WはGolfWRXとGDOで型名が異なり、表では未確定としています。'],
  'wakimoto-hana':['2026年10月20日公開のALBA取材の14本','G440 MAXとUT3本、パターはサークルT',
    '10月のALBA取材では、1WはG440 MAX（9°）にSPEEDER NX GOLD 50のS。4U・5UはG425、6UはG440で、22°・26°・30°と並びます。パターはニューポート2 サークルTです。'],
  'akira-yamaji':['2026年Vポイント×SMBCレディスでGDOが取材','Qi4D LSのロフトとパターの変更',
    '春のQi4D LSは9°、パターはSpider ZT。10月のALBA取材では同じQi4D LSの10.5°とSpider TOUR X X1を使用。以下は春の14本です。'],
  'max-homa':['2026年マスターズ。1Wはコブラ OPTM X','DS-Adapt Xの調整値とQi10の7W',
    '2025年9月の取材では、コブラ DS-Adapt Xの1Wは10.5°を9.6°に、3Wは15°を15.6°に調整。7WはQi10（21°）です。2026年マスターズの1Wは別の記録です。'],
  'scottie-scheffler': ['スコッティ・シェフラーの2026年クラブセッティングを、優勝時WITB','Qi10の1WとQi4Dの7W、パターはSpider Tour X',
    '2026年1月のアメリカン・エキスプレス優勝時は、Qi10の1W（8°）と3W（15°）にQi4Dの7W（21°）を組み合わせています。4番はスリクソン ZU85、5番からPWはP7TW。表のキャリーは別資料の目安で、この大会の実測値ではありません。'],
  'ai-suzuki': ['GDOの2026年ダイキンオーキッドレディス取材で確認できた鈴木愛','G440 Kと3W・5Wの使い分け',
    'ダイキンオーキッドレディスでの1WはG440 K（9°）。3WはG440 LST（15°）、5WはG440 MAX（19°）です。次は22°と26°のUTで、アイアンは6番から。パターはスコッツデールテック ALLY BLUE ONSETです。'],
  'nelly-korda': ['2026年12月21日公開のテーラーメイド年間総括','パターはNK Proto、1WはQi4D',
    '2026年12月の公式一覧でネリー・コルダのパターはNK Proto。Qi4D（10.5°）にはTour AD FI 6（S）を装着しています。ステルス2の7Wは21°で、5番はP770、6番からPWはP7CBです。'],
  'nozomi-uetake': ['2026年4月29日・NTTドコモビジネスレディス練習日。タイトリスト GTS2','14本の内訳と2026年のGTS2',
    '2026年4月の練習日にはGTS2（10°）とディアマナ WB 63（S）を確認。下の14本は2023年ダイキンオーキッドレディスの記録です。当時の1Wはヤマハ RMX 120（9.5°）、3Wと5WはRMXです。'],
  'kokone-yoshimoto': ['2026年6月21日のダンロップ公式一覧', '7Wまでゼクシオ14、アイアンは8番から',
    'ダンロップ公式の2026年6月21日版では、ゼクシオ14の3W・5W・7Wからハイブリッドを経て、8番からゼクシオ14＋です。通常とレディスのH6は両方掲載されていますが、同時使用は未確認です。パターは公式一覧に記載がありません。'],
  'karen-fujita': ['2026年6月21日のPING公式', 'G440 LSTと20°・23°のUT',
    'PING公式の2026年6月21日版では、1WはG440 LST（9°）、3WはG430 MAX。G440の3U（20°）と4U（23°）の次はi240の5番です。パターはSCOTTSDALE OSLO 3。ウェッジはこの日の公式一覧に記載がありません。'],
  'katsumasa-miyamoto': ['2026年11月30日のブリヂストン公式一覧','BX2HT試作と200CB＋の番手構成',
    'ブリヂストン公式の2026年11月30日版では、ドライバーはBX2HTの試作品です。200CB＋は4番からPWまでの7本。ウェッジは52°と58°で、ロフト差は6°です。公式一覧にないFWやパターは掲載していません。'],
  'riki-kawamoto': ['東建ホームメイトカップ時点で確認できた河本 力','ミニドライバーとパターは何を使用？',
    '2026年の東建ホームメイトカップでGDOが取材した14本。QUANTUM ◆◆◆（10.5°）とELYTE MINI（13.5°）を併用し、次は18°の3UT。パターはオデッセイ DAMASCUS MILLED #7 CHです。']
};
export function profileHighlight(slug,year,summary){
  if(slug==='scottie-scheffler' && year===2026 && summary?.startsWith('2026年12月のヒーローワールドチャレンジ優勝時'))return {
    suffix:'Qi4Dの1WとZU85の3番・4番',
    text:'2026年12月のヒーローワールドチャレンジ優勝時は、Qi4Dのドライバーを7.8°、Qi10の3Wを13.5°に調整。3番と4番はスリクソン ZU85、5番からPWはP7TWです。パターはSpider Tour Xを使用しました。'};
  const d=december18[slug];
  if(d && year===d.year && summary===d.summary)return {suffix:d.suffix,text:d.text};
  const edition=editions[slug];
  if(year!==(slug==='nozomi-uetake'?2023:slug==='max-homa'?2025:2026) || !edition || !summary?.startsWith(edition[0]))return;
  return {suffix:edition[1],text:edition[2]};
}
export function bagLink(article,slug){
  return (Object.hasOwn(editions,slug)||Object.hasOwn(december18,slug)) && article===slug+'-2026-setting-update';
}

// Use the same title for the initial HTML, the detail component and route changes.
export function playerSeo({slug,name,seasonYear,summary,clubs}) {
  const highlight=profileHighlight(slug,seasonYear,summary);
  const description=highlight ? name+'のクラブセッティング。'+highlight.text : summary || '使用クラブ確認中';
  if (!clubs.length) return {title:name+' プロフィール',description};
  const year=seasonYear ? ' '+seasonYear+'年' : '';
  let suffix=highlight?.suffix;
  if(!suffix && seasonYear && !/推定|媒体間で相違|候補|型番未確認|1W未確認/.test(summary)){
    const drivers=clubs.filter(c=>c.category==='Driver' && ['','1W'].includes(c.specLabel??c.spec_label??''));
    if(drivers.length===1){
      const label=clubLabel(drivers[0]);
      if(label.model && !/mini|ミニ|不明|未確認|非公表|相違|調査中|^[-ー]$/i.test(label.full)){
        suffix='1Wは'+label.full;
        if(slug==='hideki-matsuyama' && label.model==='ZXi RKT LS' && clubs.length===14 && summary.startsWith('2026年11月のダンロップフェニックス初日'))suffix='ZXi RKT LSとZXi MBの14本';
        if(slug==='aoki-serena' && summary.includes('開幕戦では9W'))suffix='開幕戦の9Wと3本のUT';
      }
    }
  }
  return {title:name+' クラブセッティング'+year+'｜'+(suffix||'掲載クラブと出典'),description};
}
