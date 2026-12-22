import { strict as assert } from 'node:assert';
import { clubSearch } from '../src/lib/clubSearch.mjs';
import { profiles } from './search-pages.mjs';
const seven = new Set();
const queries = new Set();
for (const {profile,bagItems} of profiles) for (const c of bagItems) {
  const club={brand:c.brand,category:c.category,model:c.model_name,specLabel:c.spec_label,loft:c.loft_label};
  const search=clubSearch(profile.slug,club);
  if(search.params.search_trial==='category_20261217'){
    const broad=clubSearch(profile.slug,club,true);
    assert.ok(/ドライバー|フェアウェイウッド|ハイブリッド|ユーティリティ|レスキュー|アイアン/.test(broad.term));
    if(search.spec)assert.equal(search.term,broad.term+' '+search.spec.replace('°',''));
    continue;
  }
  assert.equal(clubSearch(profile.slug,club,true).term,club.model);
  if (!search.spec) {
    assert.equal(search.term,club.model);
    continue;
  }
  if(search.params.search_trial==='loft_20261217'){
    assert.equal(profile.slug,'kohei-okada');
    assert.equal(search.term,'ZXi LS ドライバー 10.5');
    continue;
  }
  assert.ok(search.term.endsWith(' '+club.specLabel.replace('°','')));
  if (search.params.search_trial==='g440_7w_20261215') {
    assert.equal(search.term,'G440 MAX フェアウェイウッド 7W');
    assert.equal(club.category,'Fairway Wood');
    seven.add(profile.slug);
    continue;
  }
  assert.ok(!queries.has(search.term));
  queries.add(search.term);
}
assert.equal(queries.size,9);
assert.equal(seven.size,5);
console.log('G440 MAX 7W searches:',seven.size);
console.log('Checked 9 distinct club searches and model fallback');

import {driverVariant} from '../src/lib/clubSearch.mjs';
import {driverGuides} from '../src/lib/driverGuides.mjs';
import {build} from 'esbuild';
const bundle=await build({entryPoints:['src/utils/affiliate.ts'],bundle:true,format:'esm',write:false,define:{'import.meta.env':'{}'}});
const {getAffiliateUrl}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
const matches=new Set();
for (const {profile,bagItems} of profiles) for (const c of bagItems) {
  const v=driverVariant({...c,model:c.model_name,specLabel:c.spec_label});
  if(!v) continue;
  matches.add(profile.slug+' '+v.model);
  assert.equal(c.category,'Driver');
  assert.ok(driverGuides.some(g=>g.model===v.model));
  const amazon=new URL(getAffiliateUrl(v.brand,v.term,'AMAZON'));
  assert.equal(amazon.hostname,'www.amazon.co.jp');
  assert.equal(amazon.searchParams.get('tag'),'funrecipe02-22');
  assert.equal(amazon.searchParams.get('k'),v.brand+' '+v.term);
  assert.ok(v.term.endsWith(' ドライバー'));
  assert.ok(decodeURIComponent(new URL(getAffiliateUrl(v.brand,v.term,'YAHOO')).searchParams.get('vc_url')).endsWith(v.brand+' '+v.term));
  assert.ok(decodeURIComponent(new URL(getAffiliateUrl(v.brand,v.term,'RAKUTEN')).searchParams.get('pc')).endsWith(v.brand+' '+v.term));
}
for(const g of driverGuides.filter(g=>g.model)) for(const row of g.rows) assert.ok(matches.has(row.slug+' '+g.model),row.slug);
for(const model of ['Qi4D MAX','G440 SFT','QUANTUM Triple Diamond S','QUANTUM MAX FAST','G440 MAX 7W']) assert.equal(driverVariant({model,category:'Driver'}),undefined);
assert.equal(driverVariant({model:'G440 MAX',category:'Fairway Wood'}),undefined);
assert.equal(driverVariant({model:'Qi4D',category:'Driver',brand:'PING'}),undefined);
console.log('Driver matches and three shop URLs:', matches.size);

