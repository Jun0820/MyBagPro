// Only use these headlines for the reviewed source editions.
const editions = {
  'kokone-yoshimoto': ['2026年6月21日のダンロップ公式一覧', '7Wまでゼクシオ14、アイアンは8番から',
    'ダンロップ公式の2026年6月21日版では、ゼクシオ14の3W・5W・7Wからハイブリッドを経て、8番からゼクシオ14＋です。通常とレディスのH6は両方掲載されていますが、同時使用は未確認です。パターは公式一覧に記載がありません。'],
  'karen-fujita': ['2026年6月21日のPING公式', 'G440 LSTと20°・23°のUT',
    'PING公式の2026年6月21日版では、1WはG440 LST（9°）、3WはG430 MAX。G440の3U（20°）と4U（23°）の次はi240の5番です。パターはSCOTTSDALE OSLO 3。ウェッジはこの日の公式一覧に記載がありません。'],
  'katsumasa-miyamoto': ['2026年9月24日のブリヂストン公式一覧','BX2HT試作と200CB＋の番手構成',
    'ブリヂストン公式の2026年9月24日版では、ドライバーはBX2HTの試作品です。200CB＋は4番からPWまでの7本。ウェッジは52°と58°で、ロフト差は6°です。公式一覧にないFWやパターは掲載していません。'],
  'riki-kawamoto': ['東建ホームメイトカップ時点で確認できた河本 力','ミニドライバーとパターは何を使用？',
    '2026年の東建ホームメイトカップでGDOが取材した14本。QUANTUM ◆◆◆（10.5°）とELYTE MINI（13.5°）を併用し、次は18°の3UT。パターはオデッセイ DAMASCUS MILLED #7 CHです。']
};
export function profileHighlight(slug,year,summary){
  const edition=editions[slug];
  if(year!==2026 || !edition || !summary?.startsWith(edition[0]))return;
  return {suffix:edition[1],text:edition[2]};
}
export function bagLink(article,slug){
  return Object.hasOwn(editions,slug) && article===slug+'-2026-setting-update';
}
