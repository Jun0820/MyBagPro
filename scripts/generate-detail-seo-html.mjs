import {peerBags} from '../src/lib/peerBags.mjs';
import {playerSeo} from '../src/lib/profileHighlights.mjs';
import { catalogFields, clubLabel, guideShaft } from '../src/lib/equipmentDisplay.mjs';
import { nextReads } from '../src/lib/reading.mjs';
import comparisons from '../src/data/productComparisons.json' with {type:'json'};
import covers from '../src/data/articleCovers.json' with {type:'json'};
import picks from '../src/data/homePicks.json' with {type:'json'};
import { catalogDescription, catalogNote, driverKind, loftKey, flexKey } from '../src/lib/driverCatalog.mjs';
import buy from '../src/data/qi4d-buy.json' with {type:'json'};
import { driverGuides, loftLabel, tournament, shaftGuides } from '../src/lib/driverGuides.mjs';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
import { profiles, articles, site as siteUrl, golf, pages, golfPages } from './search-pages.mjs';
import { esc as escapeHtml, snapshot, playerBody, articleBody, articleList, proList, navigation, golfLinks } from './search-content.mjs';

const readShell = name => fs.readFileSync(path.join(distDir,name+'.html'),'utf8');
const saveShell = (name,html) => fs.writeFileSync(path.join(distDir,name+'.html'),html);
const fallbackImage = `${siteUrl}/article-visuals/golf-bag-course.jpg`;

const stripText = (value) =>
  String(value ?? '')
    .replace(/\[IMAGE[^\]]+\]/g, ' ')
    .replace(/\[CALLOUT[^\]]+\]/g, ' ')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[-*]\s+/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const truncate = (value, fallback) => {
  const text = stripText(value || fallback);
  if (text.length <= 120) return text;
  return `${text.slice(0, 117)}...`;
};

const replaceTag = (html, pattern, replacement) => html.replace(pattern, () => replacement);

const replaceMeta = (html, attr, name, content) => {
  const escaped = escapeHtml(content);
  const selector = `${attr}="${name}"`;
  const pattern = new RegExp(`<meta\\s+${selector}\\s+content="[^"]*"\\s*/?>`, 'i');
  const replacement = `<meta ${selector} content="${escaped}" />`;
  if (pattern.test(html)) return html.replace(pattern, () => replacement);
  return html.replace('</head>', () => `  ${replacement}\n</head>`);
};

const replaceCanonical = (html, url) => {
  const escaped = escapeHtml(url);
  const pattern = /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i;
  const replacement = `<link rel="canonical" href="${escaped}" />`;
  if (pattern.test(html)) return html.replace(pattern, () => replacement);
  return html.replace('</head>', () => `  ${replacement}\n</head>`);
};

const applySeo = (html, { title, description, canonical, image = fallbackImage, type = 'website' }) => {
  const brand = canonical.startsWith(golf+'/') ? 'Golf ID' : 'MyBagPro';
  const fullTitle = title.endsWith('| '+brand) ? title : `${title} | ${brand}`;
  let next = html;
  next = replaceTag(next, /<title>.*?<\/title>/i, `<title>${escapeHtml(fullTitle)}</title>`);
  next = replaceCanonical(next, canonical);
  next = replaceMeta(next, 'name', 'description', description);
  next = replaceMeta(next, 'property', 'og:title', fullTitle);
  next = replaceMeta(next, 'property', 'og:description', description);
  next = replaceMeta(next, 'property', 'og:url', canonical);
  next = replaceMeta(next, 'property', 'og:type', type);
  next = replaceMeta(next, 'property', 'og:site_name', brand);
  next = replaceMeta(next, 'property', 'og:image', image);
  next = replaceMeta(next, 'name', 'twitter:title', fullTitle);
  next = replaceMeta(next, 'name', 'twitter:description', description);
  next = replaceMeta(next, 'name', 'twitter:image', image);
  return next;
};

const writeHtml = (urlPath, html) => {
  const outputDir = path.join(distDir, urlPath.replace(/^\/+/, ''));
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, 'index.html'), html);
};