// Verify shared client bundle routing, without making requests to shops.
for (const [hostname,tag,sid] of [
  ['www.mybagpro.jp','mybagprojp-22','3789994'],
  ['mybagpro.jp','mybagprojp-22','3789994'],
  ['www.golfid.jp','golfidjp-22','3789995'],
  ['golfid.jp','golfidjp-22','3789995'],
  ['mybagpro.jp.invalid','funrecipe02-22','3789994'],
]) {
  globalThis.window={location:{hostname}};
  try {
    for(const term of ['Qi4D LS ドライバー','TP5x ゴルフボール','MG4 ウェッジ 52']){
      const url=new URL(getAffiliateUrl('TaylorMade',term,'AMAZON'));
      assert.deepEqual(url.searchParams.getAll('tag'),[tag],hostname);
      assert.equal(url.searchParams.get('k'),'TaylorMade '+term);
      assert.equal(new URL(getAffiliateUrl('TaylorMade',term,'YAHOO')).searchParams.get('sid'),sid);
    }
  } finally {delete globalThis.window}
}
console.log('PASS host-specific Amazon tags and Yahoo IDs');

import {ballSearch,wedgeSearch} from '../src/lib/equipmentSearch.mjs';
assert.equal(ballSearch('PRO(プロ)V1x ボール＜2025年＞').term,'Titleist Pro V1x 2025 ゴルフボール');
assert.equal(ballSearch('SRIXON Z-STAR XV（2026年4月）').term,'SRIXON Z-STAR XV ゴルフボール');
assert.match(ballSearch('Callaway Chrome Tour X+').term,/X\+/);
for(const b of ['-', 'Prototype','TaylorMade Ball','キャロウェイ クロムツアープロトタイプ']) assert.ok(!ballSearch(b).term);
for(const model of ['Wedge','P7MC Iron','Vokey WedgeWorks','RTX 4 Forged Prototype','ウェッジ（型番未公表）']) assert.ok(!wedgeSearch({model}).term);
for(const [specLabel,loft,expected] of [['52°','52°','52°'],['GW','52 degrees','52°'],['SW','50.08F','50°'],['LW','60°→62°',''],['62°','59°',''],['AW','51.5°','51.5°'],['SW',null,'']]){
  assert.equal(wedgeSearch({model:'MG4 Wedge',specLabel,loft}).option,expected);
}
let balls=0,wedges=0,selectable=0,total=0;
for(const {profile,bagItems} of profiles){
  const items=[ballSearch(profile.ball_name||'')];
  if(items[0].term) balls++;
  for(const c of bagItems.filter(c=>c.category==='Wedge')){
    total++;
    const w=wedgeSearch({brand:c.brand,model:c.model_name,specLabel:c.spec_label,loft:c.loft_label});
    if(w.term) wedges++;
    if(w.option) selectable++;
    if(profile.slug==='momoka-miura') assert.equal(w.option,c.spec_label);
    items.push(w);
  }
  for(const {term,option} of items.filter(x=>x.term)) for(const query of [term,...(option?[term+' '+option]:[])]){
    assert.equal(new URL(getAffiliateUrl('',query,'AMAZON')).searchParams.get('k'),query);
    assert.equal(new URL(new URL(getAffiliateUrl('',query,'YAHOO')).searchParams.get('vc_url')).searchParams.get('p'),query);
    assert.equal(decodeURIComponent(new URL(getAffiliateUrl('',query,'RAKUTEN')).searchParams.get('pc')),'https://search.rakuten.co.jp/search/mall/'+query);
  }
}
console.log({balls,wedges,selectable,total});

import {featuredComparison,miuraFairway} from '../src/lib/clubSearch.mjs';
const featuredPages=[];
const shopRows=[];
for(const {profile:p,bagItems} of profiles){
  const clubs=bagItems.map(c=>({...c,model:c.model_name,loft:c.loft_label,specLabel:c.spec_label,shaftModel:c.shaft_model}));
  const link=featuredComparison(p.slug,p.season_year,clubs);
  if(link){
    featuredPages.push(p.slug);
    assert.equal(featuredComparison(p.slug,2027,clubs),undefined);
    assert.equal(featuredComparison(p.slug,p.season_year,[]),undefined);
  }
  for(const c of clubs){
    if(miuraFairway(p.slug,c)){
      shopRows.push(p.slug+' '+c.specLabel);
      assert.equal(miuraFairway(p.slug,{...c,specLabel:'7W'}),false);
      assert.equal(miuraFairway(p.slug,{...c,shaftModel:''}),false);
    }
    if(p.slug==='kohei-okada' && c.category==='Driver'){
      assert.equal(clubSearch(p.slug,c).spec,'10.5°');
      assert.equal(clubSearch(p.slug,{...c,loft:'9°'}).spec,'');
    }
  }
}
assert.deepEqual(featuredPages.sort(),[
  'ayumi-tokunaga','erina-hara','kohei-okada','misaki-miyazawa','momoka-miura',
  'monami-tamura','reina-maeda','shua-matsubara'
]);
assert.deepEqual(shopRows,['momoka-miura 3W','momoka-miura 5W']);

