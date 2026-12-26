
const defaultAmazonTag = import.meta.env.VITE_AMAZON_ASSOCIATE_TAG?.trim() || 'funrecipe02-22';
// Shared bundle: use the actual host, including both www and apex domains.
const getAmazonTag = () => {
    const host = typeof window === 'undefined' ? '' : window.location.hostname.toLowerCase();
    if (/^(www\.)?mybagpro\.jp$/.test(host)) return 'mybagprojp-22';
    if (/^(www\.)?golfid\.jp$/.test(host)) return 'golfidjp-22';
    return defaultAmazonTag;
};

const configuredRakutenId = import.meta.env.VITE_RAKUTEN_AFFILIATE_ID?.trim();
// The production environment still contains the superseded public tracking ID.
const RAKUTEN_AFFILIATE_ID = !configuredRakutenId || configuredRakutenId === '1f433d4e.d742b51d.1f433d4f.c13174af'
    ? '1e362ee6.40782372.1e362ee7.795c5e52'
    : configuredRakutenId;
// Site-specific MyLink pairs issued by ValueCommerce on 2026-11-27.
const getYahooTracking = () => {
    const hostname = typeof window === 'undefined' ? '' : window.location.hostname.toLowerCase();
    return /^(www\.)?golfid\.jp$/.test(hostname)
        ? { sid: '3789995', pid: '892759779' }
        : { sid: '3789994', pid: '892759777' };
};

export type AffiliateShopId = 'AMAZON' | 'RAKUTEN' | 'RAKUTEN_GOLF_PARTNER' | 'RAKUTEN_GOLF_PARTNER_ANNEX' | 'YAHOO';

const normalizeShopId = (shop: AffiliateShopId | string = 'RAKUTEN'): AffiliateShopId => {
    const normalized = shop.toUpperCase();
    if (normalized === 'AMAZON') return 'AMAZON';
    if (normalized === 'YAHOO') return 'YAHOO';
    if (normalized === 'RAKUTEN_GOLF_PARTNER') return 'RAKUTEN_GOLF_PARTNER';
    if (normalized === 'RAKUTEN_GOLF_PARTNER_ANNEX') return 'RAKUTEN_GOLF_PARTNER_ANNEX';
    return 'RAKUTEN';
};

const rakutenAffiliateUrl = (targetUrl: string): string => {
    const target = encodeURIComponent(targetUrl);
    return `https://hb.afl.rakuten.co.jp/hgc/${RAKUTEN_AFFILIATE_ID}/?pc=${target}&m=${target}`;
};

export const getRakutenAffiliateUrl = (targetUrl: string): string => rakutenAffiliateUrl(targetUrl);

export const getAffiliateUrl = (brand: string, modelName: string, shop: AffiliateShopId | string = 'RAKUTEN'): string => {
    const queryText = `${brand} ${modelName}`.trim().replace(/\s+/g, ' ');
    const query = encodeURIComponent(queryText);
    const shopId = normalizeShopId(shop);

    switch (shopId) {
        case 'AMAZON':
            return `https://www.amazon.co.jp/s?k=${query}&tag=${getAmazonTag()}`;
        case 'RAKUTEN':
            return rakutenAffiliateUrl(`https://search.rakuten.co.jp/search/mall/${query}`);
        case 'RAKUTEN_GOLF_PARTNER':
            // Rakuten Golf Partner (Shop ID: 226919)
            return rakutenAffiliateUrl(`https://search.rakuten.co.jp/search/mall/${query}/?sid=226919`);
        case 'RAKUTEN_GOLF_PARTNER_ANNEX':
            // Rakuten Golf Partner Annex (Shop ID: 285653)
            return rakutenAffiliateUrl(`https://search.rakuten.co.jp/search/mall/${query}/?sid=285653`);
        case 'YAHOO':
            const { sid, pid } = getYahooTracking();
            const yahooTarget = encodeURIComponent(`https://shopping.yahoo.co.jp/search?p=${query}`);
            return `https://ck.jp.ap.valuecommerce.com/servlet/referral?sid=${sid}&pid=${pid}&vc_url=${yahooTarget}`;
        default:
            return `https://www.google.com/search?q=${query}`;
    }
};

