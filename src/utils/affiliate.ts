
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
    return retailLinks(item, '10.5°', '10.5°');
}

type Offer = {
    key:string; note:string; rakuten:string|null; amazon:string|null; yahoo:string|null;
};

function retailLinks(item:Offer, spec:string, loft?:string) {
    if (!/^(www\.)?mybagpro\.jp$/i.test(window.location.hostname)) return;
    const {sid,pid} = getYahooTracking();
    return {
        key:item.key, note:item.note, spec, loft,
        RAKUTEN: item.rakuten ? rakutenAffiliateUrl('https://item.rakuten.co.jp/'+item.rakuten+'/') : null,
        AMAZON: item.amazon ? 'https://www.amazon.co.jp/dp/'+item.amazon+'?tag='+getAmazonTag() : null,
        YAHOO: item.yahoo ? 'https://ck.jp.ap.valuecommerce.com/servlet/referral?sid='+sid+'&pid='+pid+
            '&vc_url='+encodeURIComponent('https://store.shopping.yahoo.co.jp/'+item.yahoo+'.html') : null,
    };
}

// 2026-12-26. One ASIN selects one variant. Shared marketplace pages require a number choice.
type Wood = {
    brand:string; model:string; category:string; shaft:string; key:string;
    rakuten:string|null; yahoo:string|null;
    options:Record<string, [loft:string, asin:string|null, flex?:string]>;
};
const woods:Wood[] = [
    {brand:'PING', model:'G440 MAX Fairway Wood', category:'Fairway Wood', shaft:'ALTA J CB BLUE', key:'g440_max',
        rakuten:'alpen/6110610115', yahoo:'golfshop-champ/g440max-fw-alta-skn',
        options:{'3W':['15°',null], '4W':['17°',null], '5W':['19°','B0DTHS6TC6','SR'], '7W':['21°',null]}},
    {brand:'SRIXON', model:'ZXi Fairway Wood', category:'Fairway Wood', shaft:'Diamana ZXi', key:'zxi',
        rakuten:null, yahoo:null,
        options:{'3W':['15°','B0DGJGNS4L','SR'], '5W':['18°','B0DGJP1P4Q','S']}},
    {brand:'CALLAWAY', model:'QUANTUM MAX FAST Fairway Wood', category:'Fairway Wood', shaft:'SPDSTAR 40', key:'quantum_fast',
        rakuten:'callawaygolf/bp_011728_ss40', yahoo:'alpen-group/6110861416',
        options:{'3W':['16°',null], '5W':['19°','B0GF15TWGP','SR']}},
    {brand:'CALLAWAY', model:'QUANTUM MAX FAST Hybrid', category:'Utility', shaft:'SPDSTAR 50', key:'quantum_fast',
        rakuten:'callawaygolf/bp_011746_ss50', yahoo:'puresuto/cal-ut-quam6',
        options:{'4U':['22°','B0GF13ZYNJ','SR'], '5U':['25°','B0GF1DKMYP','S']}},
];

export function woodListing(club:{category:string; brand?:string; model:string; loft?:string; specLabel?:string; sourceNote?:string}) {
    const spec=club.specLabel;
    if (!spec || /プロト|試作|左用|レフティ|支給品/.test(club.sourceNote||'')) return;
    const row=woods.find(r=>r.category===club.category && r.brand===club.brand?.toUpperCase() && r.model===club.model);
    if (!row || !Object.hasOwn(row.options,spec)) return;
    const [loft,amazon,flex]=row.options[spec];
    if (club.loft && club.loft!==loft) return;
    const number=spec.replace('U','H');
    const choice=row.rakuten ? '楽天・Yahoo!では'+number+'（#'+spec[0]+'）を選択。' : '';
    const note=row.shaft+'。'+choice+(flex?'Amazonは'+flex+'。':'');
    return retailLinks({...row, amazon, key:row.key+'_'+spec.toLowerCase(), note}, spec+'（'+loft+'）',loft);
}

const dozens = [
    {model:'TITLEIST PRO V1X', year:'2025', key:'pro_v1x_25', note:'Amazon・Yahoo!はハイナンバーです。',
        rakuten:'himaraya/0001241737set',amazon:'B0DVLJVFSD',yahoo:'joylandgolfshop/tl25-pv1x-wt-hn1'},
    {model:'SRIXON Z-STAR XV', year:'2025', key:'zstar_xv_25', note:'',
        rakuten:'himaraya/0001237649set',amazon:'B0DKMZKGQY',yahoo:'golftown/dun-20250117-003'},
    {model:'CALLAWAY CHROME TOUR X', year:'2026', key:'chrome_tour_x_26', note:'楽天市場では色とラインの有無を選べます。',
        rakuten:'ogawagolf/cw-b-ctx-2026',amazon:'B0FX38GY76',yahoo:'arigaen/029-26-chrmtrx-wht'},
];

export function ballListing(term:string) {
    const name=term.toUpperCase().replace(/^スリクソン /,'SRIXON ').replace(/ ゴルフボール$/,'');
    const item=dozens.find(r=>name===r.model || name===r.model+' '+r.year);
    if (!item) return;
    const note=(name===item.model?'選手の使用年式は未確認です。':'')+item.note;
    return retailLinks({...item,note},item.year+'年モデル・1ダース（12球）');
}
