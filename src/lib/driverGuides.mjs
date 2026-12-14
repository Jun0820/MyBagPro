import records from '../data/g440-2026.json' with { type: 'json' };

import added from '../data/driver-comparisons-2026.json' with { type: 'json' };

const ping = [
  { slug:'g440-2026', model:'', label:'3モデル比較',
    title:'PING G440の使用プロ12人を比較｜LST・MAX・Kのロフトとシャフト【2026年】',
    description:'12人のうち9°が7人、10.5°が4人、7.5°が1人。3モデルすべてに9°と10.5°の記録があります。',
    note:'9°の中でも、鈴木愛のシャフトは50g台のR、ビクトル・ホブランは73gのTXです。同じG440 Kでロフトも同じですが、シャフトの重さと硬さまで見ると違いが分かります。' },
  { slug:'g440-lst', model:'G440 LST', label:'LST',
    title:'PING G440 LSTの使用プロ5人｜9°と10.5°のシャフト比較【2026年】',
    description:'金谷拓実、蝉川泰果、宮田成華は9°。細野勇策と永野竜太郎は10.5°の記録です。',
    note:'宮田成華は9°に50g台のTour AD VFを合わせ、ホンダLPGAでは13°のミニドライバーも入れています。1Wの次に何を使うかも番手表で確認できます。' },
  { slug:'g440-max', model:'G440 MAX', label:'MAX',
    title:'PING G440 MAXの使用プロ3人｜桂川有人・平岡瑠依・金子駆大のロフト【2026年】',
    description:'桂川有人と平岡瑠依は9°、金子駆大は10.5°。金子の記録は東建ホームメイトカップの練習日に撮影されたものです。',
    note:'桂川と金子のシャフトはいずれも60g台。桂川はDiamana D-LIMITEDのTX、金子はVENTUS TR BLUEのXです。平岡のシャフトはメーカー資料では確認できません。' },
  { slug:'g440-k', model:'G440 K', label:'K',
    title:'PING G440 Kの使用プロ4人｜鈴木愛・リディア・コーらのシャフト比較【2026年】',
    description:'リディア・コーは7.5°、鈴木愛とビクトル・ホブランは9°、大出瑞月は10.5°。4人の記録でロフトは3種類です。',
    note:'リディア・コーとホブランはどちらもDiamana WB。記載重量は43gと73gで30gの差があり、硬さもSとTXに分かれます。購入候補を探すときはモデル名の後の数字も確認してください。' },
];

