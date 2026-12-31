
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
    amazonUsed?:boolean; query?:string;
    key:string; note:string; rakuten:string|null; amazon:string|null; yahoo:string|null;
};

function retailLinks(item:Offer, spec:string, loft?:string) {
    if (!/^(www\.)?mybagpro\.jp$/i.test(window.location.hostname)) return;
    const {sid,pid} = getYahooTracking();
    return {
        key:item.key, note:item.note, spec, loft, amazonUsed:item.amazonUsed, query:item.query,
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
    options:Record<string, [loft:string, asin:string|null, flex?:string, amazonShaft?:string]>;
};
const woods:Wood[] = [
    {brand:'TAYLORMADE',model:'STEALTH Rescue',category:'Utility',shaft:'',key:'stealth_rescue',
        rakuten:null,yahoo:null,options:{'4U':['22°','B09PTK7GDM',undefined,'スチール（硬さ未確認）'],
            '5U':['25°','B09PTXRLTV','R','TENSEI RED TM60'],
            '6U':['28°','B09PTKMY7K',undefined,'スチール（硬さ未確認）']}},
    {brand:'PING',model:'G430 Hybrid',category:'Utility',shaft:'',key:'g430_hybrid',
        rakuten:null,yahoo:null,options:{'4U':['22°','B09259SD72','S','PING TOUR 2.0 CHROME 85'],
            '5U':['26°','B09259HN6R',undefined,'N.S.PRO 950GH neo（硬さ未確認）']}},
    {brand:'PING',model:'G425 Hybrid',category:'Utility',shaft:'',key:'g425_hybrid',
        rakuten:null,yahoo:null,options:{'4U':['22°','B09W4CSQW3',undefined,'ALTA J CB SLATE（硬さ未確認）']}},
    {brand:'PING', model:'G440 MAX Fairway Wood', category:'Fairway Wood', shaft:'ALTA J CB BLUE', key:'g440_max',
        rakuten:'alpen/6110610115', yahoo:'golfshop-champ/g440max-fw-alta-skn',
        options:{'3W':['15°','B0DTHSJC5P','S','PING TOUR 2.0 CHROME 65'],
            '4W':['17°','B0DTHQ7C8C','SR'], '5W':['19°','B0DTHS6TC6','SR'],
            '7W':['21°','B0DTHSKKW8','X','PING TOUR 2.0 BLACK 75']}},
    {brand:'SRIXON', model:'ZXi Fairway Wood', category:'Fairway Wood', shaft:'Diamana ZXi', key:'zxi',
        rakuten:null, yahoo:null,
        options:{'3W':['15°','B0DGJGNS4L','SR'], '5W':['18°','B0DGJP1P4Q','S']}},
    {brand:'CALLAWAY', model:'QUANTUM MAX FAST Fairway Wood', category:'Fairway Wood', shaft:'SPDSTAR 40', key:'quantum_fast',
        rakuten:'callawaygolf/bp_011728_ss40', yahoo:'alpen-group/6110861416',
        options:{'3W':['16°','B0GDZXWC65','SR'], '5W':['19°','B0GF15TWGP','SR']}},
    {brand:'CALLAWAY', model:'QUANTUM MAX FAST Hybrid', category:'Utility', shaft:'SPDSTAR 50', key:'quantum_fast',
        rakuten:'callawaygolf/bp_011746_ss50', yahoo:'puresuto/cal-ut-quam6',
        options:{'4U':['22°','B0GF13ZYNJ','SR'], '5U':['25°','B0GF1DKMYP','S']}},
];

export function woodListing(club:{category:string; brand?:string; model:string; loft?:string; specLabel?:string; sourceNote?:string}) {
    const pingHybrid=club.brand?.toUpperCase()==='PING' && /^G4(25|30) Hybrid$/i.test(club.model);
    const spec=pingHybrid ? club.specLabel?.replace(/^([45])H$/,'$1U') : club.specLabel;
    if (!spec || /プロト|試作|左用|レフティ|支給品/.test(club.sourceNote||'')) return;
    const model=pingHybrid ? club.model.toUpperCase().replace('HYBRID','Hybrid') : club.model==='Stealth Rescue'?'STEALTH Rescue':club.model;
    const row=woods.find(r=>r.category===club.category && r.brand===club.brand?.toUpperCase() && r.model===model);
    if (!row || !Object.hasOwn(row.options,spec)) return;
    const [loft,amazon,flex,amazonShaft]=row.options[spec];
    if (club.loft && club.loft!==loft) return;
    if (row.key==='stealth_rescue' || pingHybrid) {
        if (!amazonShaft || !club.loft) return;
        const amazonUsed=row.key==='stealth_rescue' && spec==='5U';
        const note=(pingHybrid?'':'初代モデル。')+'Amazonは'+amazonShaft+(flex?'（'+flex+'）':'')+
            (amazonUsed?'、確認時は右用の中古です。':'。')+
            '商品ページで'+spec[0]+'番・'+loft+'と左右を確認してください。';
        return retailLinks({...row,amazon,amazonUsed,note,key:row.key+'_'+spec.toLowerCase()},
            club.specLabel+'（'+loft+'）',loft);
    }
    const number=spec.replace('U','H');
    const choice=row.rakuten ? '楽天・Yahoo!では'+number+'（#'+spec[0]+'）を選択。' : '';
    const note=amazonShaft
        ? '右用。Amazonは'+amazonShaft+'（'+flex+'）、楽天・Yahoo!は'+row.shaft+'の'+number+'を選択。'
        : row.shaft+'。'+choice+(flex?'Amazonは'+flex+'。':'');
    return retailLinks({...row, amazon, key:row.key+'_'+spec.toLowerCase(), note}, spec+'（'+loft+'）',loft);
}

// A ranking groups multiple builds. Only resolve a product after an explicit choice.
export function rankedClubListing(kind:string,name:string,option:string) {
    if(kind==='Driver' && option==='10.5°'){
        const item=driverListings.find(r=>r.brand+' '+r.model===name);
        if(item)return driverListing({...item,category:kind,loft:option});
    }
    if(kind==='Wedge' && name==='Cleveland RTZ' && /^(46|48|50|52|54|56|58|60)度$/.test(option)){
        const loft=option.replace('度','°');
        return shortGameListing({brand:'Cleveland',category:kind,model:'RTZ',specLabel:loft,loft},'');
    }
    if(kind==='Iron' && name==='SRIXON ZXi7' && option==='4番単品')return zxi7Single();
    if(kind==='Fairway Wood'){
        const item=woods.find(r=>r.category===kind && r.brand+' '+r.model.replace(/ Fairway Wood$/,'')===name);
        if(item && Object.hasOwn(item.options,option))return woodListing({...item,specLabel:option});
    }
}

const dozens = [
    {model:'BRIDGESTONE TOUR B X',year:'2026',key:'tour_b_x_26',note:'Amazonはホワイト。TOUR B Xの表記と球数をご確認ください。',
        rakuten:'atomicgolf/2601-emih',amazon:'B0GGHFM65L',yahoo:'tommy-golf/bs-tourb-26x'},
    {model:'BRIDGESTONE TOUR B X',year:'2024',key:'tour_b_x_24',exactYear:true,
        note:'Amazonはパールホワイト。',rakuten:null,amazon:'B0CSPHLK9J',yahoo:null},
    {model:'BRIDGESTONE TOUR B XS',year:'2026',key:'tour_b_xs_26',
        note:'Amazonはホワイト。TOUR B XSの表記と球数をご確認ください。',rakuten:null,amazon:'B0GGHF12TC',yahoo:null},
    {model:'BRIDGESTONE TOUR B XS イエロー',year:'2026',key:'tour_b_xs_yellow_26',
        note:'Amazonはイエロー。TOUR B XSの表記と球数をご確認ください。',rakuten:null,amazon:'B0GGHW9162',yahoo:null},
    {model:'TITLEIST PRO V1',year:'2025',key:'pro_v1_25',
        note:'Amazonはハイナンバー、楽天はローナンバーです。',rakuten:'ogawagolf/tl-prov1-2025',amazon:'B0DVLBVZ7F',yahoo:null},
    {model:'TITLEIST PRO V1X', year:'2025', key:'pro_v1x_25', note:'Amazon・Yahoo!はハイナンバーです。',
        rakuten:'himaraya/0001241737set',amazon:'B0DVLJVFSD',yahoo:'joylandgolfshop/tl25-pv1x-wt-hn1'},
    {model:'SRIXON Z-STAR', year:'2025', key:'zstar_25', note:'Amazonはホワイトです。',
        rakuten:'himaraya/0001237648set',amazon:'B0DKMX1NWX',yahoo:null},
    {model:'SRIXON Z-STAR DIAMOND', year:'2025', key:'zstar_diamond_25', note:'Amazonはホワイトです。',
        rakuten:'himaraya/0001237650set',amazon:'B0DKN57K4T',yahoo:null},
    {model:'SRIXON Z-STAR XV', year:'2025', key:'zstar_xv_25', note:'',
        rakuten:'himaraya/0001237649set',amazon:'B0DKMZKGQY',yahoo:'golftown/dun-20250117-003'},
    {model:'CALLAWAY CHROME TOUR X', year:'2026', key:'chrome_tour_x_26', note:'楽天市場では色とラインの有無を選べます。',
        rakuten:'ogawagolf/cw-b-ctx-2026',amazon:'B0FX38GY76',yahoo:'arigaen/029-26-chrmtrx-wht'},
];

export function ballListing(term:string, context:'player'|'ranking'='player') {
    const name=term.toUpperCase().replace(/^スリクソン /,'SRIXON ').replace(/ ゴルフボール$/,'')
        .replace(/^SRIXON Z-STAR ダイ[アヤ]モンド(?= |$)/,'SRIXON Z-STAR DIAMOND');
    const item=dozens.find(r=>(!r.exactYear && name===r.model) || name===r.model+' '+r.year);
    if (!item) return;
    const note=(context==='player' && name===item.model?'選手の使用年式は未確認です。':'')+item.note;
    return retailLinks({...item,note},item.year+'年モデル・1ダース（12球）');
}

function zxi7Single(){
    return retailLinks({key:'zxi7_4i',query:'ZXi7 アイアン 単品 4番',
        note:'右用、MODUS³ TOUR 105（S）。Amazonは確認時に中古です。',
        rakuten:null,amazon:'B0DGJXMW6X',amazonUsed:true,yahoo:'cocoadvance/yam241010-26'},'4番単品（22°）','22°');
}

// Retail examples checked 2026-12-27. Do not infer a grind from a player's loft.
export function shortGameListing(club:{category:string;brand?:string;model:string;loft?:string;specLabel?:string;sourceNote?:string}, slug:string) {
    const {category,model,loft,specLabel:spec,sourceNote}=club;
    const brand=club.brand?.toUpperCase();
    if (/左用|レフティ|left.hand|ツアーラック|tour rack|カスタムグラインド/i.test(sourceNote||'')) return;
    if (category==='Putter' && brand==='ODYSSEY' && (!spec || spec==='PT') &&
        ['DAMASCUS MILLED SEVEN CH','オデッセイ DAMASCUS MILLED #7 CHパター'].includes(model)) {
        return retailLinks({key:'seven_ch34',query:'DAMASCUS MILLED SEVEN CH パター',
            note:'右用。長さとネック形状をご確認ください。',rakuten:'callawaygolf/bp_011567_stl90',
            amazon:'B0GWCLSB45',yahoo:'alpen-group/6503861816'},'SEVEN CH 34インチ');
    }
    if (brand==='SRIXON') {
        if (category==='Iron' && model==='ZX5 Mk II Iron' && spec==='6I〜PW' && slug==='erina-hara')
            return retailLinks({key:'zx5mk2_set',query:'ZX5 Mk II アイアン セット',
                note:'掲載構成に5番を加えた右用。Amazonは確認時に中古で、シャフトは950GH neo DST（S）です。',
                rakuten:null,amazon:'B0BG67CJ8T',amazonUsed:true,yahoo:null},'5番〜PWの6本セット');
        if (category==='Iron' && ['ZXi7 Iron','ZXi7'].includes(model) && spec==='4I' && (!loft||loft==='22°') &&
            ['kohei-okada','yosuke-tsukada'].includes(slug))
            return zxi7Single();
        if (slug==='kohei-okada' && model==='Z-Forged II Iron' &&
            ((category==='Iron' && /^[5-9]I$/.test(spec||'')) || (category==='Wedge' && spec==='PW')))
            return retailLinks({key:'zforged2_set',query:'Z-FORGED II アイアン セット',
                note:'右用。楽天はDynamic Gold DST、AmazonはKBS TOUR（S）。単品販売ではありません。',
                rakuten:'auc-ovdgolf/zfg2-5p-dgd-',amazon:'B0BQ2R18L2',yahoo:null},'5番〜PWの6本セット');
    }
    if (category!=='Wedge' || !loft || !spec || (spec!==loft && !/^[AGLS]W$/.test(spec)) ||
        /プロト|prototype|調整|曲げ|特注|削り|グラインド|grind/i.test(sourceNote||'')) return;
    if (brand==='CLEVELAND' && ['RTZ','RTZ Wedge'].includes(model) && /^(46|48|50|52|54|56|58|60)°$/.test(loft)) {
        const used:Record<string,string>={'48°':'B0DKNWZ881','50°':'B0DKNWP46J','54°':'B0DKNWP471'};
        const asin:Record<string,string>={...used,'56°':'B0DKNVK28C','58°':'B0DGK4FNJB','60°':'B0DGK4RDD4'};
        const full=loft==='56°'||loft==='58°';
        const yahoo=full?'jypers/201700678357':loft==='60°'?'golfersinn/rtz950ghneo':
            ['48°','52°'].includes(loft)?'tsuruya-sp/010208030030941':null;
        return retailLinks({key:'rtz_'+loft.slice(0,2),query:'RTZ ウェッジ '+loft.replace('°','度'),
            amazonUsed:!!used[loft],
            note:'右用、MID 10°（950GH neo）。'+(used[loft]?'Amazonは確認時に中古です。':'')+(full?'Yahoo!のみFULL 12°（Dynamic Gold）。':'')+'販売店でロフトとソールを選んでください。',
            rakuten:'dunlopdch/rtztsneo',amazon:asin[loft]||null,yahoo},'RTZ '+loft,loft);
    }
    if (brand==='CALLAWAY' && model==='X FORGED Wedge' && spec===loft && /^(48|52|54|58)°$/.test(loft)) {
        const grind=['48°','52°'].includes(loft)?'SG':'CG';
        return retailLinks({key:'xforged_'+loft.slice(0,2),query:'X FORGED ウェッジ 2026 '+loft.replace('°','度'),
            note:'右用、MODUS³ TOUR 105（S）。販売店でロフトとソールを選んでください。',
            rakuten:'callawaygolf/bp_012141_tr105',amazon:null,yahoo:null},'2026年モデル '+loft+'（10° '+grind+'）',loft);
    }
}


// Match the complete editorial product label before reusing a numbered player listing.
export function articleAmazonOffer(brand:string, model:string) {
    const term=brand+' '+model;
    if (['Titleist Pro V1 2025 ゴルフボール','Titleist Pro V1x 2025 ゴルフボール','スリクソン Z-STAR XV 2025 ゴルフボール',
        'スリクソン Z-STAR 2025 ゴルフボール','スリクソン Z-STAR ダイヤモンド 2025 ゴルフボール'].includes(term)) {
        const listing=ballListing(term);
        if (!listing?.AMAZON) return;
        return {url:listing.AMAZON,description:listing.spec+(brand==='Titleist'?'・ハイナンバー':'')};
    }
    const item=articleWoods.get(term);
    if (!item) return;
    const [key,specLabel]=item;
    const wood=woods.find(row=>row.key===key && Object.hasOwn(row.options,specLabel));
    if (!wood) return;
    const [loft,,flex,shaft]=wood.options[specLabel];
    const listing=woodListing({...wood,specLabel,loft});
    if (!listing?.AMAZON) return;
    return {url:listing.AMAZON,description:(listing.amazonUsed?'確認時は中古・右用　':'')+(shaft||wood.shaft)+(flex?'（'+flex+'）':'')};
}

const articleWoods=new Map<string,[string,string]>([
    ['PING G430 ハイブリッド 5U 26度',['g430_hybrid','5U']],
    ['テーラーメイド ステルス レスキュー 5U 25度',['stealth_rescue','5U']],
    ['テーラーメイド ステルス レスキュー 6U 28度',['stealth_rescue','6U']],
    ['スリクソン ZXi フェアウェイウッド 5W 18度',['zxi','5W']],
    ['Callaway QUANTUM MAX FAST フェアウェイウッド 5W メンズ',['quantum_fast','5W']],
    ['Callaway QUANTUM MAX FAST ユーティリティ 4H メンズ',['quantum_fast','4U']],
    ['キャロウェイ QUANTUM MAX FAST ユーティリティ 4H メンズ',['quantum_fast','4U']],
    ['キャロウェイ QUANTUM MAX FAST ユーティリティ 5H メンズ',['quantum_fast','5U']],
    ...['3W','4W','5W','7W'].map((spec):[string,[string,string]]=>
        ['PING G440 MAX フェアウェイウッド '+spec,['g440_max',spec]]),
]);
