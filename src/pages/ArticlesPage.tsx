import {ReadingList} from './ReadingList';
import { useEffect, useState } from 'react';
import { ArrowRight, CalendarDays, Newspaper, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getBrandConfig } from '../config/brand';
import { fetchPublishedArticles, type PublicArticle } from '../lib/articles';
import { isGenericArticleImage } from '../lib/articleVisuals';
import { trackEvent } from '../lib/analytics';
import { matchesSearchText } from '../lib/searchNormalizer';
import { getTournamentSpotlightByArticleSlug } from '../lib/tournamentSpotlights';

type ArticleFilter = 'all' | PublicArticle['articleType'];

const articleTypeLabel: Record<PublicArticle['articleType'], string> = {
  news: 'お知らせ',
  update: '更新情報',
  column: '読みもの',
};

const filterLabel: Record<ArticleFilter, string> = {
  all: 'すべて',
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

const articleImagePattern = /\[IMAGE\s+url="([^"]+)"\s+alt="([^"]+)"/;

const getArticleImage = (article: PublicArticle) => {
  const match = article.body.match(articleImagePattern);
  if (!match || isGenericArticleImage(match[1])) return null;
  return { url: match[1], alt: match[2] };
};

export const ArticlesPage = () => getBrandConfig().key==='mybagpro' ? <ReadingList/> : <GolfArticles/>;

const GolfArticles = () => {
  const isGolfId = getBrandConfig().key === 'golfid';
  const [articles, setArticles] = useState<PublicArticle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<ArticleFilter>('all');
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      setIsLoading(true);
      const data = await fetchPublishedArticles();
      if (isMounted) {
        setArticles(data);
        setIsLoading(false);
      }
    };
    load();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredArticles = articles.filter((article) => {
    if (activeFilter !== 'all' && article.articleType !== activeFilter) return false;
    return matchesSearchText(
      [article.title, article.excerpt, article.body, article.relatedProfileName, article.seasonYear],
      searchText
    );
  });

  const journeys = [
    { id: 'compare', title: 'クラブ選びで迷っている', text: '7Wと4Hの仕様と、購入前に比べたいポイントを確認。', href: '/articles/g440-7w-4h-spec-comparison-2026', action: '比較ガイドを読む' },
    { id: 'pros', title: 'プロのクラブを参考にしたい', text: '選手ごとの番手・モデル・確認時点を見て、自分の構成と比較。', href: 'https://www.mybagpro.jp/pros', action: 'プロのセッティングを見る' },
    { id: 'share', title: '自分のゴルフを伝えたい', text: 'スコア・My Bag・SNSをまとめ、共有前の確認手順を知る。', href: '/articles/golf-id-profile-sharing-checklist-2026', action: '共有ガイドを読む' },
  ];
  const orderedJourneys = isGolfId ? [journeys[2], journeys[0], journeys[1]] : journeys;

  return (
    <div className="min-h-screen pb-16">
      <section className="bg-slate-950 px-5 py-7 text-white md:px-8 md:py-9">
        <div className="inline-flex items-center gap-2 text-[11px] font-black tracking-[0.15em] text-cyan-200">
          <Newspaper size={14} />
          {isGolfId ? 'Golf IDの使い方' : 'クラブ選びの読みもの'}
        </div>
        <h1 className="mt-4 max-w-4xl text-[2rem] font-black tracking-tight md:mt-5 md:text-5xl">
          {isGolfId ? 'あなたのゴルフを、伝わるプロフィールに。' : 'クラブ選びの迷いを、比較で整理する。'}
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300 md:mt-4 md:text-base md:leading-7">
          {isGolfId ? 'スコアやMy Bagのまとめ方から、コーチや仲間に共有する前の確認まで。目的に合うガイドから始めましょう。' : '番手の選び方、プロのセッティング、購入前の確認ポイント。知りたいことに合う入口から読み進められます。'}
        </p>
      </section>

      <section aria-labelledby="reading-goals" className="mt-6">
        <h2 id="reading-goals" className="text-xl font-black text-trust-navy">目的から探す</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {orderedJourneys.map((journey) => (
            <a key={journey.id} href={journey.href}
              onClick={() => trackEvent('article_journey_click', { source_page: 'articles', journey_id: journey.id, destination: journey.href })}
              className="flex flex-col rounded-xl bg-white p-5 ring-1 ring-slate-200 transition hover:ring-golf-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-golf-700">
              <h3 className="text-lg font-black text-trust-navy">{journey.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">{journey.text}</p>
              <span className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-black text-golf-700">{journey.action}<ArrowRight size={16} /></span>
            </a>
          ))}
        </div>
      </section>

      <section className="mt-5 rounded-xl bg-emerald-950 px-5 py-5 text-white md:px-6">
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <h2 className="text-xl font-black">{isGolfId ? '見本を見て、あなたのGolf IDを作る' : 'クラブ選びの相談に、My Bagを共有する'}</h2>
            <p className="mt-2 text-sm leading-6 text-emerald-50">スコア・My Bag・SNSリンクを1ページに。共有前に公開ページで見え方を確認できます。</p>
          </div>
          <div className="flex flex-col gap-2">
            <a href="https://golfid.jp/create"
              onClick={() => trackEvent(isGolfId ? 'golf_id_article_create_click' : 'mybagpro_to_golfid_click', { source_page: 'articles', destination: 'https://golfid.jp/create' })}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-black text-emerald-950 hover:bg-emerald-50">
              無料でGolf IDを作る<ArrowRight size={16} />
            </a>
            <a href="https://golfid.jp/explore"
              onClick={() => trackEvent('article_journey_click', { source_page: 'articles', journey_id: 'examples', destination: 'https://golfid.jp/explore' })}
              className="inline-flex min-h-11 items-center justify-center text-sm font-bold text-white underline underline-offset-4">公開Golf IDの見本を見る</a>
          </div>
        </div>
      </section>

      <section className="mt-5 grid gap-3.5 md:mt-7 md:gap-4">
        <h2 className="text-xl font-black text-trust-navy">記事を検索する</h2>
        <div className="rounded-lg bg-white p-2 shadow-sm ring-1 ring-slate-200">
          <label className="flex min-h-[44px] items-center gap-2 rounded-md bg-slate-50 px-3">
            <Search size={17} className="shrink-0 text-slate-400" />
            <input
              aria-label="記事を検索"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="記事名・選手名・メーカー・番手で検索"
              className="min-w-0 flex-1 bg-transparent text-sm font-bold text-slate-800 outline-none placeholder:text-slate-400"
            />
          </label>
          <div className="mt-2 flex flex-wrap gap-1.5 px-1 pb-1">
            {['7W', 'ピン', 'ユーティリティ', 'ドライバー', '女子プロ'].map((query) => (
              <button
                key={query}
                onClick={() => setSearchText(query)}
                className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-black text-slate-600 transition hover:bg-golf-50 hover:text-golf-700"
              >
                {query}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          {(['all', 'update', 'column', 'news'] as ArticleFilter[]).map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              aria-pressed={activeFilter === filter}
              className={`rounded-full px-4 py-2 text-sm font-black transition-colors ${
                activeFilter === filter
                  ? 'bg-trust-navy text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:text-golf-700 hover:ring-golf-300'
              }`}
            >
              {filterLabel[filter]}
            </button>
          ))}
        </div>

        {isLoading && (
          <div className="rounded-[2rem] bg-white p-7 text-sm font-bold text-slate-500 shadow-sm ring-1 ring-slate-200">
            記事を読み込んでいます...
          </div>
        )}

        {!isLoading && articles.length === 0 && (
          <div className="rounded-[2rem] bg-white p-7 shadow-sm ring-1 ring-slate-200">
            <div className="text-[11px] font-black tracking-[0.15em] text-slate-400">記事が見つかりません</div>
            <h2 className="mt-3 text-2xl font-black text-trust-navy">公開中の記事を取得できませんでした。</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              一時的な取得エラーか、まだ公開記事がない状態です。時間を置いて再読み込みすると表示される場合があります。
            </p>
          </div>
        )}

        {!isLoading && articles.length > 0 && filteredArticles.length === 0 && (
          <div className="rounded-[2rem] bg-white p-7 shadow-sm ring-1 ring-slate-200">
            <div className="text-[11px] font-black tracking-[0.15em] text-slate-400">絞り込み結果</div>
            <h2 className="mt-3 text-2xl font-black text-trust-navy">条件に合う記事が見つかりませんでした。</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              検索語を短くするか、条件を解除して探してください。
            </p>
            <button onClick={() => { setSearchText(''); setActiveFilter('all'); }} className="mt-3 min-h-11 rounded-lg bg-golf-700 px-4 text-sm font-bold text-white">検索条件を解除</button>
          </div>
        )}

        {filteredArticles.map((article) => (
          <Link
            key={article.slug}
            to={`/articles/${article.slug}`}
            onClick={() => trackEvent('article_list_click', { article_slug: article.slug, article_type: article.articleType, source_page: 'articles' })}
            className={`grid overflow-hidden rounded-lg bg-white text-left shadow-sm ring-1 ring-slate-200 transition-all hover:-translate-y-0.5 hover:shadow-md ${getArticleImage(article) ? 'md:grid-cols-[220px_minmax(0,1fr)]' : ''}`}
          >
            {(() => {
              const spotlight = getTournamentSpotlightByArticleSlug(article.slug);
              const relatedCount = spotlight?.featuredPlayerSlugs.length || 0;
              const image = getArticleImage(article);

              return (
                <>
            {image && (
              <div className="flex items-center bg-slate-50 md:h-full">
                <img src={image.url} alt={image.alt} className="max-h-60 w-full object-contain" loading="lazy" decoding="async"
                  onError={(event) => { event.currentTarget.style.display = 'none'; }} />
              </div>
            )}
            <div className="p-4 md:p-5">
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-500">
              <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-black tracking-[0.12em] text-slate-600">
                {articleTypeLabel[article.articleType]}
              </span>
              <span className="inline-flex items-center gap-1">
                <CalendarDays size={14} />
                {formatPublishedAt(article.publishedAt)}
              </span>
            </div>
            <h2 className="mt-3 text-xl font-black text-trust-navy md:text-2xl">{article.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 md:mt-2.5 md:leading-7">{article.excerpt}</p>
            {article.relatedProfileSlug && article.relatedProfileName && (
              <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-golf-50 px-3 py-1 text-[11px] font-black tracking-[0.08em] text-golf-700">
                関連ページ
                <span>{article.relatedProfileName}</span>
              </div>
            )}
            {!article.relatedProfileSlug && relatedCount > 0 && (
              <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-golf-50 px-3 py-1 text-[11px] font-black tracking-[0.08em] text-golf-700">
                関連ページ
                <span>{relatedCount}選手</span>
              </div>
            )}
            <div className="mt-3 inline-flex items-center gap-2 text-sm font-black text-trust-navy md:mt-4">
              記事を読む
              <ArrowRight size={16} />
            </div>
            </div>
                </>
              );
            })()}
          </Link>
        ))}
      </section>
    </div>
  );
};