const qi = [
  {slug:'qi4d-2026',model:'',label:'2モデル比較',
    title:'Qi4DとQi4D LSの使用プロ6人を比較｜ロフトとシャフト【2026年】',
    description:'標準モデルとLSを各3人ずつ比較しました。9°と10.5°の両方がどちらのモデルにも登場します。',
    note:'久常涼と中島啓太はともにLSの10.5°で70g台のX。久常は24 VENTUS RED、中島はTour AD FIです。重量帯と硬さをそろえてもシャフトの銘柄には違いが出ています。'},
  {slug:'qi4d',model:'Qi4D',label:'標準モデル',
    title:'Qi4Dドライバーの使用プロ｜マキロイ・穴井詩・クラークの3人を比較【2026年】',
    description:'マキロイと穴井詩は9°、クラークは10.5°。マキロイのマスターズ優勝時の設定は8°です。',
    note:'マキロイのクラブを参考にするときは、ヘッドに記された9°とスリーブで調整した8°を区別しましょう。シャフトはVentus Black 6X。穴井詩は同じ9°のヘッドにSPEEDER NX GOLDの50g台、Sを合わせています。'},
  {slug:'qi4d-ls',model:'Qi4D LS',label:'LS',
    title:'Qi4D LSの使用プロ｜久常涼・中島啓太・フリートウッドのシャフト【2026年】',
    description:'フリートウッドは9°、久常涼と中島啓太は10.5°。3人のシャフトはすべてXでした。',
    note:'フリートウッドは60g台のVENTUS TR、久常と中島は70g台。3人の「X」という表示だけでは重量帯の違いが分からないため、試打候補を選ぶ際はシャフト名と重量も見比べてください。'},
];
const quantum = [
  {slug:'quantum-2026',model:'',label:'2モデル比較',
    title:'QUANTUM トリプルダイヤモンドとMAXの使用プロ11人を比較【2026年】',
    description:'◆◆◆は4人中3人が10.5°、◆◆◆ MAXは7人中6人が9°でした。MAX FASTは集計に含めていません。',
    note:'ダイキンオーキッドレディスで神谷そらと政田夢乃は◆◆◆、堀琴音は◆◆◆ MAXを使用。3人とも10.5°、シャフトは50g台ですが、硬さはそれぞれX、R、Sです。'},
  {slug:'quantum-triple-diamond',model:'QUANTUM ◆◆◆',label:'◆◆◆',
    title:'QUANTUM トリプルダイヤモンドの使用プロ4人｜石川遼・河本力らの仕様【2026年】',
    description:'石川遼は9°、河本力・神谷そら・政田夢乃は10.5°。4人のシャフトは50g台と60g台に分かれました。',
    note:'河本力はVENTUS BLACKの60g台TX、神谷そらは24 VENTUS BLACKの50g台X。どちらも同じ10.5°です。シャフト名の年式表記まで見比べてみてください。'},
  {slug:'quantum-triple-diamond-max',model:'QUANTUM ◆◆◆ MAX',label:'◆◆◆ MAX',
    title:'QUANTUM トリプルダイヤモンド MAXの使用プロ7人｜河本結・西村優菜らのシャフト【2026年】',
    description:'9°が6人、10.5°が1人。河本結と荒木優奈はともに9°にSPEEDER NX GOLDの50g台、Sを組み合わせています。',
    note:'西村優菜と吉田鈴はともに9°でSPEEDER NX VIOLETのS。西村は50g台、吉田は40g台です。商品名の「◆◆◆」と「MAX」の両方を確認してから重量帯を比べてください。'},
];

function series(family,guides,cohort) {
  const method = '2026年12月14日集計。MyBagProの2026年番手表から、取材大会または資料日とドライバーのモデル・ロフトを出典で照合した'+family+'の'+cohort.length+'人が対象です。練習日を含め、1人1件で集計。表のロフトは資料の表記値で、調整値を確認できた場合は併記しています。ツアー全体の使用率や現在の使用を示すものではありません。';
  return guides.map(g=>({...g,family,method,path:'/clubs/drivers/'+g.slug,
    rows:cohort.filter(r=>!g.model || r.model===g.model)}));
}
const models = [
  ...series('PING G440',ping,records),
  ...series('TaylorMade Qi4D',qi,added.filter(r=>r.model.startsWith('Qi4D'))),
  ...series('Callaway QUANTUM',quantum,added.filter(r=>r.model.startsWith('QUANTUM'))),
];
export const driverSeries = models.filter(g=>!g.model);
export const loftLabel = r => r.loftText ?? (r.adjusted == null ? r.loft+'°' : r.loft+'°（調整後'+r.adjusted+'°）');

import daikin from '../data/daikin-drivers-2026.json' with { type: 'json' };
export const tournament = {
  slug:'daikin-2026',path:'/clubs/drivers/daikin-2026',family:'ダイキンオーキッドレディス',label:'女子プロ14人',model:'',
  title:'女子プロ14人のドライバー比較｜50g台のシャフトと硬さ【2026年ダイキンオーキッドレディス】',
  description:'同じ大会で取材された14人のドライバーは全員が50g台のシャフト。硬さはSが11人、Rが2人、Xが1人でした。ロフトの表記は9°が8人、9°＋が2人、10.5°が4人です。',
  note:'政田夢乃と神谷そらは同じQUANTUM ◆◆◆の10.5°。政田は24 VENTUS BLUEのR、神谷は24 VENTUS BLACKのXです。試打では同じヘッドでも、重さに加えてシャフトの型名と硬さを変えて比べてみてください。',
  method:'2026年12月14日集計。MyBagPro掲載選手のうち、2026年ダイキンオーキッドレディスのGDO取材で1Wのモデル・ロフト・シャフトの重量と硬さを照合できた14人を1人1件で集計。小祝さくらは練習日撮影の15本に含まれる1Wです。資料の50g台表記12人と、53g・55gの各1人を同じ重量帯に含めました。9°＋は9°と分け、調整量は推定していません。硬さは資料の記号で、銘柄間で同じ硬さとは限りません。出場者全員やツアー全体の使用率、現在の使用を示すものではありません。',
  rows:daikin.map(r=>({...r,source:'GDO',when:'ダイキンオーキッドレディス'+(r.practice?'・練習日':''),shaft:[r.shaftName,r.weight,r.flex].join(' ')})),
};