import {retailNotice} from '../src/lib/clubSearch.mjs';
const reviewedRows=slug=>profiles.find(x=>x.profile.slug===slug).bagItems.map(c=>({
  category:c.category,brand:c.brand,model:c.model_name,specLabel:c.spec_label,loft:c.loft_label
}));
const kokone=reviewedRows('kokone-yoshimoto');
assert.deepEqual(kokone.slice(0,4).map(c=>clubSearch('kokone-yoshimoto',c).term),
  ['14 ドライバー 10.5','14 フェアウェイウッド 3W','14 フェアウェイウッド 5W','14 フェアウェイウッド 7W']);
assert.equal(kokone.filter(c=>retailNotice('kokone-yoshimoto',c)).length,4);
const karen=reviewedRows('karen-fujita');
assert.deepEqual(karen.slice(0,4).map(c=>clubSearch('karen-fujita',c).term),
  ['G440 LST ドライバー 9','G430 MAX フェアウェイウッド 3W','G440 ハイブリッド 20','G440 ハイブリッド 23']);
assert.equal(karen.at(-1).model,'SCOTTSDALE OSLO 3');
assert.ok(!karen.some(c=>c.category==='Wedge'));
assert.ok(retailNotice('katsumasa-miyamoto',reviewedRows('katsumasa-miyamoto')[0]));
assert.equal(reviewedRows('riki-kawamoto')[1].specLabel,'Mini');

import {profileHighlight} from '../src/lib/profileHighlights.mjs';
for (const [slug,year,terms] of [
  ['nelly-korda',2026,['Qi4D ドライバー 10.5','ステルス2 フェアウェイウッド 7W','P770 アイアン 5番']],
  ['scottie-scheffler',2026,['Qi10 ドライバー 8','Qi4D フェアウェイウッド 7W']],
  ['ai-suzuki',2026,['G440 LST フェアウェイウッド 3W','G440 MAX フェアウェイウッド 5W','G440 ハイブリッド 22']],
  ['nozomi-uetake',2023,['RMX 120 ドライバー 9.5','RMX VD ユーティリティ 25']]
]){
  const {profile,bagItems}=profiles.find(x=>x.profile.slug===slug);
  assert.equal(profile.season_year,year);
  assert.ok(profileHighlight(slug,year,profile.summary));
  assert.equal(profileHighlight(slug,year,'改訂版'),undefined);
  const clubs=bagItems.map(c=>({brand:c.brand,category:c.category,model:c.model_name,specLabel:c.spec_label,loft:c.loft_label}));
  for(const term of terms)assert.ok(clubs.some(c=>clubSearch(slug,c).term===term),term);
  if(slug==='nelly-korda'){
    assert.equal(clubs.length,12);
    assert.ok(retailNotice(slug,clubs.find(c=>c.category==='Putter')));
    assert.ok(!clubs.some(c=>c.loft==='58°'||c.category==='Utility'));
  }
}

