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
