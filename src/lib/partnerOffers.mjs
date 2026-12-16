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
