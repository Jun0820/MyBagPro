import assert from 'node:assert/strict';
import {articles} from './search-pages.mjs';
import {indexArticle,searchArticles,nextReads} from '../src/lib/reading.mjs';
const index=articles.map(a=>indexArticle({...a,articleType:a.articleType||a.article_type,publishedAt:a.publishedAt||a.published_at}));
const search=(q,type='all')=>searchArticles(index,q,type);
assert.equal(search('').length,articles.length);
assert.equal(search('Ｇ４４０　７Ｗ')[0].slug,'g440-7w-4h-spec-comparison-2026');
assert.ok(search('中島啓太').some(a=>a.slug==='keita-nakajima-2026-setting-update'));
assert.equal(search('存在しない検索語abcxyz').length,0);
let n=0;
for(const a of articles){
  const next=nextReads(a,articles);
  if(next.length)n++;
  assert.ok(next.length<=3 && next.every(b=>b.slug!==a.slug));
  assert.equal(new Set(next.map(b=>b.slug)).size,next.length);
}
console.log(articles.length,'articles',search('','column').length,'columns',n,'with related links');
for (const [q,slug] of [
  ['プロＶ１ｘ ボール','pro-v1-v1x-2025-ball-comparison'],
  ['Pro V1x 2025','pro-v1-v1x-2025-ball-comparison'],
  ['Ｘフォージド ５２度','x-forged-wedge-52-58-2026'],
  ['X FORGED 58°','x-forged-wedge-52-58-2026'],
]) assert.equal(search(q)[0]?.slug,slug,q);
for(const [from,to] of [
  ['golf-ball-how-to-choose-driver-iron-wedge-2026','pro-v1-v1x-2025-ball-comparison'],
  ['wedge-how-many-amateur-setting-2026','x-forged-wedge-52-58-2026']
]) assert.equal(nextReads(articles.find(a=>a.slug===from),articles)[0]?.slug,to);
for(const [q,slug,source] of [
  ['G440 MAX 4W','g440-max-3w-4w-5w','erina-hara-2026-setting-update'],
  ['ゼットスター XV','srixon-z-star-xv-diamond-2025','kohei-okada-2026-setting-update'],
  ['Z-STAR DIAMOND','srixon-z-star-xv-diamond-2025','kokone-yoshimoto-2026-setting-update']
]){
  assert.equal(search(q)[0]?.slug,slug);
  assert.equal(nextReads(articles.find(a=>a.slug===source),articles)[0]?.slug,slug);
}

import {equipmentArticle} from '../src/lib/clubSearch.mjs';
import {profiles} from './search-pages.mjs';
for(const [q,slug,from] of [
  ['クアンタム MAX FAST 4H','quantum-max-fast-5w-4u','momoka-miura-latest-public-setting'],
  ['G440 LST MAX 5W','g440-lst-max-5w','saiki-fujita-2026-setting-update']
]){
  assert.equal(search(q)[0]?.slug,slug);
  assert.equal(nextReads(articles.find(a=>a.slug===from),articles)[0]?.slug,slug);
}
const matches=[];
for (const {profile,bagItems} of profiles) for(const c of bagItems){
  const club={brand:c.brand,model:c.model_name,specLabel:c.spec_label,category:c.category};
  const slug=equipmentArticle(club);
  if(!slug) continue;
  assert.ok(articles.some(a=>a.slug===slug));
  matches.push([profile.slug,c.spec_label,slug].join('/'));
  for(const change of [{specLabel:'3W'},{category:club.category==='Driver'?'Fairway Wood':'Driver'},{model:'G440 SFT'},{model:'QUANTUM MAX Hybrid'}])
    assert.equal(equipmentArticle({...club,...change}),undefined);
}
for(const expected of ['momoka-miura/4U/quantum-max-fast-5w-4u','momoka-miura/5W/quantum-max-fast-5w-4u','saiki-fujita/5W/g440-lst-max-5w','ai-suzuki/5W/g440-lst-max-5w']) assert.ok(matches.includes(expected));
console.log('Matched player equipment',matches.length);
for (const [query,slug,player] of [
  ['G440 K ドライバー','g440-max-vs-k-driver','erina-hara'],
  ['ZXi LS ドライバー','srixon-zxi-vs-ls-driver-2024','kohei-okada'],
]) {
  assert.equal(search(query)[0]?.slug,slug);
  const group=matches.filter(s=>s.endsWith('/'+slug));
  assert.ok(group.some(s=>s.startsWith(player+'/')));
  console.log(slug,group.length);
}
for(const model of ['ZXi LS Prototype Driver','ZXi RKT LS','ZXi TR','ZXi MAX','G440 K HL','G440 LST'])
  assert.equal(equipmentArticle({category:'Driver',brand:model.startsWith('G')?'PING':'Srixon',model}),undefined);

