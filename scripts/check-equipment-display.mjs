import { applyShaftReport } from '../src/lib/shaftReports.mjs';
import assert from 'node:assert/strict';
import {profiles} from './search-pages.mjs';
import {clubLabel,shaftLabel,shaftSummary,ballLabel,guideShaft} from '../src/lib/equipmentDisplay.mjs';
import {driverGuides} from '../src/lib/driverGuides.mjs';
const driver=model=>clubLabel({model,category:'Driver'});
for(const name of ['Quantum Triple Diamond S（9度）','QUANTUM ◆◆◆(トリプルダイヤモンド)ドライバー','Quantum Triple Diamond Driver']) {
  assert.equal(driver(name).model,'QUANTUM ◆◆◆');
  assert.equal(driver(name).brand,'Callaway');
}
assert.equal(driver('Quantum Triple Diamond S（9度）').variant,'S');
assert.equal(driver('QUANTUM Triple Diamond MAX').model,'QUANTUM ◆◆◆ MAX');
assert.equal(driver('TaylorMadeテーラーメイド Qi4Dコア').full,'TaylorMade Qi4D Core');
assert.equal(driver('Qi4D LS Driver').model,'Qi4D LS');
assert.equal(driver('G440 MAX Driver').brand,'PING');
assert.deepEqual(shaftLabel({shaftModel:'26 VENTUS TR BLUE 7',shaftFlex:'X'}),{model:'26VENTUS TR BLUE 7',flex:'X'});
assert.deepEqual(shaftLabel({shaftModel:'Dynamic Gold HT S200'}),{model:'Dynamic Gold HT',flex:'S200'});
assert.equal(shaftLabel({shaftModel:'VENTUS BLACK',shaftWeight:'70g台'}).model,'VENTUS BLACK');
assert.equal(ballLabel('PRO(プロ)V1x ボール＜2025年＞'),'Pro V1x 2025');
for(const g of driverGuides)for(const r of g.rows)assert.doesNotMatch(guideShaft(r.shaft),/g台/);
let n=0;
for(const {bagItems} of profiles)for(const c of bagItems){
  const label=clubLabel(c);
  assert.ok(label.model,c.model_name);
  assert.doesNotMatch(shaftLabel(c).model,/g台/);
  if(c.category==='Driver'){n++;assert.ok(label.brand);assert.doesNotMatch(label.model,/Driver|ドライバー|コア|Triple Diamond/i)}
}
console.log(n,'driver labels verified');

assert.equal(shaftSummary({shaft_model:'26 VENTUS TR BLUE',shaft_flex:'5X'}).text,'26VENTUS TR BLUE 5 ／ X');
assert.equal(shaftSummary({shaftModel:'26VENTUS TR BLUE 5S'}).text,'26VENTUS TR BLUE 5 ／ S');
assert.equal(shaftSummary({shaftModel:'VENTUS BLACK',shaftWeight:'60g台'}).incomplete,true);
assert.equal(shaftSummary({shaftModel:'Project X',shaftFlex:'6.5',shaftWeight:'125g'}).text,'Project X ／ 6.5 ／ 125g');
import { reviewPackage } from '../src/lib/reviewedSettings.mjs';
const sample={profile:{slug:'sample',season_year:2026},sources:[],bagItems:[
  {shaft_model:'Diamana WB',shaft_flex:'SR',source_note:'Diamana WB 53 SR。'},
  {shaft_model:'Diamana WB',shaft_flex:'S',source_note:'Diamana WB 53 SR。'},
  {shaft_model:'Diamana WB',shaft_flex:'S',source_note:'Diamana WB 53 S、Diamana WB 63 S。'}
]};
assert.deepEqual(reviewPackage(sample).bagItems.map(c=>c.shaft_model),['Diamana WB 53','Diamana WB','Diamana WB']);
// A report can replace an older bag during the production build.
const refreshed=reviewPackage({profile:{slug:'yuta-sugiura',season_year:2025},bagItems:[],sources:[]});
assert.deepEqual(refreshed.bagItems.slice(0,2).map(c=>shaftSummary(c).text),['26VENTUS TR BLUE 7 ／ X','26VENTUS TR BLUE 8 ／ X']);
assert.deepEqual(reviewPackage(refreshed),refreshed);
const amex={profile:{slug:'scottie-scheffler',season_year:2026},
  sources:[{source_url:'https://www.golfwrx.com/772379/scotties-scheffler-winning-witb-the-2026-american-express/'}],
  bagItems:[{category:'Driver',model_name:'Qi10 Driver',loft_label:'8°',shaft_model:'Ventus Black',shaft_flex:'X'}]};