import {articles} from './search-pages.mjs';
import {bagLink} from '../src/lib/profileHighlights.mjs';
import {reviewPackage,reviewArticle} from '../src/lib/reviewedSettings.mjs';
for(const [slug,year,filters] of [
  ['max-homa',2025,['10.5°','15°','7W']],
  ['sakura-koiwai',2026,['9°','3W','5W','19°','23°']],
  ['kaneda-kumiko',2024,['10.5°','3W','18°','21°','22°','26°','30°']],
  ['yoshinori-fujimoto',2026,['9°','3W','5W','3番']],
  ['jinichiro-kozuma',2026,['9°','3W','5W','19°']]
]){
  const entry=profiles.find(x=>x.profile.slug===slug);
  const article=articles.find(a=>a.slug===slug+'-2026-setting-update');
  assert.deepEqual(reviewPackage(entry),entry);
  assert.deepEqual(reviewArticle(article),article);
  assert.ok(bagLink(article.slug,slug));
  assert.equal(entry.profile.season_year,year);
  assert.ok(profileHighlight(slug,year,entry.profile.summary));
  const rows=reviewedRows(slug);
  assert.deepEqual(rows.slice(0,filters.length).map(c=>clubSearch(slug,c).spec),filters);
  if(slug==='max-homa')assert.equal(rows.filter(c=>retailNotice(slug,c)).length,2);
  if(slug==='kaneda-kumiko')assert.equal(article.season_year,2024);
  if(slug==='sakura-koiwai'){
    assert.equal(rows[1].loft,'15°');
    assert.match(clubSearch(slug,rows[4],true).term,/ユーティリティアイアン/);
  }
  if(rows.length===15)assert.match(entry.profile.summary,/練習日/);
}

for (const slug of ['akira-yamaji','wakimoto-hana']) {
  if(!profiles.some(x=>x.profile.slug===slug))continue; // Offline snapshots may predate publication.
  const rows=reviewedRows(slug);
  assert.equal(rows.length,14);
  assert.equal(clubSearch(slug,rows[0]).spec,'9°');
  if(slug==='wakimoto-hana') assert.ok(retailNotice(slug,rows[13]));
  else assert.equal(clubSearch(slug,rows[3]).term,'Qi4D レスキュー 22');
}
const masada=profiles.find(x=>x.profile.slug==='yumeno-masada');
if(masada.profile.summary.startsWith('政田夢乃の番手表は2026年ダイキン')){
  assert.equal(masada.bagItems.length,14);
  assert.ok(!masada.bagItems.some(c=>c.spec_label==='11W'));
  assert.match(articles.find(a=>a.slug==='yumeno-masada-2026-setting-update').body,/練習日で15本/);
}

// Only compare known specifications. Broader queries retain the model and category.
const mobileBags = {
  'aoki-serena':8,'asuka-kashiwabara':2,'arimura-chie':4,'ayako-kimura':4,
  'in-gee-chun':4,'kanazawa-shina':6,'nanoko-hayashi':5,'shiho-kawasaki':3,'nelly-korda':3,
};
for(const [player,count] of Object.entries(mobileBags)){
  const clubs=reviewedRows(player).filter(c=>['Driver','Fairway Wood','Utility'].includes(c.category) &&
    clubSearch(player,c).params.search_trial==='category_20261217');
  assert.equal(clubs.length,count,player);
  for(const c of clubs){
    const exact=clubSearch(player,c),wide=clubSearch(player,c,true);
    assert.match(wide.term,/ドライバー|フェアウェイウッド|ハイブリッド|ユーティリティ/);
    assert.equal(exact.term,wide.term+(exact.spec?' '+exact.spec.replace('°',''):''));
    if (player==='shiho-kawasaki') assert.equal(exact.spec,'');
    else assert.ok(exact.spec);
    for(const shop of ['AMAZON','RAKUTEN','YAHOO']){
      const link=new URL(getAffiliateUrl(c.brand,exact.term,shop));
      const keyword=shop==='AMAZON'?link.searchParams.get('k'):shop==='YAHOO'?
        new URL(link.searchParams.get('vc_url')).searchParams.get('p'):
        decodeURIComponent(new URL(link.searchParams.get('pc')).pathname.split('/').at(-1));
      assert.equal(keyword,c.brand+' '+exact.term);
    }
  }
}
const serena=reviewedRows('aoki-serena');
assert.deepEqual([0,1,2,3,4,5,6,7].map(i=>clubSearch('aoki-serena',serena[i]).term),
 ['14＋ ドライバー 10.5',...[3,5,7,9].map(n=>'14＋ フェアウェイウッド '+n+'W'),'Z H65 ハイブリッド 25','Z H65 ハイブリッド 28','ZX ハイブリッド 30']);
for(const i of [11,12,13])assert.ok(retailNotice('aoki-serena',serena[i]));
console.log('Checked 39 club rows on 9 profiles and excluded 3 prototypes');
