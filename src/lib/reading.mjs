const aliases = [['ゼクシオ','xxio'],['5u','5h','5ut'],['クアンタム','quantum'],['4u','4h','4ut'],['zstar','zスター','ゼットスター'],['diamond','ダイヤモンド'],['プロv1','prov1'],['プロv1x','prov1x'],['xフォージド','xforged'],['ピン','ping'],['テーラーメイド','taylormade'],['キャロウェイ','callaway'],['スリクソン','srixon'],['タイトリスト','titleist'],['ドライバー','driver','1w'],['ウェッジ','ウエッジ','wedge'],['ユーティリティ','ユーティリティー','ハイブリッド','ut'],['フェアウェイウッド','fw'],['パター','putter']];
const normalize = text => text.normalize('NFKC').toLowerCase().replace(/(\d)度/g,'$1°').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s・‐−-]/g,'');
const terms = aliases.map(group=>group.map(normalize));
export function indexArticle(a) {
  const title=normalize(a.title);
  const content=normalize([a.excerpt,a.body.replace(/\[(?:IMAGE|CALLOUT) [^\]]*\]|https?:\/\/\S+/g,''),a.relatedProfileName,a.seasonYear].join('|'));
  return {a,title,content};
}
export function searchArticles(index,query,category) {
  const words=query.trim().split(/\s+/).map(normalize).filter(Boolean).map(q=>terms.find(group=>group.includes(q))||[q]);
  const results=[];
  for (const {a,title,content} of index) {
    if(category!=='all' && a.articleType!==category) continue;
    let score=0;
    for (const word of words) {
      if(word.some(w=>title.includes(w))) score++;
      else if(!word.some(w=>content.includes(w))) {score=-1;break;}
    }
    if(score>=0) results.push({a,score});
  }
  return results.sort((x,y)=>y.score-x.score || (Date.parse(y.a.publishedAt)||0)-(Date.parse(x.a.publishedAt)||0)).map(r=>r.a);
}
function topics(a) {
  const text=a.title.normalize('NFKC').toLowerCase();
  return new Set(text.match(/g4[34]0|qi(?:4d|35|10)|quantum|elyte|zxi|ventus|diamana|speeder|[1-9](?:w|ut|u|h|i)(?![a-z])|[3-9]番アイアン|ドライバー|アイアン|パター|ウェッジ|ウエッジ|シャフト|ユーティリティ|ハイブリッド|ボール|ロフト|飛距離|スライス|バンカー|アプローチ|パッティング|ゴルフid|golf id/g)||[]);
}
const profile = a=>a.relatedProfileSlug || a.related_profile_slug;
const comparisonFor = new Map([
  ['sakuma-akari-2026-setting-update','i240-single-iron-pros'],
  ['karen-fujita-2026-setting-update','i240-single-iron-pros'],
  ['aihi-takano-2026-setting-update','i240-single-iron-pros'],
  ['kaneda-kumiko-2026-setting-update','g430-hybrid-26-pros'],
  ['g430-hybrid-26-pros','i240-single-iron-pros'],
  ['i240-single-iron-pros','g430-hybrid-26-pros'],
  ['yoshimoto-hikaru-verified-setting-update','stealth-rescue-5u-6u-pros'],
  ['stealth-rescue-5u-6u-pros','erina-hara-2026-setting-update'],
  ['minami-katsu-2026-setting-update','zxi-3w-5w-or-3h'],
  ['zxi-3w-5w-or-3h','suga-fuka-2026-setting-update'],
  ['scottie-scheffler-2026-setting-update','qi4d-7w-9w-pros'],
  ['qi4d-7w-9w-pros','kota-kaneko-2026-setting-update'],
  ['viktor-hovland-2026-setting-update','g440-k-9-loft-adjustment'],
  ['g440-k-9-loft-adjustment','g440-max-vs-k-driver'],
  ['suga-fuka-2026-setting-update','rtz-wedge-loft-gaps'],
  ['hibiki-iriya-2026-setting-update','rtz-wedge-loft-gaps'],
  ['miyuu-yamashita-2026-setting-update','zxi7-zxi5-combo-irons'],
  ['rtz-wedge-loft-gaps','zxi7-zxi5-combo-irons'],
  ['zxi7-zxi5-combo-irons','rtz-wedge-loft-gaps'],
  ['kota-kaneko-2026-setting-update','g440-max-105-shaft-length'],
  ['g440-max-105-shaft-length','g440-max-vs-k-driver'],
  ['g440-max-vs-k-driver','g440-max-105-shaft-length'],
  ['nelly-korda-2026-setting-update','qi4d-core-weight-settings'],
  ['rory-mcilroy-2026-setting-update','qi4d-core-weight-settings'],
  ['kanako-aoki-2026-setting-update','quantum-max-fast-5u-pros'],
  ['yumeno-masada-2026-setting-update','quantum-max-fast-5u-pros'],
  ['quantum-max-fast-5u-pros','quantum-max-fast-5w-4u'],
  ['quantum-max-fast-5w-4u','quantum-max-fast-5u-pros'],
  ['xxio-14-5w-7w-or-hybrid','sakura-koiwai-2026-setting-update'],
  ['sakura-koiwai-2026-setting-update','zxi-ls-9-vs-10-5-pros'],
  ['srixon-zxi-vs-ls-driver-2024','zxi-ls-9-vs-10-5-pros'],
  ['zxi-ls-9-vs-10-5-pros','srixon-zxi-vs-ls-driver-2024'],
  ['lydia-ko-2026-setting-update','g440-max-5w-pro-shafts'],
  ['g440-lst-max-5w','g440-max-5w-pro-shafts'],
  ['g440-max-5w-pro-shafts','g440-lst-max-5w'],
  ['momoka-miura-latest-public-setting','quantum-max-fast-5w-4u'],
  ['saiki-fujita-2026-setting-update','g440-lst-max-5w'],
  ['ai-suzuki-2026-setting-update','g440-lst-max-5w'],
  ['g440-max-3w-4w-5w','g440-lst-max-5w'],
  ['erina-hara-2026-setting-update','g440-max-3w-4w-5w'],
  ['yusaku-hosono-2026-setting-update','g440-max-3w-4w-5w'],
  ['g440-7w-4h-spec-comparison-2026','g440-max-3w-4w-5w'],
  ['kohei-okada-2026-setting-update','srixon-z-star-xv-diamond-2025'],
  ['kokone-yoshimoto-2026-setting-update','srixon-z-star-xv-diamond-2025'],
  ['golf-ball-how-to-choose-driver-iron-wedge-2026','pro-v1-v1x-2025-ball-comparison'],
  ['ball-diagnosis-purpose','pro-v1-v1x-2025-ball-comparison'],
  ['wedge-how-many-amateur-setting-2026','x-forged-wedge-52-58-2026'],
  ['wedge-loft-gapping-basics','x-forged-wedge-52-58-2026'],
]);
export function nextReads(article,articles) {
  const current=topics(article);
  return articles.filter(a=>a.slug!==article.slug).map(a=>{
    if(a.slug==='rtz-wedge-loft-gaps' && article.slug==='kohei-okada-2026-setting-update')return {a,score:90};
    if(a.slug==='zxi7-zxi5-combo-irons' && ['sakura-koiwai-2026-setting-update','hibiki-iriya-2026-setting-update'].includes(article.slug))return {a,score:85};
    if(a.slug==='qi4d-7w-9w-pros' && article.slug==='kota-kaneko-2026-setting-update')return {a,score:90};
    if(a.slug==='g440-k-9-loft-adjustment' && ['ai-suzuki-2026-setting-update','lydia-ko-2026-setting-update','g440-max-vs-k-driver'].includes(article.slug))return {a,score:85};
    if(a.slug==='stealth-rescue-5u-6u-pros' && article.slug==='erina-hara-2026-setting-update')return {a,score:85};
    if(a.slug==='zxi-3w-5w-or-3h' && ['kohei-okada-2026-setting-update','suga-fuka-2026-setting-update'].includes(article.slug))return {a,score:85};
    if(a.slug==='g430-hybrid-26-pros' && article.slug==='sakuma-akari-2026-setting-update')return {a,score:90};
    if(comparisonFor.get(article.slug)===a.slug) return {a,score:100};
    if(a.slug==='g440-max-105-shaft-length' && article.slug==='erina-hara-2026-setting-update')return {a,score:90};
    if(a.slug==='xxio-14-5w-7w-or-hybrid' && ['kokone-yoshimoto-2026-setting-update','sakura-koiwai-2026-setting-update'].includes(article.slug))return {a,score:90};
    let score=profile(a) && profile(a)===profile(article)?20:0;
    for(const term of topics(a)) if(current.has(term)) score+=/\d|^[a-z]/.test(term)?6:2;
    return {a,score};
  }).filter(x=>x.score>0).sort((x,y)=>y.score-x.score || Number((y.a.articleType||y.a.article_type)==='column')-Number((x.a.articleType||x.a.article_type)==='column')).slice(0,3).map(x=>x.a);
}
