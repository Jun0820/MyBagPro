import { catalogDescription } from '../lib/driverCatalog.mjs';
import buy from '../data/qi4d-buy.json';
import { driverGuides } from '../lib/driverGuides.mjs';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getBrandConfig } from '../config/brand';
import { initAnalytics, trackPageView } from '../lib/analytics';
import { applySeo, getSeoPath } from '../lib/seo';
import { fetchPublishedArticleBySlug } from '../lib/articles';
import { fetchPublishedSettingProfileBySlug } from '../lib/contentProfiles';

const googleSiteVerification = import.meta.env.VITE_GOOGLE_SITE_VERIFICATION as string | undefined;

const makeDescription = (value: string, fallback: string) => {
  const normalized = value.replace(/\s+/g, ' ').trim();
  if (!normalized) return fallback;
  if (normalized.length <= 120) return normalized;
  return `${normalized.slice(0, 117)}...`;
};

const getRouteSeoMap = (): Record<string, { title: string; description: string; noindex?: boolean; keywords?: string[]; image?: string }> => {
  const brand = getBrandConfig();
  return {
    '/': {
      title: brand.mainCopy,
      description: brand.description,
      keywords:
        brand.brand === 'golfid'
          ? ['Golf ID', 'ゴルフ ID', 'ゴルフ プロフィール', 'ゴルフ SNS プロフィール', 'QR共有']
          : ['MyBagPro', 'クラブセッティング', 'プロ 使用クラブ', 'ゴルフ WITB', '女子プロ クラブセッティング'],
      image: '/article-visuals/golf-bag-course.jpg',
    },
    '/rankings': {
      title: 'プロの使用ギアランキング 2026｜クラブ・シャフト・ボール',
      description: 'MyBagPro掲載プロの番手表から8部門の使用人数を集計。モデルごとに使用選手と出典を確認できます。',
      image: '/article-visuals/clubs-grass.jpg',
    },
    '/pros': {
      title: 'プロのクラブセッティング一覧',
      description: '日本男子、日本女子、海外男子、海外女子、インフルエンサー、レッスンプロのクラブセッティング一覧。選手名、カテゴリ、フリガナ、ヘッドスピードで絞り込めます。',
      keywords: ['プロ クラブセッティング 一覧', '女子プロ クラブセッティング', '男子プロ 使用クラブ', 'ゴルフ WITB'],
      image: '/article-visuals/clubs-grass.jpg',
    },
    '/settings/users': {
      title: 'みんなのセッティング',
      description: '一般ゴルファーの公開クラブセッティングを見て、自分に近い構成を探せます。',
    },
    '/explore': {
      title: 'みんなのGolf IDを見る',
      description: '公開されているGolf IDから、スコア、ヘッドスピード、My Bag、SNSリンクの見せ方を参考にできます。',
      keywords: ['Golf ID 一覧', 'ゴルフ プロフィール', 'ゴルフ SNS プロフィール', 'QR共有'],
    },
    '/clubs/drivers': {
      title: 'プロの使用ドライバー一覧',
      description: catalogDescription,
    },
    '/articles': {
      title: '記事・コラム｜プロの使用クラブとクラブ選び',
      description: 'プロのクラブセッティングや購入前の比較、番手ごとの悩みを扱う記事を、選手名・モデル・番手で検索できます。',
      keywords: ['クラブセッティング 記事', '使用クラブ 最新', 'ゴルフクラブ ニュース'],
      image: '/article-visuals/green-flag.jpg',
    },
    '/sitemap': {
      title: 'サイトマップ',
      description: `${brand.name} の主要ページ一覧です。`,
    },
    '/compare': {
      title: 'セッティング比較',
      description: '自分のクラブセッティングとプロのセッティングを比較します。',
      noindex: true,
    },
    '/diagnosis': {
      title: 'クラブ診断',
      description: 'My Bagをもとに、クラブ構成、番手間ギャップ、シャフト、ロフト、飛距離バランスを分析します。',
      noindex: true,
    },
    '/ball-diagnosis': {
      title: 'ボール診断',
      description: 'ゴルファー向けのボール診断ページです。',
      noindex: true,
    },
    '/mypage': {
      title: 'マイページ',
      description: 'あなたのGolf IDを管理するページです。',
      noindex: true,
    },
    '/create': {
      title: 'Golf IDを作る',
      description: 'スコア、クラブ、SNSリンク、QRをまとめて、共有できるGolf IDを作成します。',
      keywords: ['Golf ID 作成', 'ゴルフ プロフィール', 'ゴルフ SNS プロフィール', 'QR共有'],
    },
    '/mybag/create': {
      title: 'Golf IDを作る',
      description: '自分のクラブセッティングを登録して管理します。',
      noindex: true,
    },
  };
};