import covers from '../src/data/articleCovers.json' with {type:'json'};
import fs from 'node:fs';
const seenCovers=new Set();
for(const [slug,cover] of Object.entries(covers)){
  assert.ok(articles.some(a=>a.slug===slug));
  assert.ok(cover.credit && cover.alt && cover.source && !seenCovers.has(cover.url));
  seenCovers.add(cover.url);
  const thumb=cover.url.replace('/article-visuals/', '/article-visuals/thumbs/');
  assert.ok(fs.statSync('public'+thumb).size < fs.statSync('public'+cover.url).size);
}

// Image-only HTML must match the snippets issued by Rakuten, including the shop and product.
for(const [model,checksum] of [
  ['g440-max',2240340757],['g440-k',3528390988],['zxi',1027347681],['zxi-ls',2384567305],
  ['pro-v1',3236807763],['pro-v1x',1322005268],['z-star',3850529353],
  ['z-star-xv',4031790763],['z-star-diamond',2578324100]
]){
  const html=fs.readFileSync('src/data/rakuten/'+model+'.html','utf8').trim();
  assert.equal(Array.from(html).reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,0),checksum);
}

assert.equal(covers['g440-max-vs-k-driver'],undefined);

for(const [slug,query,players] of [
  ['zxi-ls-9-vs-10-5-pros','ZXi LS 10.5度 小祝',['sakura-koiwai','kohei-okada']],
  ['g440-max-5w-pro-shafts','G440 MAX 5W シャフト 原江里菜',['ai-suzuki','lydia-ko','erina-hara']]
]){
  const a=articles.find(x=>x.slug===slug);
  assert.equal(search(query,'column')[0]?.slug,slug);
  for(const player of players){
    assert.ok(a.body.includes('](/pros/'+player+')'));
    assert.ok(matches.some(m=>m.startsWith(player+'/') && m.endsWith(slug.startsWith('zxi')?'/srixon-zxi-vs-ls-driver-2024':'/g440-lst-max-5w')));
  }
}

