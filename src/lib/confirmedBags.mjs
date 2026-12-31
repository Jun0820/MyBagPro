const decemberSource='https://www.taylormadegolf.com/clubhouse/1932245-five-team-taylormade-athletes-earn-player-of-the-year-honors-in-2026.html?lang=en_US';
const nellySource='https://www.taylormadegolf.com/clubhouse/1802821-nelly-charley-esther-julia-witb-usa-europe.html?lang=en_US';
const checked='2026-12-31T14:09:00Z';

// Build a single dated list. No shafts, distances or extra clubs from the April interview.
export function decemberKorda({profile:p}){
  const profile={...p,summary:'2026年12月21日公開のテーラーメイド年間総括に掲載された12本と使用球です。9月の一覧とはウェッジのモデル表記が異なります。',
    feature_1:'12月の公式一覧に12本',feature_2:'3Wと7Wはステルス2',feature_3:'5番と6番でアイアンを変更',
    ball_name:'TaylorMade TP5x',verified_at:checked};
  const bagItems=[
    ['Driver','Qi4D Driver','1W','10.5°'],
    ['Fairway Wood','Stealth 2 Fairway Wood','3W','15°'],
    ['Fairway Wood','Stealth 2 Fairway Wood','7W','21°'],
    ['Iron','P770 Iron','5I'],
    ...['6I','7I','8I','9I','PW'].map(s=>['Iron','P7CB Iron',s]),
    ['Wedge','MG4 SB Wedge','50°','50°'],
    ['Wedge','MG5 Proto HB Wedge','54°','54°'],
    ['Putter','NK Proto']
  ].map(([category,model_name,spec_label=null,loft_label=null],i)=>({
    profile_id:p.id,category,brand:'TaylorMade',model_name,spec_label,loft_label,slot_order:i+1,
    shaft_brand:i?null:'Graphite Design',shaft_model:i?null:'Tour AD FI 6',shaft_flex:i?null:'S',
    shaft_weight:null,carry_distance:null,total_distance:null,
    source_note:i?'2026年12月21日 テーラーメイド公式一覧':'ヘッド表記10.5°。スリーブは公式資料の本文と仕様表で記載が異なるため、調整位置は未確定です。'
  }));
  return {profile,bagItems,sources:[{profile_id:p.id,source_type:'official',source_url:decemberSource,
    source_title:'テーラーメイド公式｜ネリー・コルダの使用クラブ（2026年12月21日）',checked_at:checked,
    notes:'NELLY KORDA WITBとドライバー仕様欄。UTと58°の記載はありません。'}]};
}

export function revisedBagArticle(row){
  if(row.slug==='nelly-korda-2026-setting-update' && (
    row.title.startsWith('ネリー・コルダの2026年クラブセッティングを更新しました｜6月') ||
    row.title==='ネリー・コルダの7Wと5番アイアン｜パターはNK Proto、9月の公式一覧を読む')){
    return {...row,title:'ネリー・コルダのパターはNK Proto｜7Wと5番アイアン、ウェッジの組み合わせ',
      excerpt:'テーラーメイドが12月に公表した12本を9月の記録と比較。NK Protoとステルス2の7Wは両方に掲載され、50°と54°のモデル表記は変わりました。',
      body:`## NK Protoは市販されている？

[12月21日のテーラーメイド公式資料](${decemberSource})に載っているパターはNK Protoです。[9月10日の公式一覧](${nellySource})にも同じ名前が出ています。いずれも試作品の表記で、市販品と同じ仕様かは確認できません。

## 7Wの下は5番と6番でモデルを分ける

3Wは15°、7Wは21°で、どちらもステルス2です。公式一覧で次に出てくる5番はP770。6番からPWまではP7CBです。UTの記載がないため、7Wのすぐ下に必ず5番アイアンを入れるとは限りません。

自分のバッグで試すなら、7Wと5番を芝から打ち、グリーンに落ちてからの転がりも見てください。キャリーの差が小さくても、手前から転がす場面と奥の浅いグリーンを狙う場面で役割を分けられます。

## 50°と54°はどう変わった？

9月の一覧は2本ともMG5。12月の年間総括は50°がMG4のSB、54°がMG5 ProtoのHBです。資料の公開日から、実際に入れ替えた日までは特定できません。12月の一覧は12本で、58°の有無も未確認です。

[ネリー・コルダのクラブセッティングを見る](/pros/nelly-korda)`};
  }
  if(row.slug==='scottie-scheffler-2026-setting-update' && row.title==='スコッティ・シェフラー クラブセッティング 2026年版 14本と使用ドライバー'){
    return {...row,title:'シェフラーの7WはQi4D、3WはQi10｜2026年1月の優勝時の14本',
      excerpt:'シェフラーがアメリカン・エキスプレスで使った7Wと4番のつながり、アイアンの切り替えを解説します。',
      body:`## 1Wと3WはQi10、7WだけQi4D

2026年1月のアメリカン・エキスプレスで優勝したスコッティ・シェフラーは、8°のドライバー、15°の3W、21°の7Wを使用。3Wと7Wのロフト差は6°です。

## 7Wからアイアンへどうつなぐ？

4番はスリクソン ZU85、5番からPWがテーラーメイド P7TWです。手持ちの4番と7Wを比べるときは、ティーアップした球と芝から打った球を分けて記録してみましょう。キャリーが近くても、着地後の転がりや打ち出しの高さで使いどころが変わります。

パターはSpider Tour X。選手ページの飛距離は別資料の目安で、優勝時の各クラブで計測した値ではありません。

[GolfWRXの優勝時取材](https://www.golfwrx.com/772379/scotties-scheffler-winning-witb-the-2026-american-express/)`};
  }
  if(row.slug==='ai-suzuki-2026-setting-update' && row.title==='鈴木愛の2026年クラブセッティングを更新しました'){
    return {...row,title:'鈴木愛のG440は3WがLST、5WがMAX｜22°と26°のUTまでの流れ',
      excerpt:'2026年ダイキンオーキッドレディスの取材から、ドライバーのG440 Kとフェアウェイウッド2本の違いを整理します。',
      body:`## G440のどのモデルを選んでいる？

鈴木愛の1WはG440 K（9°）。3WはG440 LST（15°）、5WはG440 MAX（19°）です。同じG440でも3本のモデル名が異なります。中古を探すときも、ソールの型名と番手の両方を確かめてください。

## 5Wから6番アイアンの間

19°の5Wから22°の4UTまでは3°差、次の5UTは26°です。5Wと4UTのどちらを残すか迷ったら、フェアウェイと浅いラフからそれぞれ打って、キャリーの差が小さくなる場面を探してみましょう。ロフト差だけから鈴木選手の飛距離は推定できません。

6番からはブループリント S。パターはスコッツデールテック ALLY BLUE ONSETです。

[GDOの2026年ダイキンオーキッドレディス取材](https://news.golfdigest.co.jp/players/setting/6807/2026/1/)`};
  }
}

