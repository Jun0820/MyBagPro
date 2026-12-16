// MyLink destinations issued to MyBagPro only. Do not substitute a different shop or model URL.
const links = {
  TaylorMade: {
    shop:'TAYLORMADE',label:'テーラーメイド',title:'会員特典',offer:'tm-loyalty',
    href:'//ck.jp.ap.valuecommerce.com/servlet/referral?sid=3789994&pid=892777826&vc_url=https%3A%2F%2Fwww.taylormadegolf.jp%2Floyalty',
    pixel:'//ad.jp.ap.valuecommerce.com/servlet/gifbanner?sid=3789994&pid=892777826'
  },
  Victoria: {
    shop:'VICTORIA_GOLF',label:'ヴィクトリアゴルフ',title:'セール一覧',offer:'victoria-sale',
    href:'//ck.jp.ap.valuecommerce.com/servlet/referral?sid=3789994&pid=892777827&vc_url=https%3A%2F%2Fwww.supersports.com%2Fja-jp%2Fgolf%2Fproducts%2F%3Fdiscount%3Dsale',
    pixel:'//ad.jp.ap.valuecommerce.com/servlet/gifbanner?sid=3789994&pid=892777827'
  }
};
export function partnerOffers(host){
  return /^(www\.)?mybagpro\.jp$/i.test(host)?links:null;
}

// MyLink issued for these exact Japanese product pages. Specs are not inventory.
const products = [
  {kind:'Driver',name:'TaylorMade Qi4D Core',specs:[],title:'Qi4D ドライバー',
   href:'//ck.jp.ap.valuecommerce.com/servlet/referral?sid=3789994&pid=892777826&vc_url=https%3A%2F%2Fwww.taylormadegolf.jp%2Ftaylormade-clubs%2FQi4D-%25E3%2583%2589%25E3%2583%25A9%25E3%2582%25A4%25E3%2583%2590%25E3%2583%25BC%2FDW-TH050.html%3Flang%3Dja_JP'},
  {kind:'Fairway Wood',name:'TaylorMade Qi4D',specs:["3W","5W","7W","9W"],title:'Qi4D フェアウェイウッド',
   href:'//ck.jp.ap.valuecommerce.com/servlet/referral?sid=3789994&pid=892777826&vc_url=https%3A%2F%2Fwww.taylormadegolf.jp%2Ftaylormade-clubs%2FQi4D-%25E3%2583%2595%25E3%2582%25A7%25E3%2582%25A2%25E3%2582%25A6%25E3%2582%25A7%25E3%2582%25A4%25E3%2582%25A6%25E3%2583%2583%25E3%2583%2589%2FDW-TH055.html%3Flang%3Dja_JP'},
  {kind:'Fairway Wood',name:'TaylorMade Qi35',specs:["3W","5W","7W"],title:'Qi35 フェアウェイウッド',
   href:'//ck.jp.ap.valuecommerce.com/servlet/referral?sid=3789994&pid=892777826&vc_url=https%3A%2F%2Fwww.taylormadegolf.jp%2Ftaylormade-fairways%2FQi35-%25E3%2583%2595%25E3%2582%25A7%25E3%2582%25A2%25E3%2582%25A6%25E3%2582%25A7%25E3%2582%25A4%25E3%2582%25A6%25E3%2583%2583%25E3%2583%2589%2FDW-TH001.html%3Flang%3Dja_JP'},
  {kind:'Utility',name:'TaylorMade Qi4D Rescue',specs:["2U","3U","4U","5U","6U"],title:'Qi4D レスキュー',
   href:'//ck.jp.ap.valuecommerce.com/servlet/referral?sid=3789994&pid=892777826&vc_url=https%3A%2F%2Fwww.taylormadegolf.jp%2Ftaylormade-clubs%2FQi4D-%25E3%2583%25AC%25E3%2582%25B9%25E3%2582%25AD%25E3%2583%25A5%25E3%2583%25BC%2FDW-TH056.html%3Flang%3Dja_JP'}
];
export function officialProduct(host,kind,name,spec=''){
  if(!partnerOffers(host))return null;
  const item=products.find(p=>p.kind===kind && p.name===name && (!spec || p.specs.includes(spec)));
  if(!item)return null;
  const {shop,label,pixel}=links.TaylorMade;
  return {shop,label,pixel,title:item.title,href:item.href};
}

// Issued MyLinks for complete ALTA J CB BLUE drivers, 10.5° only.
const victoriaDrivers = new Map([
  ['G440 MAX','10878168001'],
  ['G440 K','10901500701'],
  ['G440 LST','10878165201']
]);
export function driverProduct(host,brand,model,loft){
  const partners=partnerOffers(host);
  if(!partners)return null;
  if(brand==='TaylorMade' && model==='Qi4D' && ['9°','10.5°'].includes(loft)){
    const item=officialProduct(host,'Driver','TaylorMade Qi4D Core');
    return {...item,text:'テーラーメイド公式でQi4D ドライバーを見る',
      note:'公式サイトで'+loft+'を選び、左右とシャフトをご確認ください。'};
  }
  const code=victoriaDrivers.get(model);
  if(brand!=='PING'||!code||loft!=='10.5°')return null;
  const {shop,label,pixel}=partners.Victoria;
  return {shop,label,pixel,title:model,
    href:'//ck.jp.ap.valuecommerce.com/servlet/referral?sid=3789994&pid=892777827&vc_url=https%3A%2F%2Fwww.supersports.com%2Fja-jp%2Fgolf%2Fproducts%2FB-'+code+'%2F',
    text:'ヴィクトリアゴルフで'+model+'を見る',
    note:'市販例　10.5°・ALTA J CB BLUE。左右と硬さは商品ページでご確認ください。'};
}