export function filterDaikin(loft='',flex='') {
  return tournament.rows.filter(r=>(!loft || r.loftText===loft) && (!flex || r.flex===flex));
}

// A player may appear in both a head comparison and a tournament report.
// Use one GDO observation per player, preferring the tournament's original loft notation.
const shaftPool = new Map([...driverSeries,tournament].flatMap(g=>g.rows)
  .filter(r=>r.source==='GDO').map(r=>[r.slug,r]));
export const shaftGuides = [
  {slug:'ventus-2026',label:'VENTUS',
   title:'VENTUS（ベンタス）使用プロ10人｜24・TR・色別の重量と硬さ【2026年】',
   description:'ドライバー用のVENTUSを比較した10人のうち、50g台は4人、60g台は5人、70g台は1人。銘柄の「24」「TR」は取材資料の表記を残しました。',
   note:'神谷そらと河本力はどちらもQUANTUM ◆◆◆の10.5°。神谷は24 VENTUS BLACKの50g台X、河本はVENTUS BLACKの60g台TXです。BLACKの文字だけで同じ仕様と判断せず、世代の記載と重量も確認してください。TRだけの表記から色は推定していません。'},
  {slug:'speeder-nx-2026',label:'SPEEDER NX',
   title:'SPEEDER NX（スピーダーNX）使用プロ8人｜GOLD・VIOLET・GREEN・BLACKの比較【2026年】',
   description:'8人とも硬さはS。GOLDが4人、VIOLETが2人、GREENとBLACKが各1人でした。重量は40g台が1人、50g台が7人です。',
   note:'吉田鈴と西村優菜はどちらもQUANTUM ◆◆◆ MAXの9°にVIOLETのSを組み合わせています。吉田は40g台、西村は50g台。購入候補の表記で見落としやすい違いは重量帯です。'},
  {slug:'diamana-2026',label:'Diamana',
   title:'Diamana（ディアマナ）使用プロ4人｜WB・Stinger・D-LIMITEDの重量比較【2026年】',
   description:'4人のドライバーを比較すると、WBは43gと73g、Stingerは53g、D-LIMITEDは60g台。個別のグラム表記と重量帯を分けて掲載しています。',
   note:'同じG440 KにWBを挿した2人でも、リディア・コーは43gのS、ホブランは73gのTX。ヘッドのロフトも7.5°と9°で異なります。試打でシャフトの差を見たいときは、ヘッドとロフトをそろえて比べましょう。'},
].map(g=>{
  const rows = [...shaftPool.values()].filter(r=>r.shaft.includes(g.label)).map(r=>{
    const [,shaftName,weight,flex] = r.shaft.match(/^(.+) (\d+g台?) (R|S|X|TX)$/);
    return {...r,shaftName,weight,flex,band:Math.floor(parseInt(weight,10)/10)*10+'g台'};
  }).sort((a,b)=>a.band.localeCompare(b.band)||a.shaft.localeCompare(b.shaft));
  return {...g,rows,model:'',family:'ドライバー用シャフト',path:'/clubs/drivers/'+g.slug,
    method:'2026年12月14日集計。MyBagProのG440・Qi4D・QUANTUMの比較とダイキンオーキッドレディスの記録から、GDOの2026年取材で1Wの'+g.label+'の型名・重量・硬さがそろった'+rows.length+'人を抽出。練習日を含め1人1件、重複時は大会別の表記を優先。絞り込みでは43gを40g台のように分類し、個別欄には元の表記を残しています。硬さの記号は製品間の性能の一致を意味しません。ツアー全体の使用率や現在の使用を示すものではありません。'};
});
export const driverGuides = [...models,tournament,...shaftGuides];