import {bagComparison} from '../src/lib/clubSearch.mjs';
assert.equal(bagComparison({category:'Wedge',brand:'Cleveland',model:'RTZ Tour Rack',loft:'56°'},'kohei-okada'),undefined);
assert.equal(bagComparison({category:'Iron',brand:'Srixon',model:'ZXi7 Iron',specLabel:'5I'},'kohei-okada'),undefined);
assert.equal(bagComparison({category:'Driver',brand:'PING',model:'G440 K HL Driver',loft:'9°'},'ai-suzuki'),undefined);
assert.equal(bagComparison({category:'Fairway Wood',brand:'TaylorMade',model:'Qi4D MAX Fairway Wood',specLabel:'7W',loft:'21°'},'kota-kaneko'),undefined);
assert.equal(bagComparison({category:'Utility',brand:'TaylorMade',model:'STEALTH 2 Rescue',specLabel:'6U',loft:'28°'},'erina-hara'),undefined);
assert.equal(bagComparison({category:'Fairway Wood',brand:'Srixon',model:'ZXi Fairway Wood',specLabel:'3W',loft:'13.5°'},'hibiki-iriya'),undefined);
assert.equal(bagComparison({category:'Utility',brand:'Dunlop',model:'Srixon ZXi Hybrid Utility',specLabel:'3UT',loft:'19°'},'suga-fuka')?.slug,'zxi-3w-5w-or-3h');
assert.equal(bagComparison({category:'Utility',brand:'PING',model:'G430 HL Hybrid',specLabel:'5H',loft:'26°'},'sakuma-akari'),undefined);
assert.equal(bagComparison({category:'Iron',brand:'PING',model:'i240 Iron',specLabel:'5I'},'aihi-takano'),undefined);
assert.equal(bagComparison({category:'Iron',brand:'PING',model:'i240 Iron',specLabel:'5I'},'karen-fujita')?.slug,'i240-single-iron-pros');
for (const [slug,query,players] of [
  ['i240-single-iron-pros','i240 単品 佐久間',['sakuma-akari','karen-fujita','aihi-takano']],
  ['g430-hybrid-26-pros','G430 26度 金田',['kaneda-kumiko','sakuma-akari']],
  ['stealth-rescue-5u-6u-pros','ステルス 6U 原江里菜',['erina-hara','yoshimoto-hikaru']],
  ['zxi-3w-5w-or-3h','ZXi 5W 菅楓華',['kohei-okada','minami-katsu','suga-fuka']],
  ['qi4d-7w-9w-pros','Qi4D 7W シェフラー',['scottie-scheffler','kota-kaneko']],
  ['g440-k-9-loft-adjustment','G440 K 7.5度 リディア',['lydia-ko','ai-suzuki','viktor-hovland']],
  ['rtz-wedge-loft-gaps','RTZ 54度 菅楓華',['kohei-okada','suga-fuka','hibiki-iriya']],
  ['zxi7-zxi5-combo-irons','ZXi7 ZXi5 入谷響',['sakura-koiwai','miyuu-yamashita','hibiki-iriya']],
  ['g440-max-105-shaft-length','G440 10.5度 原江里菜',['erina-hara','kota-kaneko']],
  ['qi4d-core-weight-settings','Qi4D ウエイト コルダ',['rory-mcilroy','nelly-korda']],
  ['xxio-14-5w-7w-or-hybrid','XXIO 14 5W 吉本',['kokone-yoshimoto','sakura-koiwai']],
  ['quantum-max-fast-5u-pros','クアンタム MAX FAST 5H 青木',['kanako-aoki','yumeno-masada','momoka-miura']]
]){
  const a=articles.find(a=>a.slug===slug);
  assert.equal(search(query,'column')[0]?.slug,slug);
  for(const player of players){
    assert.ok(a.body.includes('](/pros/'+player+')'));
    const clubs=profiles.find(x=>x.profile.slug===player).bagItems;
    if(player==='scottie-scheffler' && slug==='qi4d-7w-9w-pros'){
      assert.match(a.body,/2026年1月/);
      assert.match(a.body,/12月の優勝時/);
      assert.equal(clubs.length,14);
      assert.ok(clubs.some(c=>c.spec_label==='3I' && c.model_name==='ZU85 Utility Iron'));
      assert.ok(!clubs.some(c=>c.spec_label==='7W'||c.carry_distance||c.total_distance));
      continue;
    }
    assert.ok(clubs.some(c=>bagComparison({category:c.category,brand:c.brand,model:c.model_name,specLabel:c.spec_label,loft:c.loft_label},player)?.slug===slug),player);
  }
}
assert.equal(bagComparison({category:'Fairway Wood',brand:'XXIO',model:'14＋',specLabel:'5W'}),undefined);
assert.equal(bagComparison({category:'Utility',brand:'Callaway',model:'QUANTUM MAX Utility',specLabel:'5U'}),undefined);
for(const [brand,model,loft] of [['PING','G440 K','10.5°'],['PING','G440 MAX','9°'],['TaylorMade','Qi4D LS','9°'],['TaylorMade','Qi4D MAX','10.5°']]){
  assert.equal(bagComparison({category:'Driver',brand,model,loft}),undefined);
}

import {peerBags} from '../src/lib/peerBags.mjs';
const bags=profiles.map(({profile:p,bagItems,sources})=>({
  slug:p.slug,name:p.display_name,year:p.season_year,pro:p.profile_type==='tour_pro',
  sourced:sources.some(s=>s.source_url),clubs:bagItems
}));
const peers=bags.map(p=>peerBags(p,bags));
for(const [i,links] of peers.entries()){
  assert.ok(links.length<=2);
  assert.equal(new Set(links.map(p=>p.slug)).size,links.length);
  for(const peer of links){
    assert.notEqual(peer.slug,bags[i].slug);
    assert.ok(bags.some(b=>b.slug===peer.slug && b.sourced && b.pro && b.year===peer.year));
  }
}
const original={slug:'x',year:2026,sourced:true,pro:true,name:'x',clubs:[{category:'Driver',brand:'PING',model:'G440 MAX Driver',specLabel:'1W'}]};
for(const change of [{sourced:false},{year:null},{pro:false},{clubs:[{...original.clubs[0],model:'G440 MAX Prototype'}]},
  {clubs:[{...original.clubs[0],category:'Fairway Wood',specLabel:'3W'}]}]){
  assert.deepEqual(peerBags(original,[{...original,slug:'y',...change}]),[]);
}
console.log('Peer profiles and links',peers.filter(arr=>arr.length).length,peers.flat().length);
