import assert from 'node:assert/strict';
import {usageRanking,rankingSearch} from '../src/lib/usageRanking.mjs';
import {profiles} from './search-pages.mjs';
const sample=profiles.map(({profile:p,bagItems,sources})=>({
  slug:p.slug, category:p.category,seasonYear:p.season_year,type:p.profile_type==='tour_pro'?'Tour Pro':'',
  sources:sources.map(s=>({url:s.source_url})),ball:p.ball_name,
  clubs:bagItems.map(c=>({...c,model:c.model_name,shaftModel:c.shaft_model,shaftBrand:c.shaft_brand,shaftFlex:c.shaft_flex,specLabel:c.spec_label}))
}));
import {build} from 'esbuild';
const bundle=await build({entryPoints:['src/utils/affiliate.ts'],bundle:true,format:'esm',write:false,define:{'import.meta.env':'{}'}});
const {getAffiliateUrl,ballListing,rankedClubListing}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
globalThis.window={location:{hostname:'www.mybagpro.jp'}};
let links=0,models=0;
for(const k of ['Driver','Fairway Wood','Utility','Iron','Wedge','Putter','Shaft','Ball']){
  const {rows,count,total}=usageRanking(sample,k);
  assert.ok(count<=total && rows.length);
  for(const [name,players] of rows){
    const search=rankingSearch(k,name,players);
    if(!search)continue;
    models++;
    if(k==='Ball'){
      assert.deepEqual(search.options,[]);
      const dozen=ballListing(search.term);
      if(dozen){
        assert.match(dozen.AMAZON,/^https:\/\/www\.amazon\.co\.jp\/dp\/[A-Z0-9]{10}\?tag=mybagprojp-22$/);
        assert.match(dozen.spec,/1ダース/);
      }
    }
    for(const spec of k==='Ball'?['1ダース']:['',...search.options]){
      const q=[search.term,spec].filter(Boolean).join(' ');
      const r=new URL(getAffiliateUrl('',q,'RAKUTEN'));
      const a=new URL(getAffiliateUrl('',q,'AMAZON'));
      const y=new URL(getAffiliateUrl('',q,'YAHOO'));
      assert.equal(r.hostname,'hb.afl.rakuten.co.jp');
      assert.equal(decodeURIComponent(r.searchParams.get('pc')),'https://search.rakuten.co.jp/search/mall/'+q);
      assert.equal(r.searchParams.get('m'),r.searchParams.get('pc'));
      assert.equal(a.searchParams.get('tag'),'mybagprojp-22');
      assert.equal(a.searchParams.get('k'),q);
      assert.equal(y.searchParams.get('sid'),'3789994');
      assert.equal(y.searchParams.get('pid'),'892759777');
      assert.equal(new URL(y.searchParams.get('vc_url')).searchParams.get('p'),q);
      links+=3;
    }
    assert.ok(players.length>=2 && players.length<=count);
    assert.equal(new Set(players.map(p=>p.slug)).size,players.length);
  }
  console.log(k,count,total,rows[0][0],rows[0][1].length);
}
const club={category:'Iron',brand:'PING',model:'i230'};
const a={seasonYear:2026,type:'Tour Pro',slug:'a',sources:[{url:'https://example.com'}],clubs:[club,club]};
const group=[a,a,{...a,slug:'b'},{...a,slug:'c',sources:[]},{...a,slug:'d',seasonYear:2025}];
assert.equal(usageRanking(group,'Iron').rows[0][1].length,2);

for(const [kind,model,spec,asin] of [
  ['Driver','PING G440 MAX','10.5°','B0DT5RB5Z5'],['Driver','SRIXON ZXi LS','10.5°','B0DGJWPR9D'],
  ['Fairway Wood','PING G440 MAX','3W','B0DTHSJC5P'],['Fairway Wood','PING G440 MAX','4W','B0DTHQ7C8C'],
  ['Fairway Wood','PING G440 MAX','5W','B0DTHS6TC6'],['Fairway Wood','PING G440 MAX','7W','B0DTHSKKW8'],
  ['Fairway Wood','SRIXON ZXi','3W','B0DGJGNS4L'],['Fairway Wood','SRIXON ZXi','5W','B0DGJP1P4Q']
]){
  assert.equal(rankedClubListing(kind,model,spec)?.AMAZON,'https://www.amazon.co.jp/dp/'+asin+'?tag=mybagprojp-22');
  for(const bad of ['','9W','9°','4U','toString'])assert.equal(rankedClubListing(kind,model,bad),undefined);
  assert.equal(rankedClubListing(kind,model+' Prototype',spec),undefined);
  assert.equal(rankedClubListing('Utility',model,spec),undefined);
}
for(const [spec,asin] of Object.entries({'46':null,'48':'B0DKNWZ881','50':'B0DKNWP46J','52':null,'54':'B0DKNWP471','56':'B0DKNVK28C','58':'B0DGK4FNJB','60':'B0DGK4RDD4'})){
  const row=rankedClubListing('Wedge','Cleveland RTZ',spec+'度');
  assert.equal(row.AMAZON,asin?'https://www.amazon.co.jp/dp/'+asin+'?tag=mybagprojp-22':null);
  assert.equal(row.amazonUsed,['48','50','54'].includes(spec));
  assert.ok(row.RAKUTEN);
  assert.equal(Boolean(row.YAHOO),['48','52','56','58','60'].includes(spec));
}
assert.ok(rankedClubListing('Iron','SRIXON ZXi7','4番単品').AMAZON.includes('B0DGJXMW6X'));
assert.equal(rankedClubListing('Iron','SRIXON ZXi7',''),undefined);
assert.equal(rankedClubListing('Iron','SRIXON ZXi5','4番単品'),undefined);
assert.equal(rankedClubListing('Wedge','Cleveland RTZ','57度'),undefined);
assert.equal(rankedClubListing('Wedge','Cleveland RTZ Tour Rack','52度'),undefined);
delete globalThis.window;
assert.equal(rankingSearch('Driver','PING Prototype',[]),undefined);
assert.equal(rankingSearch('Wedge','SRIXON ZXi7',[]).term,'SRIXON ZXi7 アイアン PW');
assert.equal(rankingSearch('Driver','Callaway QUANTUM ◆◆◆ MAX',[]).term,'Callaway QUANTUM トリプルダイヤモンド MAX ドライバー');
console.log({models,links});