const getSeoForPath = (pathname: string) => {
  const routeSeoMap = getRouteSeoMap();
  const brand = getBrandConfig();

  if (pathname === '/settings/pros' || pathname.startsWith('/settings/pros/')) {
    return {
      title: pathname === '/settings/pros' ? 'プロのクラブセッティング一覧' : 'プロのクラブセッティング詳細',
      description:
        pathname === '/settings/pros'
          ? '日本男子、日本女子、海外男子、海外女子、インフルエンサー、レッスンプロのクラブセッティング一覧。選手名、カテゴリ、フリガナ、ヘッドスピードで絞り込めます。'
          : '選手ごとのクラブセッティング詳細ページです。ドライバー、フェアウェイウッド、アイアン、ウェッジ、パター、使用ボールまで確認できます。',
      noindex: true,
    };
  }

  if (pathname.startsWith('/pros/')) {
    return {
      title: 'プロのクラブセッティング詳細',
      description: '選手ごとのクラブセッティング詳細ページです。ドライバー、フェアウェイウッド、アイアン、ウェッジ、パター、使用ボールまで確認できます。',
    };
  }

  if (pathname.startsWith('/settings/users/')) {
    return {
      title: 'みんなのセッティング詳細',
      description: '一般ゴルファーの公開クラブセッティング詳細ページです。バッグ構成、使用ボール、SNSや外部リンクまで確認できます。',
    };
  }

  if (pathname.startsWith('/u/') || pathname.startsWith('/@')) {
    const username = decodeURIComponent(pathname.replace(/^\/u\//, '').replace(/^\/@/, '')).replace(/^@+/, '').trim();
    return {
      title: username ? `${username}のGolf ID` : 'Golf ID',
      description: username
        ? `${username}さんのGolf ID。スコア、ヘッドスピード、Golf Profile、SNSリンク、My Bagをまとめた共有プロフィールです。`
        : 'スコア、クラブセッティング、SNSリンクをまとめた公開Golf IDページです。',
    };
  }

  if (pathname.startsWith('/articles/')) {
    return {
      title: '更新記事',
      description: 'クラブセッティング掲載情報の更新記事です。記事から各選手の詳細ページへ進めます。',
      noindex: false,
    };
  }

  if (pathname===buy.path) return { title:buy.title, description:buy.description };
  if (pathname.startsWith('/clubs/drivers/')) {
    const guide = driverGuides.find(g=>g.path===pathname);
    if (guide) return { title:guide.title, description:guide.description };
    return {
      title: 'ドライバー詳細',
      noindex: true,
      description: 'ドライバー製品の詳細と使用者データを確認できます。',
    };
  }

  if (pathname.startsWith('/buy/')) {
    return {
      title: '購入比較',
      description: 'クラブの購入先比較ページです。',
      noindex: true,
    };
  }

  if (pathname === '/settings' || pathname.startsWith('/settings/')) {
    return {
      title: '管理ページ',
      description: `${brand.name} の管理・設定ページです。`,
      noindex: true,
    };
  }

  return routeSeoMap[pathname] || routeSeoMap['/'];
};

const getPublicSeoPath = (pathname: string) => {
  if (pathname === '/settings/pros') return '/pros';
  if (pathname.startsWith('/settings/pros/')) return pathname.replace('/settings/pros', '/pros');
  return pathname;
};

export const SeoManager = () => {
  const location = useLocation();

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    const seo = getSeoForPath(location.pathname);
    const seoPath = getSeoPath(getPublicSeoPath(location.pathname));
    let cancelled = false;

    applySeo({
      title: seo.title,
      description: seo.description,
      path: seoPath,
      noindex: seo.noindex,
      type: location.pathname.startsWith('/articles/') ? 'article' : 'website',
      keywords: seo.keywords,
      image: seo.image,
    });
    const sendPageView = () => {
      if (!cancelled) trackPageView(location.pathname, document.title, location.key);
    };
    // A slow content request must not prevent this visit from being recorded.
    const analyticsTimeout = window.setTimeout(sendPageView, 2500);

    const applyDynamicDetailSeo = async () => {
      if (location.pathname.startsWith('/pros/')) {
        const slug = decodeURIComponent(location.pathname.replace(/^\/pros\//, '').split('/')[0] || '');
        if (!slug) return;
        const profile = await fetchPublishedSettingProfileBySlug(slug);
        if (cancelled || !profile) return;
        const yearLabel = profile.seasonYear ? `${profile.seasonYear}年` : '';
        applySeo({
          title: profile.clubs.length ? `${profile.name} クラブセッティング ${yearLabel}｜掲載クラブと出典` : profile.name + ' プロフィール',
          description: profile.summary,
          path: `/pros/${slug}`,
          keywords: [
            `${profile.name} クラブセッティング`,
            `${profile.name} 使用クラブ`,
            `${profile.name} ドライバー`,
            `${profile.name} アイアン`,
            `${profile.name} パター`,
          ],
        });
        return;
      }

      if (location.pathname.startsWith('/articles/')) {
        const slug = decodeURIComponent(location.pathname.replace(/^\/articles\//, '').split('/')[0] || '');
        if (!slug) return;
        const article = await fetchPublishedArticleBySlug(slug);
        if (cancelled || !article) return;
        applySeo({
          title: article.title,
          description: makeDescription(article.excerpt || article.body, 'MyBagProのクラブセッティング記事です。プロや人気ゴルファーの14本から、自分のクラブ選びのヒントを確認できます。'),
          path: `/articles/${slug}`,
          type: 'article',
          keywords: [
            article.title,
            article.relatedProfileName ? `${article.relatedProfileName} クラブセッティング` : '',
            'クラブセッティング',
            '使用クラブ',
            'ゴルフクラブ',
          ].filter(Boolean),
        });
      }
    };

    void applyDynamicDetailSeo()
      .catch(() => { /* Keep the route's fallback SEO if content is unavailable. */ })
      .finally(() => {
        window.clearTimeout(analyticsTimeout);
        sendPageView();
      });

    return () => {
      cancelled = true;
      window.clearTimeout(analyticsTimeout);
    };
  }, [location.pathname, location.key]);

  useEffect(() => {
    const selector = 'meta[name="google-site-verification"]';
    const existing = document.head.querySelector<HTMLMetaElement>(selector);

    if (!googleSiteVerification) {
      existing?.remove();
      return;
    }

    if (existing) {
      existing.setAttribute('content', googleSiteVerification);
      return;
    }

    const meta = document.createElement('meta');
    meta.setAttribute('name', 'google-site-verification');
    meta.setAttribute('content', googleSiteVerification);
    document.head.appendChild(meta);
  }, []);

  return null;
};
