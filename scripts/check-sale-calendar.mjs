import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {saleCalendar,membershipNote} from '../src/lib/saleCalendar.mjs';
const at=t=>saleCalendar(Date.parse('2026-12-'+t+'+09:00')).map(o=>o.shop+o.status);
assert.deepEqual(at('17T23:59:59'),['RAKUTEN予告','YAHOO予告']);
assert.deepEqual(at('18T00:00:00'),['RAKUTEN開催中','YAHOO開催中']);
assert.deepEqual(at('19T00:00:00'),['YAHOO開催中']);
assert.deepEqual(at('21T01:59:59'),['YAHOO開催中']);
assert.deepEqual(at('21T02:00:00'),[]);
assert.ok(!membershipNote(Date.parse('2027-01-01T00:00:00+09:00')).includes('10％'));
const bundle=await build({entryPoints:['src/utils/affiliate.ts'],bundle:true,format:'esm',write:false,define:{'import.meta.env':'{}'}});
const {campaignUrl}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
globalThis.window={location:{hostname:'www.mybagpro.jp'}};
const rak=new URL(campaignUrl('RAKUTEN')),yah=new URL(campaignUrl('YAHOO')),amz=new URL(campaignUrl('AMAZON'));
assert.equal(rak.searchParams.get('pc'),'https://event.rakuten.co.jp/campaign/rank/point/');
assert.equal(rak.searchParams.get('m'),rak.searchParams.get('pc'));
assert.equal(yah.searchParams.get('vc_url'),'https://shopping.yahoo.co.jp/promotion/sale/ppf/');
assert.equal(yah.searchParams.get('sid'),'3789994');
assert.equal(yah.searchParams.get('pid'),'892759777');
assert.equal(amz.searchParams.get('tag'),'mybagprojp-22');
assert.equal(amz.pathname,'/gp/goldbox');
console.log('JST campaign boundaries, coupon expiry and MyBagPro shop URLs passed');

import {partnerOffers,officialProduct} from '../src/lib/partnerOffers.mjs';
for(const host of ['golfid.jp','www.golfid.jp','localhost','mybagpro.jp.invalid']){
  assert.equal(partnerOffers(host),null);
}
for(const host of ['mybagpro.jp','www.mybagpro.jp']){
  const approved=partnerOffers(host);
  assert.deepEqual(Object.keys(approved),['TaylorMade','Victoria']);
  for(const [name,id,destination] of [
    ['TaylorMade','892777826','https://www.taylormadegolf.jp/loyalty'],
    ['Victoria','892777827','https://www.supersports.com/ja-jp/golf/products/?discount=sale']
  ]){
    const link=new URL('https:'+approved[name].href);
    const pixel=new URL('https:'+approved[name].pixel);
    assert.equal(link.hostname,'ck.jp.ap.valuecommerce.com');
    assert.equal(pixel.hostname,'ad.jp.ap.valuecommerce.com');
    for(const url of [link,pixel]){
      assert.equal(url.searchParams.get('sid'),'3789994');
      assert.equal(url.searchParams.get('pid'),id);
    }
    assert.equal(link.searchParams.get('vc_url'),destination);
  }
}
console.log('MyBagPro only, both approved MyLink destinations and matching pixels verified');
const host='www.mybagpro.jp';
for(const [kind,model,spec,id] of [
  ['Driver','TaylorMade Qi4D Core','','050'],
  ['Fairway Wood','TaylorMade Qi4D','9W','055'],
  ['Fairway Wood','TaylorMade Qi35','5W','001'],
  ['Utility','TaylorMade Qi4D Rescue','6U','056']
]){
  const item=officialProduct(host,kind,model,spec);
  assert.deepEqual(officialProduct('mybagpro.jp',kind,model),item);
  assert.equal(officialProduct('golfid.jp',kind,model),null);
  assert.equal(officialProduct(host,kind,model+' MAX'),null);
  assert.equal(officialProduct(host,'Iron',model),null);
  const url=new URL('https:'+item.href);
  assert.equal(url.hostname,'ck.jp.ap.valuecommerce.com');
  assert.equal(item.pixel,partnerOffers(host).TaylorMade.pixel);
  assert.equal(url.searchParams.get('pid'),'892777826');
  assert.equal(url.searchParams.get('sid'),'3789994');
  const dest=new URL(url.searchParams.get('vc_url'));
  assert.equal(dest.origin,'https://www.taylormadegolf.jp');
  assert.ok(decodeURIComponent(dest.pathname).endsWith('/'+item.title.replace(' ','-')+'/DW-TH'+id+'.html'));
}
assert.equal(officialProduct(host,'Fairway Wood','TaylorMade Qi35','9W'),null);
console.log('Verified four exact product matches and excluded unsupported specs');