export const AFFILIATE_SHOPS = [
    { id: 'RAKUTEN', name: '楽天市場', icon: '🛍️', color: 'bg-red-600' },
    { id: 'YAHOO', name: 'Yahoo!', icon: '📱', color: 'bg-orange-500' },
    { id: 'AMAZON', name: 'Amazon', icon: '📦', color: 'bg-slate-800' },
    { id: 'RAKUTEN_GOLF_PARTNER', name: 'Golf Partner', icon: '⛳️', color: 'bg-green-600' },
    { id: 'RAKUTEN_GOLF_PARTNER_ANNEX', name: 'Golf Partner 別館', icon: '🏢', color: 'bg-emerald-600' }
] as const;

// Only reviewed destinations. Manufacturer pages don't use marketplace tracking.
export function campaignUrl(shop:'RAKUTEN'|'YAHOO'|'AMAZON'){
    if(shop==='RAKUTEN')return rakutenAffiliateUrl('https://event.rakuten.co.jp/campaign/rank/point/');
    if(shop==='AMAZON')return 'https://www.amazon.co.jp/gp/goldbox?tag='+getAmazonTag();
    const {sid,pid}=getYahooTracking();
    return 'https://ck.jp.ap.valuecommerce.com/servlet/referral?sid='+sid+'&pid='+pid+'&vc_url='+encodeURIComponent('https://shopping.yahoo.co.jp/promotion/sale/ppf/');
}

// Reviewed 2026-12-26. Retail examples only. Never generalise to another loft or generation.
const driverListings = [
    {
        brand: 'PING', model: 'G440 MAX', key: 'g440_max',
        rakuten: 'victoriagolf/108781680014', amazon: 'B0DT5RB5Z5', yahoo: null,
        note: 'ALTA J CB BLUE。楽天市場は10.5°を選択、AmazonはS。Yahoo!は検索結果です。',
    },
    {
        brand: 'SRIXON', model: 'ZXi LS', key: 'zxi_ls',
        rakuten: 'golfplaza72/zxilsdr-diamanazxi50s', amazon: 'B0DGJWPR9D', yahoo: 'aprice/4907913414800',
        note: '楽天市場はDiamana ZXi 50（S）の10.5°を選択。AmazonはVENTUS ZXi（S）、Yahoo!はVENTUS ZXi 6（S）。',
    },
    {
        brand: 'CALLAWAY', model: 'QUANTUM MAX FAST', key: 'quantum_max_fast',
        rakuten: 'r-golf/6010861416', amazon: 'B0GF1455KS', yahoo: 'alpen-group/6010861416',
        note: 'SPDSTAR 40。AmazonはSR、楽天市場とYahoo!は硬さを選択できます。',
    },
] as const;

export function driverListing(club: {category:string; brand?:string; model:string; loft?:string; specLabel?:string}) {
    if (!/^(www\.)?mybagpro\.jp$/i.test(window.location.hostname) ||
        club.category !== 'Driver' || (club.specLabel && club.specLabel !== '1W') || club.loft !== '10.5°') return;
    const item = driverListings.find(row => row.brand === club.brand?.toUpperCase() &&
        (club.model === row.model || club.model === row.model+' Driver'));
    if (!item) return;
    const {sid,pid} = getYahooTracking();
    return {
        key: item.key, note: item.note,
        RAKUTEN: rakutenAffiliateUrl('https://item.rakuten.co.jp/'+item.rakuten+'/'),
        AMAZON: 'https://www.amazon.co.jp/dp/'+item.amazon+'?tag='+getAmazonTag(),
        YAHOO: item.yahoo ? 'https://ck.jp.ap.valuecommerce.com/servlet/referral?sid='+sid+'&pid='+pid+
            '&vc_url='+encodeURIComponent('https://store.shopping.yahoo.co.jp/'+item.yahoo+'.html') : null,
    };
}
