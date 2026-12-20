// Display only. Search aliases, purchase queries and primary records retain the source text.
const makers=[
 ['Callaway',/^(?:Callaway|キャロウェイ)\s*/i,/^(?:QUANTUM|ELYTE|PARADYM|パラダイム|APEX|OPUS|XR OS|EPIC FLASH)/i],
 ['TaylorMade',/^(?:TaylorMade|テーラーメイド)\s*/i,/^(?:Qi(?:4D|35|10)|R7 QUAD|M[56]\b|STEALTH|SIM |スパイダー)/i],
 ['Titleist',/^(?:Titleist|タイトリスト)\s*/i,/^(?:GTS?\d|TS[Ri]?\d|910H|VOKEY|ボーケイ)/i],
 ['PING',/^(?:PING\b|ピン\s+)/i,/^G4[134][05]\b/i],
 ['SRIXON',/^(?:SRIXON|スリクソン)\s*/i,/^Z(?:Xi|X[457]|785)/i],
 ['XXIO',/^(?:XXIO|ゼクシオ)\s*/i,/^14\+?$/],
 ['Mizuno',/^(?:MIZUNO|ミズノ)\s*/i,/^JPX/i],
 ['Bridgestone',/^(?:BRIDGESTONE(?: GOLF)?|ブリヂストン)\s*/i,/^(?:BX[12]|B2HT|221CB|BITING SPIN)/i],
 ['PRGR',/^(?:PRGR|プロギア)\s*/i,/^RS\b/],
 ['Cobra',/^(?:Cobra|コブラ)\s*/i,/^OPTM/i],
 ['Cleveland',/^(?:Cleveland|クリーブランド)\s*/i,/^RTZ/i],
 ['Yamaha',/^(?:Yamaha|ヤマハ)\s*/i,/^RMX/i],
 ['Odyssey',/^(?:Odyssey|オデッセイ)\s*/i,/^(?:WHITE HOT|ホワイト・ホット|ストローク ラボ)/i],
];
const tidy=s=>(s||'').replace(/\s+/g,' ').trim();
export function clubLabel(c){
 let brand=tidy(c.brand), model=tidy(c.model??c.model_name).replace(/＋/g,'+');
 const driver=c.category==='Driver';
 const maker=makers.find(([,prefix])=>prefix.test(model)) ??
   makers.find(([,prefix])=>prefix.test(brand)) ??
   ((!brand||brand==='Dunlop') && makers.find(([,,pattern])=>pattern.test(model)));
 if(maker){
   brand=maker[0];
   model=tidy(model.replace(maker[1],'').replace(maker[1],''))||model;
 }else if(brand && model.toLowerCase().startsWith(brand.toLowerCase()+' ')) model=model.slice(brand.length+1);
 if(/^honma$/i.test(brand))brand='HONMA';
 let detail='';
 if(driver || /^(Fairway Wood|Utility|Hybrid)$/.test(c.category)){
   model=model.replace(/[（(](\d+(?:\.\d+)?[度°]|[A-D]\d)[）)]$/i,(_,v)=>{detail=v.replace('度','°');return ''})
     .replace(/ミニドライバー/gi,' MINI').replace(/\bDriver\b|ドライバー/gi,'').replace(/プロトタイプ/gi,'Prototype');
 }
 if(!driver)model=model.replace(/\s+(?:Fairway Wood|Iron|Wedge|フェアウェイウッド|アイアン|ウェッジ|ユーティリティ)$/i,'')||model;
 model=tidy(model.replace(/[（(](?:トリプルダイヤ(?:モンド)?|エリート|アールセブンクワット)[）)]/g,'')
   .replace(/Triple[\s-]*Diamond|トリプルダイヤ(?:モンド)?|◆◆◆/gi,' ◆◆◆ ')
   .replace(/quantum/gi,'QUANTUM').replace(/elyte/gi,'ELYTE').replace(/qi4d\s*コア/gi,'Qi4D Core')
   .replace(/パラダイム|paradym/gi,'PARADYM').replace(/Ai スモーク/g,'Ai Smoke')
   .replace(/\bmax\b/gi,'MAX').replace(/JPX One/gi,'JPX ONE').replace(/r7 quad/gi,'r7 QUAD').replace(/\bmini\b/gi,'MINI'));
 model=model.replace(/Qi4D Tour$/i,'Qi4D TOUR').replace(/Ai Smoke/gi,'Ai Smoke');
 if(driver && /^Qi4D(?: core)?$/i.test(model)) model='Qi4D Core';
 const variant=driver && model==='QUANTUM ◆◆◆ S'?'S':'';
 if(variant)model='QUANTUM ◆◆◆';
 const loft=tidy(c.loft??c.loft_label).replace(/\s*degrees?\b|度/gi,'°')||(/°/.test(detail)?detail:'');
 if(detail===loft)detail='';
 return {brand,model,variant,detail,loft,full:[brand,model,variant].filter(Boolean).join(' ')};
}
export function shaftLabel(c){
 let model=tidy(c.shaftModel??c.shaft_model),flex=tidy(c.shaftFlex??c.shaft_flex).replace(/^硬さ/,'');
 const brand=tidy(c.shaftBrand??c.shaft_brand);
 model=model.replace(/^(藤倉コンポジット|トゥルーテンパー|Fujikura)\s*/i,'')
 .replace(/ダイナミックゴールド/g,'Dynamic Gold').replace(/ツアーイシュー|TOUR ISSUE/gi,'Tour Issue').replace(/dynamic gold/gi,'Dynamic Gold')
 .replace(/speeder nx/gi,'SPEEDER NX').replace(/diamana/gi,'Diamana').replace(/tour ad/gi,'Tour AD')
 .replace(/ventus/gi,'VENTUS').replace(/^26\s*VENTUS\s+TR\s+/i,'26VENTUS TR ').replace(/\b(blue|red|black|tr)\b/gi,x=>x.toUpperCase())
 .replace(/[（(]([^()（）]+)[）)]/g,(s,v)=>{
   if(/g台|インチ|スピーダー エヌエックス|ベンタス|ツアー エーディ|硬さ/.test(v)){
     flex ||= v.match(/(?:、|硬さ)([RSX]\d{3}|TX|SR|[RSX])$/)?.[1]||'';
     return ' ';
   }return s;
 }).replace(/\d+(?:\.\d+)?\s*g(?:台| class)/gi,' ');
 model=tidy(model).replace(/(X100|R300|S[234]00)$/i,(s)=>{if(flex && flex!==s)return s;flex=s;return ''});
 const split=flex.match(/^(\d{1,3})\s*(TX|SR|[RSX])$/);
 if(split && model){
   if(!model.endsWith(split[1]))model+=' '+split[1];
   flex=split[2];
 }
 model=tidy(model).replace(/\b(\d{1,3})(TX|SR|[RSX])$/,(s,num,f)=>{if(flex && flex!==f)return s;flex=f;return num});
 if(model && flex && model.endsWith(' '+flex))model=model.slice(0,-flex.length).trim();
 return {model:model||brand,flex};
}
export function shaftSummary(c){
 const {model,flex}=shaftLabel(c);
 const weight=tidy(c.shaftWeight??c.shaft_weight);
 const grams=/^\d+(?:\.\d+)?g$/i.test(weight)?weight:'';
 const incomplete=/^(?:(?:24|26)\s*)?VENTUS(?: (?:TR|HB|BLUE|RED|BLACK|VeloCore\+))*$|^(?:.*ツアーAD|Tour AD) (?:[A-Z]{2}|Hybrid)$|^(?:Diamana|.*ディアマナ) [A-Z]{2}$|^SPEEDER NX(?: (?:GREEN|BLACK|BLUE|GOLD))?$/i.test(model);
 return {model,flex,grams,incomplete,text:[model,flex,grams,incomplete?'モデル番号未確認':''].filter(Boolean).join(' ／ ')};
}
export function guideShaft(s){
 const base=s.replace(/\s*\d+(?:\.\d+)?g(?:台| class)?\s*/gi,' ').trim();
 const m=base.match(/^(.+) (TX|S|X|R|SR)$/);
 const v=shaftLabel({shaftModel:m?m[1]:base,shaftFlex:m?.[2]});
 return [v.model,v.flex].filter(Boolean).join(' ／ ');
}
export function ballLabel(value){
 let name=tidy(value).replace(/^(?:Titleist|TaylorMade|SRIXON|スリクソン|Callaway|キャロウェイ|Bridgestone)\s*/i,'')
 .replace(/[（(](?:プロ|ツアー|クロムツアー)[）)]/g,'').replace(/(?:ボール| Ball\b)/gi,'')
 .replace(/^(?:プロ|PRO)\s*V1(x?)/i,(_,x)=>'Pro V1'+x.toLowerCase()).replace(/Z-STAR/ig,'Z-STAR').replace(/ダイヤモンド|Diamond/ig,'DIAMOND')
 .replace(/クロー?ムツアー/g,'CHROME TOUR ').replace(/Chrome Tour/gi,'CHROME TOUR').replace(/CHROME TOURX/g,'CHROME TOUR X').replace(/^TOUR\s*B/i,'TOUR B');
 return tidy(name.replace(/[（(〈＜](20\d\d)(?:年モデル|年)?[）)〉＞]/g,' $1'))||value||'';
}
export function catalogFields(c){
 const club=clubLabel(c),shaft=shaftLabel(c);
 return {brand:club.brand,title:club.model,model:club.full,loft:club.loft||'記載なし',flex:shaft.flex||'記載なし',shaft:shaft.model};
}