import {driverProduct} from '../src/lib/partnerOffers.mjs';
for(const [model,id] of [['G440 MAX','10878168001'],['G440 K','10901500701'],['G440 LST','10878165201']]){
  const item=driverProduct(host,'PING',model,'10.5°');
  const url=new URL('https:'+item.href);
  assert.equal(url.hostname,'ck.jp.ap.valuecommerce.com');
  assert.equal(url.searchParams.get('sid'),'3789994');
  assert.equal(url.searchParams.get('pid'),'892777827');
  assert.equal(url.searchParams.get('vc_url'),'https://www.supersports.com/ja-jp/golf/products/B-'+id+'/');
  assert.equal(item.pixel,partnerOffers(host).Victoria.pixel);
  assert.match(item.note,/ALTA J CB BLUE/);
  assert.ok(item.text.endsWith(model+'の現在の価格を見る'));
  for(const loft of ['9°','','10.5°(+1°)'])assert.equal(driverProduct(host,'PING',model,loft),null);
  assert.equal(driverProduct('golfid.jp','PING',model,'10.5°'),null);
}
assert.equal(driverProduct(host,'PING','G440 K HL','10.5°'),null);
assert.equal(driverProduct(host,'TaylorMade','Qi4D LS','9°'),null);
assert.equal(driverProduct(host,'TaylorMade','Qi4D','9°').href,officialProduct(host,'Driver','TaylorMade Qi4D Core').href);
console.log('Verified Victoria drivers and loft exclusions');

import {comparisonItem} from '../src/lib/partnerOffers.mjs';
for(const [model,id] of [
  ['Titleist Pro V1','ogawagolf/tl-prov1-2025'],['Titleist Pro V1x','0001241737set'],
  ['スリクソン Z-STAR','0001237648set'],['スリクソン Z-STAR XV','0001237649set'],
  ['スリクソン Z-STAR ダイヤモンド','0001237650set'],['Srixon Z-STAR Diamond','0001237650set']
]){
  const term=model+' 2025 ゴルフボール';
  assert.equal(comparisonItem(host,term).url,'https://item.rakuten.co.jp/'+(id.includes('/')?id:'himaraya/'+id)+'/');
  assert.equal(comparisonItem(host,term).spec,'12球');
  assert.match(comparisonItem(host,term).label,/12球入りの現在の価格を見る$/);
  assert.equal(comparisonItem('golfid.jp',term),null);
  for(const year of ['',' 2023',' 2027',' レフトダッシュ 2025'])
    assert.equal(comparisonItem(host,model+year+' ゴルフボール'),null);
}
for(const spec of ['52-10-SG','54-10-CG','58-10-CG']){
  const item=comparisonItem(host,'Callaway X FORGED ウェッジ 2026 '+spec.slice(0,2)+'°');
  assert.equal(item.spec,spec);
  assert.ok(item.label.endsWith(spec.slice(0,2)+'°の現在の価格を見る'));
  assert.equal(item.url,'https://item.rakuten.co.jp/callawaygolf/bp_012141_ns950/');
}
assert.equal(comparisonItem(host,'Callaway X FORGED ウェッジ 2026 56°'),null);
console.log('Verified ball years, dozen listings and wedge selections');