const guideLink = g => `<a href="${g.path}">${escapeHtml(g.title)}</a>`;
const guideNav = '<nav><p><a href="'+buy.path+'">'+escapeHtml(buy.title)+'</a></p>'+driverGuides.map(g=>'<p>'+guideLink(g)+'</p>').join('')+'</nav>';
const generateProsHtml = () => {
  const shell = readShell(pages['/pros']);
  let count = 0;

  const peerInputs=profiles.map(({profile:p,bagItems,sources})=>({
    slug:p.slug,name:p.display_name,year:p.season_year,pro:p.profile_type==='tour_pro',
    clubs:bagItems,sourced:sources.some(s=>s.source_url)
  }));
  for (const profilePackage of profiles) {
    const profile = profilePackage.profile || {};
    if (!profile.slug || !profile.display_name) continue;
    const {title,description}=playerSeo({slug:profile.slug,name:profile.display_name,seasonYear:profile.season_year,
      summary:profile.summary,clubs:profilePackage.bagItems || []});
    const canonical = `${siteUrl}/pros/${profile.slug}`;
    const html = applySeo(shell, { title, description, canonical, image: `${siteUrl}/article-visuals/clubs-grass.jpg` });
    const relatedGuides = driverGuides.filter(g=>(g.model || g===tournament || shaftGuides.includes(g)) && g.rows.some(r=>r.slug===profile.slug));
    const peers=peerBags(peerInputs.find(p=>p.slug===profile.slug),peerInputs);
    const peerHtml=peers.length?'<nav><h2>同じモデルを使う選手の番手表</h2>'+peers.map(p=>
      '<p><a href="'+siteUrl+'/pros/'+encodeURIComponent(p.slug)+'#clubs">'+escapeHtml([p.name,p.year+'年',p.spec,p.model,p.loft].filter(Boolean).join(' '))+'</a></p>'
    ).join('')+'</nav>':'';
    writeHtml(`/pros/${profile.slug}`, snapshot(html,title,playerBody(profilePackage)+peerHtml+relatedGuides.map(g=>'<p>'+guideLink(g)+'</p>').join(''),siteUrl,{
      '@type':'ProfilePage', name:title, url:canonical, description,
      mainEntity:{'@type':'Person',name:profile.display_name},
    }));
    count += 1;
  }

  return count;
};

const generateArticleHtml = () => {
  const shell = readShell(pages['/articles']);
  let count = 0;

  for (const article of articles) {
    if (!article.slug || !article.title) continue;
    const title = article.title;
    const description = truncate(
      article.excerpt || article.body,
      'プロ・インフルエンサー・一般ゴルファーのクラブセッティングを比較し、My Bagからクラブ構成や課題を診断できます。'
    );
    const canonical = `${siteUrl}/articles/${article.slug}`;
    const html = applySeo(shell, { title, description, canonical, image: siteUrl+(covers[article.slug]?.url || (comparisons.includes(article.slug)?'/og-logo.png':'/article-visuals/green-flag.jpg')), type: 'article' });
    const more=nextReads(article,articles);
    const links=more.length?'<nav aria-label="関連記事"><h2>あわせて読みたい記事</h2>'+more.map(a=>'<p><a href="/articles/'+a.slug+'">'+escapeHtml(a.title)+'</a></p>').join('')+'</nav>':'';
    writeHtml(`/articles/${article.slug}`, snapshot(html,title,articleBody(article)+links,siteUrl,{
      '@type':'Article', image:covers[article.slug] ? siteUrl+covers[article.slug].url : undefined, headline:title, url:canonical, description,
      datePublished:article.published_at || article.publishedAt || undefined,
      publisher:{'@type':'Organization',name:'MyBagPro'},
    }));
    count += 1;
  }

  return count;
};

const prosCount = generateProsHtml();
const articleCount = generateArticleHtml();
console.log(`Generated detail SEO HTML: ${prosCount} pro pages, ${articleCount} article pages.`);

const myHome = readShell('mybagpro');
const golfHome = readShell('index');
const homeLinks = [
  ...picks.players.map(([slug,name,year,model,loft])=>{
    const pkg=profiles.find(e=>e.profile.slug===slug);
    if (pkg?.profile.display_name!==name || String(pkg.profile.season_year)!==year ||
      !pkg.bagItems.some(c=>c.category==='Driver' && c.model_name===model && c.loft_label===loft))
      throw Error('Review home player: '+slug);
    return ['/pros/'+slug,name+' '+year+'年 1W '+clubLabel({category:'Driver',model}).full+' '+loft];
  }),
  ...driverGuides.filter(g=>g.slug.match(/^(g440|qi4d|quantum)-2026$/)).map(g=>[g.path,g.family+' '+g.rows.length+'人のロフト・シャフト']),
  ...picks.stories.map(([slug,title,,image])=>{
    if (!articles.some(a=>a.slug===slug) || !fs.existsSync(path.join(distDir,'article-visuals',image+'.jpg'))) throw Error('Review home story: '+slug);
    return ['/articles/'+slug,title];
  })
];
saveShell(pages['/'],snapshot(myHome,'MyBagPro｜プロと自分のクラブセッティングを比較',
  '<p>プロのクラブを、番手ごとに見比べる。選手名・クラブ名・シャフト名から探し、ドライバーやボールの診断に進めます。</p>'+navigation+'<ul>'+homeLinks.map(([path,label])=>'<li><a href="'+escapeHtml(path)+'">'+escapeHtml(label)+'</a></li>').join('')+'</ul>'));
saveShell(pages['/pros'],snapshot(readShell(pages['/pros']),'プロのクラブセッティング一覧',navigation+proList));
saveShell(pages['/articles'],snapshot(readShell(pages['/articles']),'クラブセッティングとクラブ選びの記事',navigation+articleList));
saveShell(golfPages['/'],snapshot(golfHome,'あなたのゴルフを、1ページで伝える。',
  '<p>Golf IDはスコアや使用クラブ、SNSをまとめて、QRコードでコーチや同伴者に共有できるゴルフプロフィールです。</p>'+golfLinks,golf));
