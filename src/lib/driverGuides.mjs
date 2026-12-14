import records from '../data/g440-2026.json' with { type: 'json' };

const guides = [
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

export const driverGuides = guides.map(g => ({
  ...g, path:'/clubs/drivers/'+g.slug,
  rows:records.filter(r=>!g.model || r.model===g.model),
}));
export const method = '2026年12月14日集計。MyBagProの2026年番手表から、取材大会または資料日と1Wのモデル・ロフトを出典で照合した12人を選び、1人1件で集計しました。練習日を含みます。フェアウェイウッド、別モデル、出典リンクが開けない例、資料間で型名が食い違う例は除外しました。ツアー全体の使用率や現在の使用を示すものではありません。';
