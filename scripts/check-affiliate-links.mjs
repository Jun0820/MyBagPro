// Offline checks. Never request an affiliate URL.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { profiles } from './search-pages.mjs';
import { clubSearch, driverVariant, retailNotice } from '../src/lib/clubSearch.mjs';

const source=fs.readFileSync('src/utils/affiliate.ts','utf8').replaceAll('import.meta.env','({})');
const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
for(const hostname of ['mybagpro.jp','www.mybagpro.jp','golfid.jp','www.golfid.jp']){
  const golf=hostname.endsWith('golfid.jp');
  const ctx={exports:{},window:{location:{hostname}}};
  vm.runInNewContext(js,ctx);
  const {getAffiliateUrl,campaignUrl}=ctx.exports;
  const tag=golf?'golfidjp-22':'mybagprojp-22';
  assert.equal(new URL(campaignUrl('AMAZON')).searchParams.get('tag'),tag);
  for(const [brand,model,asin,store,yahoo] of [
    ['PING','G440 MAX','B0DT5RB5Z5','victoriagolf/108781680014',null],
    ['Srixon','ZXi LS','B0DGJWPR9D','golfplaza72/zxilsdr-diamanazxi50s','aprice/4907913414800'],
    ['Callaway','QUANTUM MAX FAST','B0GF1455KS','r-golf/6010861416','alpen-group/6010861416'],
  ]){
    const base={brand,model:model+' Driver',loft:'10.5°',category:'Driver',specLabel:'1W'};
    const lookup=ctx.exports.driverListing;
    for(const bad of [{loft:'9°'},{loft:''},{category:'Fairway Wood'},{brand:'other'},{model:model+' Prototype'},{specLabel:'3W'}])
      assert.equal(lookup({...base,...bad}),undefined);
    const item=lookup(base);
    if(golf){assert.equal(item,undefined);continue;}
    assert.equal(item.AMAZON,'https://www.amazon.co.jp/dp/'+asin+'?tag='+tag);
    const r=new URL(item.RAKUTEN);
    for(const param of ['pc','m'])assert.equal(r.searchParams.get(param),'https://item.rakuten.co.jp/'+store+'/');
    if(!yahoo){assert.equal(item.YAHOO,null);continue;}
    const y=new URL(item.YAHOO);
    assert.equal(y.searchParams.get('vc_url'),'https://store.shopping.yahoo.co.jp/'+yahoo+'.html');
    assert.equal(y.searchParams.get('sid'),'3789994');
    assert.equal(y.searchParams.get('pid'),'892759777');
  }
  const {woodListing,ballListing}=ctx.exports;
  const woods=[
    ['PING','G440 MAX Fairway Wood','3W','15°','B0DTHSJC5P'],
    ['PING','G440 MAX Fairway Wood','4W','17°','B0DTHQ7C8C'],
    ['PING','G440 MAX Fairway Wood','5W','19°','B0DTHS6TC6'],
    ['PING','G440 MAX Fairway Wood','7W','21°','B0DTHSKKW8'],
    ['Srixon','ZXi Fairway Wood','3W','15°','B0DGJGNS4L'],
    ['Srixon','ZXi Fairway Wood','5W','18°','B0DGJP1P4Q'],
    ['Callaway','QUANTUM MAX FAST Fairway Wood','3W','16°','B0GDZXWC65'],
    ['Callaway','QUANTUM MAX FAST Fairway Wood','5W','19°','B0GF15TWGP'],
    ['Callaway','QUANTUM MAX FAST Hybrid','4U','22°','B0GF13ZYNJ'],
    ['Callaway','QUANTUM MAX FAST Hybrid','5U','25°','B0GF1DKMYP']
  ];
  function verify(row,asin,marketplaces=true){
    if(golf){assert.equal(row,undefined);return;}
    assert.equal(row.AMAZON,asin?'https://www.amazon.co.jp/dp/'+asin+'?tag='+tag:null);
    if(!marketplaces){assert.equal(row.RAKUTEN,null);assert.equal(row.YAHOO,null);return;}
    const y=new URL(row.YAHOO),r=new URL(row.RAKUTEN);
    assert.equal(y.searchParams.get('sid'),'3789994');
    assert.equal(y.searchParams.get('pid'),'892759777');
    assert.equal(new URL(y.searchParams.get('vc_url')).hostname,'store.shopping.yahoo.co.jp');
    assert.equal(new URL(r.searchParams.get('pc')).hostname,'item.rakuten.co.jp');
    assert.equal(r.searchParams.get('m'),r.searchParams.get('pc'));
  }
  for(const [brand,model,specLabel,loft,asin] of woods){
    const c={brand,model,specLabel,loft,category:specLabel.endsWith('U')?'Utility':'Fairway Wood'};
    verify(woodListing(c),asin,brand!=='Srixon');
    for(const bad of [{category:'Driver'},{loft:'13.5°'},{specLabel:'1W'},{sourceNote:'左用'},{model:model+' Prototype'}])
      assert.equal(woodListing({...c,...bad}),undefined);
  }
  for(const [model,year,asin] of [['Titleist Pro V1x','2025','B0DVLJVFSD'],['Srixon Z-STAR XV','2025','B0DKMZKGQY'],['Callaway CHROME TOUR X','2026','B0FX38GY76']]){
    for(const suffix of ['',' '+year]){
      const row=ballListing(model+suffix+' ゴルフボール');
      verify(row,asin);
      if(!golf){assert.equal(row.note.includes('未確認'),!suffix);assert.match(row.spec,/1ダース/);}
    }
    for(const suffix of [' 2023',' 2027',' レフトダッシュ','+',' イエロー'])
      assert.equal(ballListing(model+suffix+' ゴルフボール'),undefined);
  }
  for(const year of ['',' 2026'])verify(ballListing('Bridgestone TOUR B X'+year+' ゴルフボール'),'B0GGHFM65L');
  for(const [term,asin] of [['TOUR B X 2024','B0CSPHLK9J'],['TOUR B XS','B0GGHF12TC'],['TOUR B XS イエロー','B0GGHW9162']])
    verify(ballListing('Bridgestone '+term+' ゴルフボール'),asin,false);
  for(const year of ['',' 2025']){
    const v=ballListing('Titleist Pro V1'+year+' ゴルフボール');
    if(golf){assert.equal(v,undefined);continue;}
    assert.equal(v.AMAZON,'https://www.amazon.co.jp/dp/B0DVLBVZ7F?tag='+tag);
    assert.equal(new URL(v.RAKUTEN).searchParams.get('pc'),'https://item.rakuten.co.jp/ogawagolf/tl-prov1-2025/');
    assert.equal(v.YAHOO,null);
  }
  for(const name of ['Titleist Pro V1 Left Dot','Titleist Pro V1 2023','Bridgestone TOUR B XS 2024','Bridgestone TOUR B XS Just-in Alignment'])
    assert.equal(ballListing(name+' ゴルフボール'),undefined);
  for(const suffix of ['S 2023',' 2025',' コーポレート',' ロストボール'])
    assert.equal(ballListing('Bridgestone TOUR B X'+suffix+' ゴルフボール'),undefined);
  const find=ctx.exports.shortGameListing;
  const stealth={brand:'TaylorMade',category:'Utility',model:'STEALTH Rescue'};
  for(const [specLabel,loft,asin] of [['4U','22°','B09PTK7GDM'],['5U','25°','B09PTXRLTV'],['6U','28°','B09PTKMY7K']]){
    verify(woodListing({...stealth,specLabel,loft}),asin,false);
    for(const bad of [{model:'STEALTH 2 Rescue'},{loft:'24°'},{loft:undefined},{sourceNote:'左用'}])
      assert.equal(woodListing({...stealth,specLabel,loft,...bad}),undefined);
  }
  verify(woodListing({...stealth,model:'Stealth Rescue',specLabel:'4U',loft:'22°'}),'B09PTK7GDM',false);
  assert.equal(woodListing({...stealth,specLabel:'5U',loft:'25°'})?.amazonUsed,golf?undefined:true);
  for(const [model,specLabel,loft,id] of [['G430 Hybrid','4U','22°','B09259SD72'],
    ['G430 HYBRID','5U','26°','B09259HN6R'],['G425 Hybrid','4U','22°','B09W4CSQW3']]){
    const c={brand:'PING',category:'Utility',model,specLabel,loft};
    verify(woodListing(c),id,false);
    verify(woodListing({...c,specLabel:specLabel.replace('U','H')}),id,false);
    for(const bad of [{category:'Fairway Wood'},{brand:'Srixon'},{model:'G440 Hybrid'},{loft:undefined},
      {loft:'23°'},{specLabel:'3U'},{sourceNote:'レフティ'}])assert.equal(woodListing({...c,...bad}),undefined);
  }
  const set={brand:'Srixon',model:'Z-Forged II Iron',category:'Iron'};
  for(const specLabel of ['5I','6I','7I','8I','9I','PW']){
    const item=find({...set,specLabel,category:specLabel==='PW'?'Wedge':'Iron'},'kohei-okada');
    assert.equal(item?.AMAZON,golf?undefined:'https://www.amazon.co.jp/dp/B0BQ2R18L2?tag='+tag);
  }
  assert.equal(find({...set,specLabel:'4I'},'kohei-okada'),undefined);
  const offer=ctx.exports.articleAmazonOffer;
  for(const [model,id,item] of [['Z-STAR','B0DKMX1NWX','0001237648set'],['Z-STAR ダイヤモンド','B0DKN57K4T','0001237650set']]){
    const expected=golf?undefined:'https://www.amazon.co.jp/dp/'+id+'?tag='+tag;
    assert.equal(offer('スリクソン',model+' 2025 ゴルフボール')?.url,expected);
    const row=ballListing('Srixon '+model.replace('ダイヤモンド','Diamond')+' ゴルフボール');
    assert.equal(row?.AMAZON,expected);
    if(!golf){
      assert.match(row.note,/未確認/);
      assert.ok(decodeURIComponent(row.RAKUTEN).includes('himaraya/'+item));
      assert.equal(row.YAHOO,null);
    }
    for(const suffix of [' 2023',' イエロー',' DIVIDE',' 2027',' ロストボール'])
      assert.equal(ballListing('スリクソン '+model+suffix+' ゴルフボール'),undefined);
  }
  assert.equal(offer('キャロウェイ','QUANTUM MAX FAST ユーティリティ 5H メンズ')?.url,
    golf?undefined:'https://www.amazon.co.jp/dp/B0GF1DKMYP?tag='+tag);
  assert.equal(offer('PING','G440 LST フェアウェイウッド 5W'),undefined);
  assert.equal(offer('テーラーメイド','ステルス レスキュー 5U 25度')?.url,
    golf?undefined:'https://www.amazon.co.jp/dp/B09PTXRLTV?tag='+tag);
  assert.equal(offer('テーラーメイド','ステルス2 レスキュー 5U 25度'),undefined);
  const rtz={brand:'Cleveland',category:'Wedge',model:'RTZ Wedge',specLabel:'56°',loft:'56°'};
  for(const [loft,id] of [['48°','B0DKNWZ881'],['50°','B0DKNWP46J'],['54°','B0DKNWP471'],['52°',null]]){
    const item=find({...rtz,specLabel:loft,loft},'kohei-okada');
    assert.equal(item?.AMAZON,golf?undefined:id?'https://www.amazon.co.jp/dp/'+id+'?tag='+tag:null);
    if(!golf) assert.equal(item.amazonUsed,!!id);
  }
  const seven={brand:'Odyssey',category:'Putter',model:'DAMASCUS MILLED SEVEN CH'};
  const iron={brand:'Srixon',category:'Iron',model:'ZXi7 Iron',specLabel:'4I'};
  assert.equal(find(rtz,'kohei-okada')?.AMAZON,golf?undefined:'https://www.amazon.co.jp/dp/B0DKNVK28C?tag='+tag);
  assert.equal(find(seven,'momoka-miura')?.AMAZON,golf?undefined:'https://www.amazon.co.jp/dp/B0GWCLSB45?tag='+tag);
  assert.equal(find(iron,'kohei-okada')?.amazonUsed,golf?undefined:true);
  for (const bad of [{loft:'58°'},{specLabel:'56-12'},{model:'RTZ Tour Rack'},{sourceNote:'特注'}])
    assert.equal(find({...rtz,...bad},'kohei-okada'),undefined);
  assert.equal(find({...iron,specLabel:'5I'},'kohei-okada'),undefined);
  assert.equal(find({...seven,model:'DAMASCUS MILLED SEVEN DB'},'momoka-miura'),undefined);
  let n=0;
  for (const {profile,bagItems} of profiles) for(const c of bagItems){
    const club={brand:c.brand,category:c.category,model:c.model_name,specLabel:c.spec_label,loft:c.loft_label};
    if(!club.model || club.category==='Wedge' || retailNotice(profile.slug,club)) continue;
    const search=clubSearch(profile.slug,club);
    const variant=search.params.search_trial==='category_20261217'?null:driverVariant(club);
    const brand=variant?.brand||club.brand||'',term=variant?.term||search.term;
    const query=(brand+' '+term).trim().replace(/\s+/g,' ');
    const [amazon,rakuten,yahoo]=['AMAZON','RAKUTEN','YAHOO'].map(id=>new URL(getAffiliateUrl(brand,term,id)));
    assert.equal(amazon.origin,'https://www.amazon.co.jp');
    assert.equal(amazon.searchParams.get('tag'),tag);
    assert.equal(amazon.searchParams.get('k'),query);
    assert.equal(rakuten.origin,'https://hb.afl.rakuten.co.jp');
    assert.equal(rakuten.searchParams.get('pc'),rakuten.searchParams.get('m'));
    assert.equal(decodeURIComponent(rakuten.searchParams.get('pc')),'https://search.rakuten.co.jp/search/mall/'+query);
    assert.equal(yahoo.origin,'https://ck.jp.ap.valuecommerce.com');
    assert.equal(yahoo.searchParams.get('sid'),golf?'3789995':'3789994');
    assert.equal(yahoo.searchParams.get('pid'),golf?'892759779':'892759777');
    const dest=new URL(yahoo.searchParams.get('vc_url'));
    assert.equal(dest.origin,'https://shopping.yahoo.co.jp');
    assert.equal(dest.searchParams.get('p'),query);
    n++;
  }
  assert.ok(n>0);
  console.log(hostname,n,'club queries, three shops verified');
}