saveShell(golfPages['/create'],snapshot(readShell(golfPages['/create']),'Golf IDを作る',
  '<p>スコアやクラブセッティングをまとめて共有するプロフィールを作成します。入力にはJavaScriptが必要です。</p>'+golfLinks,golf));

function landing(base, route, title, description, body) {
  const isGolf = base === golf;
  const template = (isGolf ? golfHome : myHome).replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g,'');
  const shell = applySeo(template, {title,description,canonical:base+route,image:base+'/article-visuals/golf-bag-course.jpg'});
  const templateHtml = route==='/clubs/drivers'
    ? shell.replace('</head>','<link rel="preload" href="/driver-records.json" as="fetch" crossorigin></head>') : shell;
  const html = snapshot(templateHtml,title,'<p>'+escapeHtml(description)+'</p>'+body,base);
  if (route.startsWith('/clubs/drivers/')) writeHtml(route,html);
  else saveShell((isGolf ? golfPages : pages)[route],html);
}
landing(golf,'/explore','みんなのGolf IDを見る','公開されているGolf IDから、スコア、ヘッドスピード、My Bag、SNSリンクの見せ方を参考にできます。',golfLinks);
landing(siteUrl,'/rankings','プロの使用ギアランキング 2026｜クラブ・シャフト・ボール',
  '出典付きの2026年版番手表から、掲載プロの使用人数をモデル別に集計しています。複数番手に同じモデルがあっても選手ごとに1人と数えます。',
  '<p>ドライバー、FW、UT、アイアン、ウェッジ、パター、1Wシャフト、ボールの8部門。各順位を開くと使用選手を確認できます。</p>'+navigation);
landing(siteUrl,'/sitemap','サイトマップ','MyBagPro の主要ページ一覧です。',navigation);
const records = profiles.flatMap(({profile:p,bagItems,sources})=>bagItems
  .filter(c=>c.category==='Driver' && c.model_name && sources.some(s=>s.source_url) && p.season_year)
  .map(c=>({year:String(p.season_year), slug:p.slug, name:p.display_name,
    ...catalogFields(c),kind:driverKind(c.model_name,c.spec_label)})))
  .sort((a,b)=>b.year-a.year || a.model.localeCompare(b.model,'ja'));
fs.writeFileSync(path.join(distDir,'driver-records.json'),JSON.stringify(records));
landing(siteUrl,'/clubs/drivers','プロの使用ドライバー一覧',
  catalogDescription,
  '<details><summary>比較ガイド</summary>'+guideNav+'</details><p>年は番手表の対象年で、現在の使用状況とは異なる場合があります。</p><ul>'+records.map(r=>
    `<li><a href="/pros/${r.slug}">${escapeHtml(r.name)}（${escapeHtml(r.year)}年）</a> ${escapeHtml(r.model)}${r.kind==="ミニ"?"（ミニドライバー）":""}<br>ロフト　${escapeHtml(r.loft || '記載なし')}　シャフト　${escapeHtml(r.shaft || '記載なし')}　フレックス　${escapeHtml(r.flex)}</li>`
  ).join('')+'</ul><p>'+escapeHtml(catalogNote)+'</p>');
console.log('Driver records:',records.length);

landing(siteUrl,buy.path,buy.title,buy.description,
  '<h2>右用・標準モデルの掲載例</h2>'+buy.examples.map(e=>
    '<p><a href="'+escapeHtml(e.url)+'">'+escapeHtml(e.name+' '+e.shaft+' '+e.spec)+'</a></p>').join('')+
  '<p>'+escapeHtml(buy.source)+'</p>'+buy.notes.map(n=>'<p>'+escapeHtml(n)+'</p>').join('')+
  '<p>総額の計算にはJavaScriptが必要です。</p><a href="/clubs/drivers/qi4d">Qi4Dの使用選手と仕様</a>');
for (const guide of driverGuides) {
  const rows = guide.rows.map(r=>
    `<tr><th scope="row"><a href="/pros/${r.slug}">${escapeHtml(r.name)}</a></th><td>${escapeHtml(clubLabel({category:'Driver',model:r.model}).full)} ${escapeHtml(loftLabel(r))}</td><td>${escapeHtml(guideShaft(r.shaft))}</td><td>2026年 ${escapeHtml(r.when)} <a href="${escapeHtml(r.url)}">${escapeHtml(r.source)}</a></td></tr>`
  ).join('');
  landing(siteUrl,guide.path,guide.title,guide.description,
    '<p>'+escapeHtml(guide.note)+'</p><table><caption>選手別のロフトとシャフト</caption><thead><tr><th>選手</th><th>モデル・ロフト</th><th>シャフト</th><th>取材・出典</th></tr></thead><tbody>'+
    rows+'</tbody></table><h2>集計方法と対象範囲</h2><p>'+escapeHtml(guide.method)+'</p>'+guideNav+'<a href="/clubs/drivers">ドライバー一覧へ</a>');
}
