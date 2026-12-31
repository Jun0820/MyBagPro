import { CarryChart } from '../components/CarryChart';
import {CarryGaps} from '../components/CarryGaps';
import {bagLink} from '../lib/profileHighlights.mjs';
import {ComparisonItem} from '../components/ComparisonItem';
import {DriverProductLink} from '../components/DriverProductLink';
import {ProductPhotos} from '../components/ProductPhotos';
import {ShopDisclosure} from '../components/ShopDisclosure';
import { nextReads } from '../lib/reading.mjs';
import { Fragment } from 'react';
import { articleProducts } from '../data/editorialArticles';
import { AFFILIATE_SHOPS, getAffiliateUrl, articleAmazonOffer } from '../utils/affiliate';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, FileText } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { getBrandConfigByKey } from '../config/brand';
import { fetchPublishedArticleBySlug, fetchPublishedArticles, type PublicArticle } from '../lib/articles';
import { trackEvent, trackShopLink } from '../lib/analytics';
import { articleCover, getArticleVisual, isGenericArticleImage } from '../lib/articleVisuals';
import { fetchPublishedSettingProfileBySlug, type PublicSettingProfile } from '../lib/contentProfiles';
import { saveRecentlyViewed } from '../lib/recentlyViewed';
import { applySeo, getSeoPath, removeStructuredData, setStructuredData, toAbsoluteUrl } from '../lib/seo';
import { getTournamentSpotlightByArticleSlug } from '../lib/tournamentSpotlights';

const articleTypeLabel: Record<PublicArticle['articleType'], string> = {
  news: 'お知らせ',
  update: '更新情報',
  column: '読みもの',
};

const formatPublishedAt = (publishedAt: string | null) => {
  if (!publishedAt) return '公開日未設定';
  return new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(publishedAt));
};

const stripArticleText = (value: string) =>
  value
    .replace(/\[IMAGE[^\]]+\]/g, ' ')
    .replace(/\[CALLOUT[^\]]+\]/g, ' ')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[-*]\s+/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const buildArticleDescription = (article: PublicArticle) => {
  const normalized = (article.excerpt || stripArticleText(article.body)).replace(/\s+/g, ' ').trim();
  if (!normalized) return 'MyBagProのクラブセッティング記事です。プロや人気ゴルファーの14本から、自分のクラブ選びのヒントを確認できます。';
  if (normalized.length <= 120) return normalized;
  return `${normalized.slice(0, 117)}...`;
};

type RichArticleBlock =
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'heading'; content: string }
  | { type: 'paragraph'; content: string }
  | { type: 'bullets'; items: string[] }
  | { type: 'callout'; title: string; content: string }
  | { type: 'diagram'; lines: string[] }
  | { type: 'image'; url: string; alt: string; caption?: string };

const imagePattern = /^\[IMAGE\s+url="([^"]+)"\s+alt="([^"]+)"(?:\s+caption="([^"]+)")?\]$/;
const calloutPattern = /^\[CALLOUT\s+title="([^"]+)"\]$/;

// Only explicit Markdown links and known site paths become anchors. Never render raw HTML.
const safeArticleHref = (value: string) => /^(https?:\/\/|\/(?!\/))/.test(value) && !/[\\\u0000-\u0020]/.test(value) ? value : null;
const renderArticleText = (value: string) => value.split(/(\[[^\]]+\]\([^)]+\)|(?<![a-zA-Z0-9:/])\/(?:pros|articles|clubs)\/[a-z0-9/-]+)/g).map((part, i) => {
  const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
  const href = safeArticleHref(match ? match[2] : part.startsWith('/') ? part : '');
  return href ? <a key={i} href={href} className="font-bold text-golf-700 underline underline-offset-4 break-words" rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}>{match ? match[1] : part}</a> : <Fragment key={i}>{part}</Fragment>;
});
const tableCells = (line: string) => line.trim().replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim());