const updatedBag=reviewPackage(amex);
assert.equal(shaftSummary(updatedBag.bagItems[0]).text,'VENTUS BLACK 7 ／ X');
assert.deepEqual(reviewPackage(updatedBag),updatedBag);
for(const patch of [{shaft_flex:'S'},{model_name:'Qi4D Driver'},{loft_label:'9°'}]){
  const item={...amex.bagItems[0],...patch};
  assert.equal(reviewPackage({...amex,bagItems:[item]}).bagItems[0].shaft_model,'Ventus Black');
}
assert.equal(reviewPackage({...amex,sources:[]}).bagItems[0].shaft_model,'Ventus Black');
const araki={profile:{slug:'yuna-araki',season_year:2026},
  sources:[{source_url:'https://news.golfdigest.co.jp/players/setting/18499/2026/2/'}],
  bagItems:[{spec_label:'3HL',model_name:'QUANTUM Ti',loft_label:'16.5°',shaft_model:null,shaft_flex:'S'}]};
const arakiBag=applyShaftReport(araki);
assert.equal(shaftSummary(arakiBag.bagItems[0]).text,'SPEEDER NX GOLD 50 ／ S');
assert.equal(arakiBag.sources.filter(s=>s.source_url.includes('alba.co.jp')).length,1);
assert.deepEqual(applyShaftReport(arakiBag),arakiBag);
assert.equal(applyShaftReport({...araki,bagItems:[{...araki.bagItems[0],shaft_model:'Updated shaft'}]}).bagItems[0].shaft_model,'Updated shaft');
const sunagawa={profile:{slug:'kosuke-sunagawa',season_year:2026},
  sources:[{source_url:'https://news.golfdigest.co.jp/news/winnersbag/jgto/article/195004/1/'}],
  bagItems:[{spec_label:'1W',model_name:'Qi4D Driver',loft_label:'10.5°',shaft_model:'SPEEDER NX GOLD',shaft_flex:'S'},
    {spec_label:'3W',model_name:'Qi4D Fairway Wood',loft_label:'15°',shaft_model:'SPEEDER NX GREEN',shaft_flex:'S'}]};
const shinhan=applyShaftReport(sunagawa);
assert.equal(shinhan.bagItems[0].shaft_model,'SPEEDER NX GOLD 60');
assert.equal(shaftSummary(shinhan.bagItems[1]).text,'SPEEDER NX GREEN 60');
assert.match(shinhan.sources.at(-1).notes,/硬さは保留/);
assert.equal(shinhan.bagItems[1].shaft_flex,null); // Reports disagree about 3W flex.
assert.deepEqual(applyShaftReport(shinhan),shinhan);
const japanPro={profile:{slug:'yusaku-hosono',season_year:2026},
  sources:[{source_url:'https://news.golfdigest.co.jp/players/setting/18615/2026/1/'}],
  bagItems:[{spec_label:'4W',model_name:'G440 MAX Fairway Wood',loft_label:'17°',shaft_model:'Tour AD GC',shaft_flex:'X'}]};
const hosono=applyShaftReport(japanPro);
assert.equal(shaftSummary(hosono.bagItems[0]).text,'Tour AD GC 7 ／ TX');
assert.deepEqual(applyShaftReport(hosono),hosono);
const differentEvent={...japanPro,sources:[]};
assert.equal(applyShaftReport(differentEvent),differentEvent);
const kaneko={profile:{slug:'kota-kaneko',season_year:2026},
  sources:[{source_url:'https://news.golfdigest.co.jp/players/setting/18407/2026/1/'}],bagItems:[]};
const august=applyShaftReport(kaneko);
assert.equal(august.bagItems,kaneko.bagItems);
assert.equal(august.sources.length,2);
assert.deepEqual(applyShaftReport(august),august);