// Replace only the dated American Express snapshot. Its yardages belong to another report.
const heroSource='https://golfwrx.com/790904/scottie-scheffler-witb-2026-december/';
export function heroScheffler({profile:p}){
  const verified='2026-12-31T13:30:00Z';
  const profile={...p,summary:'2026年12月のヒーローワールドチャレンジ優勝時の14本。1月の7Wに代わり3番のZU85が入り、フェアウェイウッドは3Wの1本です。',
    feature_1:'2026年12月の優勝時',feature_2:'Qi4DとQi10の3W',feature_3:'ZU85は3番と4番',
    ball_name:'Titleist Pro V1',verified_at:verified};
  const bagItems=[
    ['Driver','TaylorMade','Qi4D Driver','1W','8°','Fujikura','VENTUS BLACK 7','X','ヘッド表記8°、使用時7.8°。長さ45インチ。'],
    ['Fairway Wood','TaylorMade','Qi10 Fairway Wood','3W','15°','Fujikura','VENTUS BLACK 8','X','ヘッド表記15°、使用時13.5°。'],
    ['Iron','Srixon','ZU85 Utility Iron','3I',null,'Nippon Shaft','N.S.PRO MODUS³ G.O.S.T. 10','X'],
    ['Iron','Srixon','ZU85 Utility Iron','4I',null,'True Temper','Dynamic Gold Tour Issue','X100'],
    ...['5I','6I','7I','8I','9I','PW'].map(s=>['Iron','TaylorMade','P7TW Iron',s,null,'True Temper','Dynamic Gold Tour Issue','X100']),
    ['Wedge','Titleist','Vokey Design SM8 Wedge','50°','50°','True Temper','Dynamic Gold Tour Issue','S400','50-12F'],
    ['Wedge','Titleist','Vokey Design SM8 Wedge','56°','56°','True Temper','Dynamic Gold Tour Issue','S400','56-14Fを55°に調整。'],
    ['Wedge','Titleist','Vokey Design WedgeWorks SM9','60°','60°','True Temper','Dynamic Gold Tour Issue','S400','60-T'],
    ['Putter','TaylorMade','Spider Tour X Putter','PT','3°',null,null,null,'Lネック、35.5インチ。']
  ].map(([category,brand,model_name,spec_label,loft_label,shaft_brand,shaft_model,shaft_flex,source_note=null],i)=>({
    profile_id:p.id,slot_order:i+1,category,brand,model_name,spec_label,loft_label,shaft_brand,shaft_model,shaft_flex,
    source_note,shaft_weight:null,carry_distance:null,total_distance:null
  }));
  return {profile,bagItems,sources:[{profile_id:p.id,source_type:'article',source_url:heroSource,
    source_title:'GolfWRX｜2026年12月 ヒーローワールドチャレンジ優勝時の14本',checked_at:verified,notes:'ロフト欄はヘッド表記。調整後の値は各番手の詳細に掲載。'}]};
}