const parseRichArticleBody = (body: string): RichArticleBlock[] => {
  const lines = body.split('\n');
  const blocks: RichArticleBlock[] = [];
  let index = 0;

  while (index < lines.length) {
    const rawLine = lines[index];
    const line = rawLine.trim();

    if (!line) {
      index += 1;
      continue;
    }

    const imageMatch = line.match(imagePattern);
    if (imageMatch) {
      blocks.push({
        type: 'image',
        url: imageMatch[1],
        alt: imageMatch[2],
        caption: imageMatch[3] || undefined,
      });
      index += 1;
      continue;
    }

    if (line.startsWith('|') && /^\|?\s*:?-{3,}/.test(lines[index + 1]?.trim() || '')) {
      const headers = tableCells(line);
      index += 2;
      const rows: string[][] = [];
      while (index < lines.length && lines[index].trim().startsWith('|')) {
        rows.push(tableCells(lines[index]));
        index += 1;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    if (line.startsWith('## ')) {
      blocks.push({ type: 'heading', content: line.replace(/^##\s+/, '') });
      index += 1;
      continue;
    }

    const calloutMatch = line.match(calloutPattern);
    if (calloutMatch) {
      index += 1;
      const contentLines: string[] = [];
      while (index < lines.length && lines[index].trim() !== '[/CALLOUT]') {
        contentLines.push(lines[index]);
        index += 1;
      }
      blocks.push({
        type: 'callout',
        title: calloutMatch[1],
        content: contentLines.join('\n').trim(),
      });
      index += 1;
      continue;
    }

    if (line === '[DIAGRAM]') {
      index += 1;
      const diagramLines: string[] = [];
      while (index < lines.length && lines[index].trim() !== '[/DIAGRAM]') {
        if (lines[index].trim()) {
          diagramLines.push(lines[index].trim());
        }
        index += 1;
      }
      blocks.push({ type: 'diagram', lines: diagramLines });
      index += 1;
      continue;
    }

    if (line.startsWith('- ')) {
      const items: string[] = [];
      while (index < lines.length && lines[index].trim().startsWith('- ')) {
        items.push(lines[index].trim().replace(/^- /, ''));
        index += 1;
      }
      blocks.push({ type: 'bullets', items });
      continue;
    }

    const paragraphLines: string[] = [rawLine];
    index += 1;
    while (index < lines.length) {
      const nextLine = lines[index].trim();
      if (
        !nextLine ||
        nextLine.startsWith('## ') ||
        (nextLine.startsWith('|') && /^\|?\s*:?-{3,}/.test(lines[index + 1]?.trim() || '')) ||
        nextLine.startsWith('- ') ||
        nextLine === '[DIAGRAM]' ||
        nextLine.match(calloutPattern) ||
        nextLine.match(imagePattern)
      ) {
        break;
      }
      paragraphLines.push(lines[index]);
      index += 1;
    }

    blocks.push({
      type: 'paragraph',
      content: paragraphLines.join('\n').trim(),
    });
  }

  return blocks;
};

export const ArticleDetailPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { slug } = useParams<{ slug: string }>();
  const articleBrand = getBrandConfigByKey('mybagpro');
  const [article, setArticle] = useState<PublicArticle | null>(null);
  const [relatedArticles, setRelatedArticles] = useState<PublicArticle[]>([]);
  const [relatedProfile, setRelatedProfile] = useState<PublicSettingProfile | null>(null);
  const [tournamentProfiles, setTournamentProfiles] = useState<PublicSettingProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      if (!slug) {
        setArticle(null);
        setIsLoading(false);
        return;
      }
      setIsLoading(true);

      setRelatedArticles([]);
      setRelatedProfile(null);
      setTournamentProfiles([]);
      const data = await fetchPublishedArticleBySlug(slug);
      if (isMounted) {
        setArticle(data);
        setIsLoading(false);
        if (data) {
          const candidates=await fetchPublishedArticles({limit:Infinity,excludeSlug:slug});
          if (isMounted) setRelatedArticles(nextReads(data,candidates));
        }
      }
    };
    load();
    return () => {
      isMounted = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!article || !slug || article.slug!==slug) return;
    saveRecentlyViewed({
      id: `article:${slug}`,
      type: 'article',
      title: article.title,
      subtitle: article.excerpt || article.articleType,
      href: `/articles/${slug}`,
    });
  }, [article, slug]);

  useEffect(() => {
    if (!slug || (article && article.slug!==slug)) return;

    if (!article) {
      removeStructuredData('article-page');
      removeStructuredData('article-breadcrumbs');
      applySeo({
        title: '更新記事',
        description: '掲載データやクラブセッティングの更新内容を公開する記事です。',
        path: getSeoPath(`/articles/${slug}`),
        type: 'article',
      });
      return;
    }

    const visual = getArticleVisual(article);
    const articleKeywords = [
      article.title,
      article.relatedProfileName ? `${article.relatedProfileName} クラブセッティング` : undefined,
      article.relatedProfileName ? `${article.relatedProfileName} 使用クラブ` : undefined,
      'クラブセッティング',
      '使用クラブ',
      'ゴルフクラブ',
      articleBrand.name,
    ].filter(Boolean) as string[];

    applySeo({
      title: article.title,
      description: buildArticleDescription(article),
      path: getSeoPath(`/articles/${slug}`),
      type: 'article',
      keywords: articleKeywords,
      image: visual.url,
    });

    setStructuredData('article-page', {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.title,
      description: buildArticleDescription(article),
      articleSection: article.articleType,
      image: toAbsoluteUrl(visual.url),
      datePublished: article.publishedAt || undefined,
      mainEntityOfPage: toAbsoluteUrl(getSeoPath(`/articles/${slug}`)),
      url: toAbsoluteUrl(getSeoPath(`/articles/${slug}`)),
      about: article.relatedProfileName
        ? {
            '@type': 'Person',
            name: article.relatedProfileName,
            url: article.relatedProfileSlug
              ? toAbsoluteUrl(getSeoPath(`/pros/${article.relatedProfileSlug}`))
              : undefined,
          }
        : undefined,
      publisher: {
        '@type': 'Organization',
        name: articleBrand.name,
        url: toAbsoluteUrl('/'),
      },
      author: {
        '@type': 'Organization',
        name: articleBrand.name,
      },
    });

    setStructuredData('article-breadcrumbs', {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'ホーム',
          item: toAbsoluteUrl('/'),
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: '記事・コラム',
          item: toAbsoluteUrl('/articles'),
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: article.title,
          item: toAbsoluteUrl(getSeoPath(`/articles/${slug}`)),
        },
      ],
    });
  }, [article, slug]);

  useEffect(
    () => () => {
      removeStructuredData('article-page');
      removeStructuredData('article-breadcrumbs');
    },
    []
  );

  useEffect(() => {
    let isMounted = true;

    const loadProfiles = async () => {
      const spotlight = getTournamentSpotlightByArticleSlug(article?.slug);

      const [singleProfile, spotlightProfiles] = await Promise.all([
        article?.relatedProfileSlug ? fetchPublishedSettingProfileBySlug(article.relatedProfileSlug) : Promise.resolve(null),
        spotlight
          ? Promise.all(spotlight.featuredPlayerSlugs.map((profileSlug) => fetchPublishedSettingProfileBySlug(profileSlug)))
          : Promise.resolve([]),
      ]);

      if (!isMounted) return;
      setRelatedProfile(singleProfile);
      setTournamentProfiles((spotlightProfiles || []).filter(Boolean) as PublicSettingProfile[]);
    };

    loadProfiles();
    return () => {
      isMounted = false;
    };
  }, [article?.relatedProfileSlug, article?.slug]);

  if (isLoading || (article && article.slug!==slug)) {
    return <div className="bg-white p-7 text-center text-sm font-bold text-slate-500 ring-1 ring-slate-200/80">記事を読み込んでいます...</div>;
  }

  if (!article) {
    return <div className="bg-white p-7 text-center text-sm font-bold text-slate-500 ring-1 ring-slate-200/80">記事が見つかりません。</div>;
  }

  const tournamentSpotlight = getTournamentSpotlightByArticleSlug(article.slug);
  // Only show deliberately selected article images; do not inject stock photography.
  const richBlocks = parseRichArticleBody(article.body).filter(
    (block) => block.type !== 'image' || !isGenericArticleImage(block.url)
  );


  const returnToList = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (location.state?.fromReadingList && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button===0) {
      e.preventDefault();
      navigate(-1);
    }
  };
  const cover = articleCover(article.slug);
  const contents = richBlocks.flatMap((b,i)=>b.type==='heading'?[{id:'section-'+i,title:b.content}]:[]);
  return (
    <div className="mx-auto min-h-screen max-w-3xl pb-12 [overflow-wrap:anywhere]">
      <Link to="/articles" onClick={returnToList} className="mb-2 inline-flex min-h-11 items-center gap-2 font-bold text-emerald-800">
        <ArrowLeft size={16}/>記事一覧に戻る
      </Link>
      <article key={slug} className="border-t-4 border-slate-950 bg-white px-4 py-5 md:p-8">
        <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-600">
          <span className="inline-flex items-center gap-1 text-emerald-800"><FileText size={14}/>{articleTypeLabel[article.articleType]}</span>
          <span className="inline-flex items-center gap-1"><CalendarDays size={14}/>{formatPublishedAt(article.publishedAt)}</span>
          {article.seasonYear && <span>{article.seasonYear}シーズン</span>}
        </div>
        <h1 className="my-4 text-[1.55rem] font-black leading-snug tracking-tight text-slate-950 md:text-4xl md:leading-snug">{article.title}</h1>
        <ProductPhotos article={article.slug}/>
        {cover && <figure className="my-5">
          <img src={cover.url} alt={cover.alt} width={1200} height={748} fetchPriority="high" className="w-full"/>
          <figcaption className="mt-2 text-sm leading-6 text-slate-600">{cover.caption}
            <a href={cover.source} className="block w-fit text-xs leading-6 text-slate-500 underline underline-offset-2">{cover.credit}</a>
          </figcaption>
        </figure>}
        {article.excerpt && <p className="text-base font-medium leading-8 text-slate-800 md:text-lg md:leading-9">{article.excerpt}</p>}
        {article.slug === "club-setting-carry-chart" && <CarryChart/>}
        {article.relatedProfileSlug && article.relatedProfileName &&
          (bagLink(article.slug,article.relatedProfileSlug) ?
          <Link className="mt-3 flex min-h-12 items-center justify-between rounded-lg bg-emerald-50 px-3 text-sm font-bold text-emerald-900"
            to={'/pros/'+article.relatedProfileSlug+'#clubs'}
            onClick={()=>trackEvent('article_journey_click',{source_page:'article_detail',article_slug:article.slug,profile_slug:article.relatedProfileSlug,journey_id:'article_bag_table',destination:'/pros/'+article.relatedProfileSlug+'#clubs'})}>
            {article.relatedProfileName}の番手表と購入先を見る <ArrowRight size={16}/>
          </Link> :
          <Link className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-emerald-800 underline" to={'/pros/'+article.relatedProfileSlug}>{article.relatedProfileName}の掲載情報を見る <ArrowRight size={14}/></Link>)}
        {contents.length>=2 && <details className="mt-4 rounded-xl bg-emerald-50 px-4">
          <summary className="cursor-pointer py-3 text-sm font-bold text-emerald-900">目次（{contents.length}項目）</summary>
          <ol className="divide-y divide-emerald-900/10 border-t border-emerald-900/10">
            {contents.map(({title,id},i)=><li key={id}><a href={'#'+id} onClick={e=>{
              if(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              const target=document.getElementById(id);
              if(!target) return;
              e.preventDefault();
              target.focus({preventScroll:true});
              target.scrollIntoView({block:'start'});
            }} className="flex min-h-11 gap-2 py-3 text-sm font-bold text-emerald-900 underline underline-offset-4"><span>{i+1}.</span>{title}</a></li>)}
          </ol>
        </details>}
        <div className="reading-body mt-8 md:mt-10">
          {richBlocks.map((block, blockIndex) => {
            if (block.type === 'table') {
              const compactSpecs=article.slug==="i240-single-iron-pros" || article.slug==="g430-hybrid-26-pros" || article.slug==="stealth-rescue-5u-6u-pros" || article.slug==="zxi-3w-5w-or-3h" || article.slug==="qi4d-7w-9w-pros" || article.slug==="g440-k-9-loft-adjustment" || article.slug==="rtz-wedge-loft-gaps" || article.slug==="zxi7-zxi5-combo-irons" || article.slug==="g440-max-105-shaft-length" || article.slug==="qi4d-core-weight-settings" || article.slug==="xxio-14-5w-7w-or-hybrid" || article.slug==="quantum-max-fast-5u-pros" || article.slug==="zxi-ls-9-vs-10-5-pros" || article.slug==="g440-max-5w-pro-shafts";
              if (block.headers.length===3 && [block.headers,...block.rows].every(row=>row.length===3 && row.every(cell=>cell.length<=(compactSpecs ? 24 : 12) && !cell.includes('[')))) {
                return <table key={blockIndex} className="w-full table-fixed overflow-hidden rounded-xl text-center text-sm leading-6 ring-1 ring-slate-200">
                  <thead className="bg-emerald-900 text-white"><tr>{block.headers.map((text,i)=>
                    <th key={i} scope="col" className="px-1 py-3 font-bold">{text}</th>)}</tr></thead>
                  <tbody>{block.rows.map(([label,...cells],i)=>
                    <tr key={i} className="border-t border-slate-200 even:bg-slate-50">
                      <th scope="row" className="px-1 py-3 font-medium text-slate-600">{label}</th>
                      {cells.map((text,j)=><td key={j} className="px-1 py-3 font-bold text-slate-900">{text}</td>)}
                    </tr>)}</tbody>
                </table>;
              }
              return <div key={`table-${blockIndex}`} className="max-w-full overflow-x-auto rounded-lg border border-slate-200" tabIndex={0} role="region" aria-label="記事の比較表（横にスクロールできます）">
                <p className="bg-slate-50 px-3 py-2 text-xs text-slate-600 sm:hidden">表は左右にスクロールできます</p>
                <table className="w-full min-w-[480px] text-left text-sm leading-7">
                  <thead className="bg-golf-50"><tr>{block.headers.map((cell, i) => <th key={i} scope="col" className="px-4 py-3 font-bold text-trust-navy">{renderArticleText(cell)}</th>)}</tr></thead>
                  <tbody>{block.rows.map((row, i) => <tr key={i} className="border-t border-slate-200">{block.headers.map((_, j) => <td key={j} className="px-4 py-3 text-slate-700">{renderArticleText(row[j] || '')}</td>)}</tr>)}</tbody>
                </table>
              </div>;
            }
            if (block.type === 'heading') {
              return (
                <section key={`${block.type}-${blockIndex}`} tabIndex={-1} id={'section-'+blockIndex} className="scroll-mt-24">
                  <h2 className="text-xl font-black leading-relaxed tracking-tight text-trust-navy md:text-2xl md:leading-normal">
                    {block.content}
                  </h2>
                </section>
              );
            }

            if (block.type === 'paragraph') {
              return (
                <p key={blockIndex} className="whitespace-pre-wrap text-base leading-8 text-slate-800">
                    {renderArticleText(block.content)}
                  </p>
              );
            }

            if (block.type === 'bullets') {
              return (
                <div
                  key={`${block.type}-${blockIndex}`}
                  className="border-l-4 border-[#176534] bg-[#f8faf8] px-4 py-3.5 ring-1 ring-[#e8efe9] md:px-5 md:py-4"
                >
                  <ul className="space-y-2.5">
                    {block.items.map((item, itemIndex) => (
                      <li key={`${item}-${itemIndex}`} className="flex items-start gap-3 text-sm leading-7 text-slate-700">
                        <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-[#176534]" />
                        <span>{renderArticleText(item)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            }

            if (block.type === 'callout') {
              return (
                <div
                  key={`${block.type}-${blockIndex}`}
                  className="border-l-4 border-golf-600 bg-golf-50/55 px-4 py-3.5 ring-1 ring-golf-100 md:px-5 md:py-4"
                >
                  <div className="text-[11px] font-black tracking-[0.14em] text-golf-700">{block.title}</div>
                  <div className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-700 md:leading-8">{block.content}</div>
                </div>
              );
            }

            if (block.type === 'diagram') {
              return (
                <div
                  key={`${block.type}-${blockIndex}`}
                  className="overflow-hidden bg-[#fbfcfb] ring-1 ring-[#e1e9e3]"
                >
                  <div className="border-b border-[#eef3ef] bg-[#f7faf7] px-4 py-2.5 text-[11px] font-black tracking-[0.14em] text-[#176534]">
                    図で整理
                  </div>
                  <div className="space-y-2.5 px-4 py-3.5 md:px-4.5 md:py-4">
                    {block.lines.map((diagramLine, lineIndex) => (
                      <div
                        key={`${diagramLine}-${lineIndex}`}
                        className="bg-white px-4 py-2.5 font-mono text-xs leading-6 text-slate-700 ring-1 ring-[#e8efea] md:text-sm"
                      >
                        {diagramLine}
                      </div>
                    ))}
                  </div>
                </div>
              );
            }

            return (
              <figure
                key={`${block.type}-${blockIndex}`}
                className="overflow-hidden rounded-xl bg-white ring-1 ring-slate-200"
              >
                <img
                  src={block.url}
                  alt={block.alt}
                  className="max-h-[520px] w-full object-contain"
                  loading="lazy"
                  decoding="async"
                  onError={(event) => {
                    event.currentTarget.closest('figure')?.setAttribute('hidden', '');
                  }}
                />
                {block.caption && (
                  <figcaption className="border-t border-slate-100 px-4 py-3 text-xs leading-6 text-slate-500 md:px-5">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            );
          })}
        </div>
        {['xxio-14-5w-7w-or-hybrid','quantum-max-fast-5u-pros'].includes(article.slug) &&
          <><CarryGaps key={article.slug} wood={article.slug==='xxio-14-5w-7w-or-hybrid'}/>
          <Link className="inline-flex min-h-12 items-center font-bold text-emerald-800 underline" to="/articles/club-setting-carry-chart">ほかの番手も加えて飛距離表を作る</Link></>}
        {article.slug==='iron-set-from-6-or-7-iron-amateur-2026' &&
          <Link className="inline-flex min-h-12 items-center font-bold text-emerald-800 underline" to="/articles/club-setting-carry-chart">5U・6番・7番の飛距離差を自分の数字で確認する</Link>}
        {articleProducts[article.slug] && (
          <section className="mt-8 border-t border-slate-200 pt-6" aria-label="記事で比較した商品の購入先">
            <h2 className="text-xl font-black text-trust-navy">比較したモデルを<span className="whitespace-nowrap">販売店で探す<ShopDisclosure/></span></h2>
            <p className="mt-2 text-sm leading-7 text-slate-600">市販品の仕様や在庫は販売店でご確認ください。年式・新品中古・送料をそろえて比べてください。</p>
            <div className={articleProducts[article.slug].length===1 ? "mt-4" : "mt-4 grid gap-4 md:grid-cols-2"}>
              {articleProducts[article.slug].map((product) => {
                const amazon=articleAmazonOffer(product.brand,product.model);
                return <div key={product.model} className="min-w-0 rounded-lg bg-slate-50 p-4">
                <h3 className="font-black text-trust-navy">{product.brand} {product.model}</h3>
                <p className="mt-2 text-sm text-slate-600">{product.spec}</p>
                <ComparisonItem term={product.brand+' '+product.model} article={article.slug}/>
                {(product.driver || article.slug==='g440-max-vs-k-driver') && <DriverProductLink brand={product.brand}
                  model={product.driver?.model ?? product.model.replace(/ ドライバー$/,'')} loft={product.driver?.loft ?? '10.5°'}
                  context={{source_page:'article_product_comparison',article_slug:article.slug}}/>}
                <div className="mt-4 grid gap-2">
                  {AFFILIATE_SHOPS.filter(shop=>['RAKUTEN','YAHOO','AMAZON'].includes(shop.id)).map(shop=>{
                    const offer=shop.id==='AMAZON' ? amazon : undefined;
                    return <a key={shop.id} href={offer?.url ?? getAffiliateUrl(product.brand,product.model,shop.id)}
                      target="_blank" rel="sponsored noopener noreferrer"
                      className="flex min-h-12 items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-golf-700"
                      onClick={e=>trackShopLink(e.currentTarget,{source_page:'article_product_comparison',
                        destination_type:offer?'product':'shop_search',article_slug:article.slug,
                        product_name:product.brand+' '+product.model,shop_id:shop.id,shop_name:shop.name})}>
                      <span>{offer && <span className="block text-xs font-normal text-slate-600">市販例　{offer.description}</span>}
                        {shop.name}{offer?'で現在の価格を見る':'で検索'}</span>
                      <ArrowRight size={16} className="shrink-0" />
                    </a>;
                  })}
                </div>
              </div>})}
            </div>
          </section>
        )}
        {tournamentSpotlight && tournamentProfiles.length > 0 && (
          <section className="mt-4 rounded-lg bg-amber-50/60 px-4 py-3.5 ring-1 ring-amber-100 md:mt-5 md:px-5 md:py-4">
            <div className="text-[11px] font-black tracking-[0.14em] text-amber-700">TOURNAMENT PLAYERS</div>
            <h2 className="mt-2 text-lg font-black text-trust-navy md:text-xl">
              {tournamentSpotlight.tournamentName}で追いたい注目選手
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-700 md:leading-7">
              各選手のセッティング詳細ページでは、使用ドライバー、番手構成、飛距離、確認ソースまで一覧で見られます。
            </p>
            <div className="mt-4 grid gap-3 md:mt-4.5 md:gap-3.5 md:grid-cols-3">
              {tournamentProfiles.map((profile) => (
                <button
                  key={profile.slug}
                  onClick={() => navigate(`/pros/${profile.slug}`)}
                  className="rounded-lg bg-white px-4 py-3.5 text-left ring-1 ring-amber-100 transition hover:-translate-y-0.5 hover:ring-amber-200"
                >
                  <div className="text-[11px] font-black tracking-[0.12em] text-amber-700">{profile.categoryLabel}</div>
                  <h3 className="mt-2 text-base font-black text-trust-navy md:text-lg">{profile.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600 md:leading-7">{profile.summary}</p>
                  <div className="mt-3 inline-flex items-center gap-2 text-sm font-black text-golf-700">
                    セッティングを見る
                    <ArrowRight size={14} />
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
        {relatedProfile && relatedProfile.clubs.length > 0 && (
          <section className="mt-4 rounded-lg bg-slate-50/80 px-4 py-3.5 ring-1 ring-slate-100 md:mt-5 md:px-5 md:py-4">
            <div className="text-[11px] font-black tracking-[0.14em] text-slate-500">SETTING SUMMARY</div>
            <h2 className="mt-2 text-lg font-black text-trust-navy md:text-xl">
              {relatedProfile.name}のクラブセッティング概要
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-700 md:leading-8">
              {relatedProfile.name}の{relatedProfile.seasonYear ? `${relatedProfile.seasonYear}年` : ''}クラブセッティングでは、
              使用ドライバー{relatedProfile.clubs.find((club) => club.category === 'Driver')?.model || '-'}、
              使用ボール{relatedProfile.ball}、
              契約メーカー{relatedProfile.contractDisplay}を確認できます。詳細ページではクラブ名、メーカー、シャフト、ロフト、
              硬さ、飛距離まで一覧で見られます。
            </p>
            <div className="mt-3.5 flex flex-wrap gap-3">
              <button
                onClick={() => navigate(`/pros/${relatedProfile.slug}`)}
                className="inline-flex items-center gap-2 rounded-lg bg-trust-navy px-4 py-2 text-sm font-black text-white transition hover:bg-slate-800"
              >
                詳細ページを見る
                <ArrowRight size={14} />
              </button>
              <button
                onClick={() => navigate(`/pros?category=${relatedProfile.category}`)}
                className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-black text-slate-700 ring-1 ring-slate-200 transition hover:bg-slate-100"
              >
                {relatedProfile.categoryLabel}をもっと見る
              </button>
            </div>
          </section>
        )}
      </article>


      {relatedArticles.length>0 && <nav aria-label="関連記事" className="mt-6">
        <h2 className="text-xl font-bold">あわせて読みたい記事</h2>
        <div className="mt-3 divide-y rounded-xl border bg-white">
          {relatedArticles.map(item=><Link key={item.slug} to={'/articles/'+item.slug}
            onClick={()=>trackEvent('select_article',{source_page:'article_detail',article_slug:item.slug,article_title:item.title})}
            className="flex items-center justify-between gap-3 p-4 font-bold hover:underline">{item.title}<ArrowRight className="shrink-0 text-emerald-800" size={16}/></Link>)}
        </div>
      </nav>}
      <div className="mt-6 flex flex-wrap justify-between gap-2">
        <Link to="/articles" onClick={returnToList} className="inline-flex min-h-11 items-center text-sm font-bold text-emerald-800">記事一覧へ →</Link>
        <a href="https://golfid.jp/create" className="inline-flex min-h-11 items-center text-sm font-bold text-emerald-800"
          onClick={()=>trackEvent('mybagpro_to_golfid_click',{source_page:'article_detail',article_slug:article.slug,destination:'https://golfid.jp/create'})}>自分のクラブをGolf IDで共有する →</a>
      </div>
    </div>
  );
};
