import { clubSearch } from '../lib/clubSearch.mjs';
import { driverGuides, tournament, shaftGuides } from '../lib/driverGuides.mjs';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, Globe, Instagram, PlayCircle, ShoppingBag, Twitter } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { getDriverDetailBySlug } from '../data/featuredSettings';
import { trackEvent } from '../lib/analytics';
import { fetchPublishedArticles, type PublicArticle } from '../lib/articles';
import { fetchPublishedSettingProfileBySlug, type PublicSettingProfile } from '../lib/contentProfiles';
import { getProfileVisuals } from '../lib/profileVisuals';
import { saveRecentlyViewed } from '../lib/recentlyViewed';
import { applySeo, getSeoPath, removeStructuredData, setStructuredData, toAbsoluteUrl } from '../lib/seo';
import { getAffiliateUrl } from '../utils/affiliate';

const EMPTY_LABEL = '-';

const formatClubLabel = (category: string, specLabel?: string) => {
  if (specLabel) return specLabel;
  if (category === 'Driver') return '1W';
  if (category === 'Putter') return 'PT';
  return category;
};

const formatDistanceForMode = (
  mode: 'carry' | 'total',
  category: string,
  carryDistance?: number | null,
  totalDistance?: number | null
) => {
  if (category === 'Putter') return '-';
  const value = mode === 'carry' ? carryDistance : totalDistance;
  if (typeof value === 'number') return `${value} yd`;
  return EMPTY_LABEL;
};

const formatStatLabel = (value?: string) => value || EMPTY_LABEL;

const formatJapaneseDate = (value?: string | null, mode: 'month' | 'date' = 'month') => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  if (mode === 'date') {
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  }
  return `${date.getFullYear()}年${date.getMonth() + 1}月`;
};

const formatIsoDateText = (value: string) => {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
};

const formatSourceTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    official: '公式',
    article: '記事',
    youtube: 'YouTube',
    instagram: 'Instagram',
    x: 'X',
    manual: '手動確認',
    tour_photo: '写真',
  };
  return labels[type] || type;
};

const simplifySourceNote = (value?: string | null) => {
  if (!value) return undefined;

  if (/trackman/i.test(value)) return 'TrackMan';
  if (/gc\s*quad|gcquad|foresight/i.test(value)) return 'GCQuad';
  if (/pga tour/i.test(value)) return 'PGA TOUR';
  if (/lpga/i.test(value)) return 'LPGA';
  if (/jgto/i.test(value)) return 'JGTO';
  if (/jlpga/i.test(value)) return 'JLPGA';
  if (/taylormade/i.test(value)) return 'TaylorMade';
  if (/callaway/i.test(value)) return 'Callaway';
  if (/titleist/i.test(value)) return 'Titleist';
  if (/golfwrx/i.test(value)) return 'GolfWRX';
  if (/gdo|golf digest/i.test(value)) return 'GDO';

  return value.replace(/\s+/g, ' ').trim().slice(0, 36);
};

const getLatestConfirmedDate = (setting: PublicSettingProfile) => {
  const verifiedAt = formatJapaneseDate(setting.verifiedAt, 'month');
  if (verifiedAt) return verifiedAt;

  const timestamps = setting.sources
    .map((source) => (source.checkedAt ? new Date(source.checkedAt).getTime() : null))
    .filter((value): value is number => typeof value === 'number' && !Number.isNaN(value));

  if (timestamps.length === 0) return EMPTY_LABEL;
  return formatJapaneseDate(new Date(Math.max(...timestamps)).toISOString(), 'month') || EMPTY_LABEL;
};

const extractSourceDateLabel = (source: { title: string; notes?: string | null }) => {
  const text = [source.title, source.notes].filter(Boolean).join(' ');

  const publishedIsoMatch = text.match(/Published\s+(20\d{2}-\d{1,2}-\d{1,2})/i);
  if (publishedIsoMatch?.[1]) return formatIsoDateText(publishedIsoMatch[1]);

  const japaneseFullDateMatch = text.match(/(20\d{2}年\d{1,2}月\d{1,2}日)/);
  if (japaneseFullDateMatch?.[1]) return japaneseFullDateMatch[1];

  const japaneseMonthMatch = text.match(/(20\d{2}年\d{1,2}月)/);
  if (japaneseMonthMatch?.[1]) return japaneseMonthMatch[1];

  const witbMonthMatch = text.match(/WITB\s+(20\d{2})\s*\((January|February|March|April|May|June|July|August|September|October|November|December)\)/i);
  if (witbMonthMatch?.[1] && witbMonthMatch?.[2]) {
    const monthMap: Record<string, number> = {
      january: 1,
      february: 2,
      march: 3,
      april: 4,
      may: 5,
      june: 6,
      july: 7,
      august: 8,
      september: 9,
      october: 10,
      november: 11,
      december: 12,
    };
    return `${witbMonthMatch[1]}年${monthMap[witbMonthMatch[2].toLowerCase()]}月`;
  }

  const yearEventMatch = text.match(
    /(20\d{2}年[^。\n]*?(?:トーナメント|選手権|オープン|カップ|クラウンズ|Championship|Open|Classic|Invitational|Cup|Masters))/i
  );
  if (yearEventMatch?.[1]) return yearEventMatch[1].trim();

  return null;
};

const toUsagePeriodLabel = (value?: string | null) => {
  if (!value) return null;

  const yearMonthMatch = value.match(/(20\d{2})年\s*(\d{1,2})月/);
  if (yearMonthMatch?.[1] && yearMonthMatch?.[2]) {
    return `${yearMonthMatch[1]}年${Number(yearMonthMatch[2])}月`;
  }

  const yearMatch = value.match(/(20\d{2})年/);
  if (yearMatch?.[1]) return `${yearMatch[1]}年`;

  return null;
};

const pickUsageConfirmedSource = (setting: PublicSettingProfile) => {
  const sourcesWithDate = setting.sources.filter((source) => extractSourceDateLabel(source));
  return (
    sourcesWithDate.find((source) => source.type === 'article') ||
    sourcesWithDate.find((source) => source.type === 'youtube') ||
    sourcesWithDate.find((source) => source.type === 'official') ||
    sourcesWithDate[0]
  );
};

const getUsageConfirmedPeriod = (setting: PublicSettingProfile) => {
  if (!setting.clubs.length) return '確認中';
  const reportPeriod = setting.strengths[0];
  if (setting.strengths[2]?.endsWith('本掲載') && /^20\d{2}年/.test(reportPeriod)) {
    return setting.strengths[1] === '写真からの推定' ? reportPeriod + '（推定）' : reportPeriod;
  }
  if (setting.seasonYear && setting.seasonYear < new Date().getFullYear()) return setting.seasonYear + '年の資料';
  const season = setting.sources.find(s => s.type === 'youtube')?.notes?.match(/^([0-9]{4}年[春夏秋冬])の使用クラブ/);
  if (season) return season[1];
  const source = pickUsageConfirmedSource(setting);
  if (source) {
    const interviewYear = source.notes?.match(/使用確認は([0-9]{4}年)の[^。]+取材時点/);
    if (interviewYear) return interviewYear[1] + '（取材時点）';
    const dateLabel = extractSourceDateLabel(source);
    const usagePeriodLabel = toUsagePeriodLabel(dateLabel);
    if (usagePeriodLabel) return usagePeriodLabel;
  }

  return setting.seasonYear ? `${setting.seasonYear}年確認` : EMPTY_LABEL;
};

const buildDataFreshnessItems = (setting: PublicSettingProfile) => [
  {
    label: setting.strengths[1]?.startsWith('動画公開') ? '動画公開日' : setting.seasonYear && setting.seasonYear < new Date().getFullYear() ? '資料の時期' : '使用確認時期',
    value: getUsageConfirmedPeriod(setting),
  },
  {
    label: '情報確認日',
    value: getLatestConfirmedDate(setting),
  },
];

const shortenTagline = (tagline: string) =>
  tagline
    .replace(/^\d{4}年取材・/, '')
    .replace(/^\d{4}年掲載・/, '')
    .replace(/注目セッティング/g, '注目')
    .trim();

const formatBirthplace = (birthplace?: string | null, nationality?: string | null) => {
  const countryMap: Record<string, { label: string; flag: string }> = {
    Japan: { label: '日本', flag: '🇯🇵' },
    'United States': { label: 'アメリカ', flag: '🇺🇸' },
    Australia: { label: 'オーストラリア', flag: '🇦🇺' },
    Canada: { label: 'カナダ', flag: '🇨🇦' },
    'South Korea': { label: '韓国', flag: '🇰🇷' },
    Denmark: { label: 'デンマーク', flag: '🇩🇰' },
    Finland: { label: 'フィンランド', flag: '🇫🇮' },
    Austria: { label: 'オーストリア', flag: '🇦🇹' },
  };
  const prefectureMap: Record<string, string> = {
    Ehime: '愛媛県',
    Osaka: '大阪府',
    Miyagi: '宮城県',
    Yamaguchi: '山口県',
    Kagoshima: '鹿児島県',
    Okayama: '岡山県',
    Ibaraki: '茨城県',
    Fukuoka: '福岡県',
  };

  const hasJapaneseText = (value: string) => /[ぁ-んァ-ン一-龠々]/.test(value);

  if (nationality === 'Japan') {
    const raw = (birthplace || '').trim();
    if (raw && hasJapaneseText(raw)) return `${raw} 🇯🇵`;
    const base = raw.split(',')[0].trim();
    const normalized = prefectureMap[base] || base || EMPTY_LABEL;
    return normalized === EMPTY_LABEL ? normalized : `${normalized} 🇯🇵`;
  }

  if (birthplace && hasJapaneseText(birthplace)) {
    return birthplace;
  }

  const country = nationality ? countryMap[nationality] : undefined;
  if (country) return `${country.label} ${country.flag}`;
  return nationality || birthplace || EMPTY_LABEL;
};

const getYoutubeEmbedUrl = (url: string) => {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace('/', '');
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      if (parsed.pathname === '/watch') {
        const id = parsed.searchParams.get('v');
        return id ? `https://www.youtube.com/embed/${id}` : null;
      }
      const pathMatch = parsed.pathname.match(/^\/(embed|shorts)\/([^/?]+)/);
      if (pathMatch?.[2]) return `https://www.youtube.com/embed/${pathMatch[2]}`;
    }
  } catch {
    return null;
  }
  return null;
};

const toChannelUrl = (value: string, platform: 'youtube' | 'instagram' | 'x') => {
  if (/^https?:\/\//.test(value)) return value;
  const normalized = value.replace(/^@/, '').trim();
  if (!normalized) return undefined;
  if (platform === 'youtube') return `https://www.youtube.com/${normalized}`;
  if (platform === 'instagram') return `https://www.instagram.com/${normalized}/`;
  return `https://x.com/${normalized}`;
};

const evergreenPrioritySlugs = [
  'how-to-read-pro-setting-pages',
  'how-to-use-setting-compare',
  'why-14-clubs-matter',
  'driver-diagnosis-purpose',
  'what-to-check-before-publishing-profile',
];

const articleTypeLabel: Record<'news' | 'update' | 'column', string> = {
  news: 'お知らせ',
  update: '更新情報',
  column: '読みもの',
};

const pickRecommendedArticles = (articles: PublicArticle[], profileName: string) => {
  const directMatches = articles.filter(
    (article) =>
      article.title.includes(profileName) ||
      article.excerpt.includes(profileName) ||
      article.body.includes(profileName)
  );

  const evergreenMatches = evergreenPrioritySlugs
    .map((targetSlug) => articles.find((article) => article.slug === targetSlug))
    .filter(Boolean) as PublicArticle[];

  return [...directMatches, ...evergreenMatches]
    .filter((article, index, self) => self.findIndex((item) => item.slug === article.slug) === index)
    .slice(0, 3);
};

export const ProSettingDetailPage = () => {
  const navigate = useNavigate();
  const { slug } = useParams<{ slug: string }>();
  const [setting, setSetting] = useState<PublicSettingProfile | null>(null);
  const [relatedArticles, setRelatedArticles] = useState<PublicArticle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [distanceMode, setDistanceMode] = useState<'carry' | 'total'>('carry');
  const [isMediaSectionOpen, setIsMediaSectionOpen] = useState(false);
  const [isRelatedArticlesOpen, setIsRelatedArticlesOpen] = useState(false);
  const [broadSearch, setBroadSearch] = useState<Record<string,boolean>>({});
  const [expandedClubKeys, setExpandedClubKeys] = useState<Record<string, boolean>>({});
  const relatedArticlesRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadSetting = async () => {
      if (!slug) {
        setSetting(null);
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      const profile = await fetchPublishedSettingProfileBySlug(slug);
      if (isMounted) {
        setSetting(profile);
        setIsLoading(false);
      }
    };

    loadSetting();
    return () => {
      isMounted = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!setting) return;
    saveRecentlyViewed({
      id: `profile:${setting.slug}`,
      type: 'profile',
      title: setting.name,
      subtitle: setting.style || setting.tagline,
      href: `/pros/${setting.slug}`,
    });
  }, [setting]);

  useEffect(() => {
    if (!slug) return;

    if (!setting) {
      removeStructuredData('profile-page');
      removeStructuredData('profile-breadcrumbs');
      removeStructuredData('profile-faq');
      applySeo({
        title: 'プロのクラブセッティング詳細',
        description: '掲載中のクラブセッティング詳細ページです。',
        path: getSeoPath(`/pros/${slug}`),
      });
      return;
    }

    const seasonLabel = setting.seasonYear ? `${setting.seasonYear}年` : '';
    const seoClubNames = setting.clubs
      .map((club) => [club.brand, club.model].filter(Boolean).join(' '))
      .filter(Boolean);
    const seoTitle = !setting.clubs.length ? setting.name + " プロフィール" : `${setting.name} クラブセッティング ${seasonLabel}｜掲載クラブと出典`;
    const seoDescription = setting.summary;
    const seoImage = getProfileVisuals(setting.slug, setting.instagramHandle).hero;

    applySeo({
      title: seoTitle,
      description: seoDescription,
      path: getSeoPath(`/pros/${slug}`),
      keywords: [
        `${setting.name} クラブセッティング`,
        `${setting.name} 使用クラブ`,
        `${setting.name} ドライバー`,
        `${setting.name} アイアン`,
        `${setting.name} パター`,
        `${setting.name} ボール`,
        `${setting.name} WITB`,
        ...seoClubNames.slice(0, 8),
      ],
      image: seoImage,
    });

    setStructuredData('profile-page', {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      name: seoTitle,
      headline: seoTitle,
      description: seoDescription,
      url: toAbsoluteUrl(getSeoPath(`/pros/${slug}`)),
      mainEntity: {
        '@type': 'Person',
        name: setting.name,
        description: setting.summary,
        additionalType: setting.type,
        birthDate: setting.birthDate || undefined,
        nationality: setting.nationality || undefined,
        homeLocation: setting.birthplace || undefined,
        knowsAbout: ['ゴルフ', 'クラブセッティング', ...seoClubNames.slice(0, 10)],
        sameAs: setting.sources.map((source) => source.url).filter(Boolean),
      },
      hasPart: {
        '@type': 'ItemList',
        name: `${setting.name}の掲載クラブ`,
        numberOfItems: setting.clubs.length,
        itemListElement: setting.clubs.map((club, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: `${formatClubLabel(club.category, club.specLabel)} ${club.model}`,
        })),
      },
    });

    setStructuredData('profile-breadcrumbs', {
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
          name: 'プロのクラブセッティング一覧',
          item: toAbsoluteUrl('/pros'),
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: `${setting.name}のクラブセッティング`,
          item: toAbsoluteUrl(getSeoPath(`/pros/${slug}`)),
        },
      ],
    });

    if (!setting.clubs.length) {
      removeStructuredData('profile-faq');
      return;
    }
    setStructuredData('profile-faq', {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: `${setting.name}のクラブセッティングでは何が確認できますか？`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: setting.summary,
          },
        },
        {
          '@type': 'Question',
          name: `${setting.name}の契約メーカーはどこですか？`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: `${setting.name}の契約メーカーは${setting.contractDisplay}です。`,
          },
        },
        {
          '@type': 'Question',
          name: `${setting.name}はどのボールとドライバーを使っていますか？`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: `${setting.name}の使用ボールは${setting.ball}、掲載ドライバーは${driverClub ? driverClub.model : EMPTY_LABEL}です。`,
          },
        },
      ],
    });
  }, [setting, slug]);

  useEffect(
    () => () => {
      removeStructuredData('profile-page');
      removeStructuredData('profile-breadcrumbs');
      removeStructuredData('profile-faq');
    },
    []
  );

  useEffect(() => {
    let isMounted = true;

    const loadArticles = async () => {
      if (!setting) {
        setRelatedArticles([]);
        return;
      }

      const articles = await fetchPublishedArticles({ limit: 50 });
      if (isMounted) {
        setRelatedArticles(pickRecommendedArticles(articles, setting.name));
      }
    };

    loadArticles();
    return () => {
      isMounted = false;
    };
  }, [setting]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] rounded-[1.5rem] bg-white p-7 text-center shadow-sm ring-1 ring-slate-200/80 md:rounded-[2rem] md:p-8">
        <h1 className="text-3xl font-black text-trust-navy">セッティングを読み込んでいます。</h1>
      </div>
    );
  }

  if (!setting) {
    return (
      <div className="min-h-[60vh] rounded-[1.5rem] bg-white p-7 text-center shadow-sm ring-1 ring-slate-200/80 md:rounded-[2rem] md:p-8">
        <h1 className="text-3xl font-black text-trust-navy">セッティングが見つかりません。</h1>
        <button
          onClick={() => navigate('/pros')}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-trust-navy px-5 py-3 text-sm font-black text-white"
        >
          一覧へ戻る
        </button>
      </div>
    );
  }

  const driverClub = setting.clubs.find((club) => club.category === 'Driver');
  const driverDetail = driverClub?.productSlug ? getDriverDetailBySlug(driverClub.productSlug) : undefined;
  const useEstimates = setting.clubs.some(c => c.sourceNote?.startsWith('本人の飛距離目安 ')) &&
    setting.clubs.every(c => c.carryDistance == null && c.totalDistance == null);
  const youtubeSource = setting.sources.find((source) => source.type === 'youtube');
  const primaryYoutubeEmbed = youtubeSource ? getYoutubeEmbedUrl(youtubeSource.url) : null;
  const channelLinks: Array<{ label: string; url: string; icon: typeof Globe }> = [];
  if (setting.websiteUrl) channelLinks.push({ label: '公式サイト', url: setting.websiteUrl, icon: Globe });
  const youtubeChannelUrl = setting.youtubeChannel ? toChannelUrl(setting.youtubeChannel, 'youtube') : undefined;
  if (youtubeChannelUrl) channelLinks.push({ label: 'YouTube', url: youtubeChannelUrl, icon: PlayCircle });
  const instagramChannelUrl = setting.instagramHandle ? toChannelUrl(setting.instagramHandle, 'instagram') : undefined;
  if (instagramChannelUrl) channelLinks.push({ label: 'Instagram', url: instagramChannelUrl, icon: Instagram });
  const xChannelUrl = setting.xHandle ? toChannelUrl(setting.xHandle, 'x') : undefined;
  if (xChannelUrl) channelLinks.push({ label: 'X', url: xChannelUrl, icon: Twitter });

  const visuals = getProfileVisuals(setting.slug, setting.instagramHandle);
  const shaftGuide = shaftGuides.find(g=>g.rows.some(r=>r.slug===setting.slug));
  const comparison = driverGuides.find(g=>g.model && g.rows.some(r=>r.slug===setting.slug));
  const observations = setting.sources.filter(source => source.notes && source.title.startsWith('用具別記録｜'));
  const profileFacts = [
    { label: '生年月日', value: setting.birthDate || EMPTY_LABEL },
    { label: '出身地', value: formatBirthplace(setting.birthplace, setting.nationality) },
    { label: '契約', value: setting.contractDisplay },
    { label: setting.seasonYear && observations.length ? setting.seasonYear+'年のボール' : 'ボール', value: setting.ball },
  ];
  const statCards = [
    { label: 'ヘッドスピード', value: formatStatLabel(setting.headSpeed) },
    { label: '平均スコア', value: formatStatLabel(setting.averageScore) },
    { label: 'ベストスコア', value: formatStatLabel(setting.bestScore) },
  ];
  const dataFreshnessItems = buildDataFreshnessItems(setting);
  const datedHeadline = /^20\d{2}年/.test(setting.strengths[0]) && setting.strengths[2]?.endsWith('本掲載')
    ? setting.strengths.join('｜') : undefined;
  const compactTagline = observations.length ? (setting.clubs.length ? '用具別の記録と'+setting.seasonYear+'年の番手表' : '用具別の記録') : !setting.clubs.length ? '使用クラブ確認中' :
    setting.seasonYear && setting.seasonYear < new Date().getFullYear()
      ? setting.seasonYear + '年の記録｜現在の使用クラブは未確認です' : datedHeadline ?? shortenTagline(setting.tagline);

  const openRelatedArticles = () => {
    setIsRelatedArticlesOpen(true);
    requestAnimationFrame(() => {
      relatedArticlesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };
  const toggleClubDetails = (clubKey: string) => {
    setExpandedClubKeys((current) => ({
      ...current,
      [clubKey]: !current[clubKey],
    }));
  };

  return (
    <div className="min-h-screen overflow-x-hidden pb-20">
      <button
        onClick={() => navigate('/pros')}
        className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition-colors hover:text-trust-navy md:mb-6"
      >
        <ArrowLeft size={16} />
        プロ一覧へ戻る
      </button>

      <section className="overflow-hidden rounded-[1.5rem] bg-slate-950 text-white md:rounded-[2rem]">
        <div className="px-4 py-4 md:px-8 md:py-8">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-black text-cyan-200">
              {setting.type}
            </div>
          </div>

          <div className="mt-3 flex items-start gap-3 md:mt-4 md:gap-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border border-white/10 bg-slate-200 md:h-24 md:w-24">
              {visuals.portraitMedia ? (
                <img
                  src={visuals.portraitMedia.src}
                  alt={visuals.portraitMedia.alt}
                  className="h-full w-full object-cover object-top"
                  onError={(event) => {
                    const fallbackSrc = visuals.portraitMedia?.fallbackSrc;
                    if (!fallbackSrc) return;
                    const target = event.currentTarget;
                    if (target.src === fallbackSrc) return;
                    target.src = fallbackSrc;
                  }}
                />
              ) : (
                <img src={visuals.hero} alt="" className="h-full w-full object-cover object-top" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              {setting.kanaName && <div className="text-[11px] font-bold text-white/65 md:text-xs">{setting.kanaName}</div>}
              <h1 className="mt-1 text-[1.55rem] font-black leading-[1.04] tracking-tight md:text-[4.25rem]">
                {setting.name}
                {setting.age ? <span className="ml-2 text-base font-bold text-white/65 md:text-xl">({setting.age})</span> : null}
              </h1>
              <p className="mt-1.5 text-sm font-bold leading-6 text-cyan-200 md:mt-2 md:text-base">{compactTagline}</p>
              <p className="mt-1 text-sm leading-6 text-slate-300 md:mt-1.5 md:max-w-3xl">{setting.summary}</p>
            </div>
          </div>

          <dl className="mt-3 grid grid-cols-2 gap-2 md:mt-4 md:grid-cols-4">
            {profileFacts.map((fact) => (
              <div key={fact.label} className="rounded-[1rem] border border-white/10 bg-white/5 px-3 py-2.5 md:rounded-2xl">
                <dt className="text-[10px] font-black tracking-[0.14em] text-slate-400">{fact.label}</dt>
                <dd className="mt-1 text-sm font-black leading-5 text-white">{fact.value}</dd>
                {fact.label.endsWith('ボール') && fact.value !== EMPTY_LABEL ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                  <a
                    href={getAffiliateUrl('', fact.value, 'RAKUTEN')}
                    target="_blank"
                    rel="sponsored noopener noreferrer"
                    onClick={() => {
                      trackEvent('click_affiliate_shop', {
                        source_page: 'pro_setting_detail_ball_fact',
                        profile_slug: setting.slug,
                        profile_name: setting.name,
                        shop_id: 'RAKUTEN',
                        shop_name: '楽天市場',
                        product_type: 'golf_ball',
                        model_name: fact.value,
                      });
                    }}
                    className="inline-flex rounded-full bg-[#bf0000] px-3 py-1.5 text-[11px] font-black text-white transition hover:bg-[#a60000]"
                  >
                    楽天で見る
                  </a>
                  <a
                    href={getAffiliateUrl('', fact.value, 'AMAZON')}
                    target="_blank"
                    rel="sponsored noopener noreferrer"
                    onClick={() => {
                      trackEvent('click_affiliate_shop', {
                        source_page: 'pro_setting_detail_ball_fact',
                        profile_slug: setting.slug,
                        profile_name: setting.name,
                        shop_id: 'AMAZON',
                        shop_name: 'Amazon',
                        product_type: 'golf_ball',
                        model_name: fact.value,
                      });
                    }}
                    className="inline-flex rounded-full bg-slate-800 px-3 py-1.5 text-[11px] font-black text-white transition hover:bg-slate-700"
                  >
                    Amazonで見る
                  </a>
                  <a
                    href={getAffiliateUrl('', fact.value, 'YAHOO')}
                    target="_blank"
                    rel="sponsored noopener noreferrer"
                    onClick={() => {
                      trackEvent('click_affiliate_shop', {
                        source_page: 'pro_setting_detail_ball_fact',
                        profile_slug: setting.slug,
                        profile_name: setting.name,
                        shop_id: 'YAHOO',
                        shop_name: 'Yahoo!ショッピング',
                        product_type: 'golf_ball',
                        model_name: fact.value,
                      });
                    }}
                    className="inline-flex rounded-full bg-orange-600 px-3 py-1.5 text-[11px] font-black text-white transition hover:bg-orange-700"
                  >
                    Yahoo!で見る
                  </a>
                  </div>
                ) : null}
              </div>
            ))}
          </dl>

          <dl className="mt-3 grid gap-2 rounded-lg border border-white/10 bg-white/5 p-3 md:mt-4 md:grid-cols-2">
            {dataFreshnessItems.map((item) => (
              <div key={item.label} className="min-w-0">
                <dt className="text-[10px] font-black tracking-[0.14em] text-slate-400">{item.label}</dt>
                <dd className="mt-1 text-sm font-black leading-5 text-white md:text-base">{item.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-3 flex flex-wrap gap-2 md:mt-4">
            <button
              onClick={() => navigate(`/pros?category=${setting.category}`)}
              className="rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs font-black text-white transition hover:bg-white/15 md:text-sm"
            >
              {setting.categoryLabel}
            </button>
            <button
              onClick={() => navigate('/pros')}
              className="rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs font-black text-white transition hover:bg-white/15 md:text-sm"
            >
              一覧で探す
            </button>
            {relatedArticles.length > 0 && (
              <button
                onClick={openRelatedArticles}
                className="rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs font-black text-white transition hover:bg-white/15 md:text-sm"
              >
                関連記事を開く
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="mt-4 rounded-lg bg-emerald-950 px-4 py-5 text-white shadow-sm ring-1 ring-emerald-900/40 md:mt-6 md:px-6">
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <div className="text-[11px] font-black uppercase tracking-[0.16em] text-emerald-200">Golf ID</div>
            <h2 className="mt-2 text-xl font-black md:text-2xl">このクラブ、あなたにも合う？</h2>
            <p className="mt-2 text-sm font-semibold leading-6 text-emerald-50">
              {setting.name}のセッティングを参考にしながら、自分のMy BagやスコアをGolf IDで共有できます。詳しいクラブ診断はMyBagProで確認できます。
            </p>
          </div>
          <a
            href="https://golfid.jp/create"
            onClick={() =>
              trackEvent('mybagpro_to_golfid_click', {
                source_page: 'pro_setting_detail',
                profile_slug: setting.slug,
                profile_name: setting.name,
                destination: 'https://golfid.jp/create',
              })
            }
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-black text-emerald-950 transition hover:bg-emerald-50"
          >
            無料でGolf IDを作る
            <ArrowRight size={16} />
          </a>
        </div>
      </section>

      <section className="mt-4 md:mt-6">
        <div className="rounded-lg bg-white p-4 shadow-sm ring-1 ring-slate-200/80 md:p-5">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="text-[11px] font-black tracking-[0.14em] text-slate-400">PLAYER STATS</div>
              <h2 className="mt-2 text-2xl font-black text-trust-navy">スイングとスコア</h2>
            </div>
            <p className="text-sm leading-6 text-slate-500">
              公開ソース確認分のみ掲載。
            </p>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-1.5 md:mt-5 md:gap-2">
            {statCards.map((card) => (
              <div key={card.label} className="rounded-lg bg-slate-50 px-2.5 py-3 md:px-4 md:py-3.5">
                <div className="text-[10px] font-black tracking-[0.08em] text-slate-400 md:text-[11px] md:tracking-[0.14em]">{card.label}</div>
                <div className="mt-1 text-lg font-black leading-none text-trust-navy md:mt-1.5 md:text-2xl">{card.value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {tournament.rows.some(r=>r.slug===setting.slug) && <a href={tournament.path} className="block rounded-2xl bg-slate-900 p-4 font-bold text-white underline">
        同じ大会の女子プロ14人とシャフトを比較する（2026年ダイキン） →
      </a>}
      {shaftGuide && <a href={shaftGuide.path} className="block rounded-2xl bg-emerald-50 p-4 font-bold text-golf-700 underline">
        {shaftGuide.label}を使う{shaftGuide.rows.length}人の重量と硬さを比較する →
      </a>}
      {comparison && <a href={comparison.path} className="block rounded-2xl bg-emerald-50 p-4 font-bold text-golf-700 underline">
        {comparison.model}の使用プロ{comparison.rows.length}人を比較する（2026年） →
      </a>}
      {observations.length > 0 && (
        <section className="mt-4 rounded-lg bg-white p-4 shadow-sm ring-1 ring-slate-200 md:mt-6 md:p-5">
          <h2 className="text-xl font-black text-trust-navy">用具別の記録</h2>
          {observations.map(source => (
            <div className="mt-3 border-t border-slate-100 pt-3 text-sm leading-6" key={source.url}>
              <a className="font-bold text-golf-700 underline underline-offset-4" href={source.url} target="_blank" rel="noopener noreferrer">{source.title.replace(/^用具別記録｜/, "")} ↗</a>
              <p className="mt-1 text-slate-700">{source.notes}</p>
            </div>
          ))}
        </section>
      )}
      {setting.clubs.length > 0 && <section className="mt-4 md:mt-6">
        <div className="rounded-lg bg-white p-4 shadow-sm ring-1 ring-slate-200/80 md:p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-2xl font-black text-trust-navy">{observations.length ? setting.seasonYear+'年のクラブセッティング' : 'クラブセッティング'}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">{useEstimates ? '飛距離は本人が紹介した目安です。キャリーと総距離の区別は全番手で明示されていません。' : '飛距離はキャリーと総距離を切り替えて確認できます。'}</p>
            </div>
            {useEstimates ? (youtubeSource && <a className="text-sm font-bold text-golf-700 underline" href={youtubeSource.url} target="_blank" rel="noopener noreferrer">本人の解説を動画で見る ↗</a>) : (
            <div className="inline-flex self-start rounded-full bg-slate-100 p-1 ring-1 ring-slate-200">
              {[
                { id: 'carry', label: 'キャリー' },
                { id: 'total', label: '総距離' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setDistanceMode(tab.id as 'carry' | 'total')}
                  className={`rounded-full px-4 py-2 text-sm font-black transition ${
                    distanceMode === tab.id
                      ? 'bg-white text-trust-navy shadow-sm'
                      : 'text-slate-500 hover:text-trust-navy'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>)}
          </div>
          {setting.slug === 'kohei-okada' && (
            <aside className="mt-4 rounded-lg bg-emerald-50 p-4 text-sm leading-6 text-emerald-950">
              <h3 className="font-black">岡田晃平のアイアンは何番から？</h3>
              <p className="mt-1">2026年4月9日のダンロップ公式一覧には、3番にZXi5、5番にZXi7とZ-FORGED IIの両方が載っています。2本の5番を同時に使ったかは確認できません。</p>
              <p className="mt-2">下の飛距離表は過去の資料を含みます。4番の225ydは、公式一覧にある3番の飛距離ではありません。</p>
              <a className="mt-2 inline-block font-bold underline underline-offset-4" href="https://sports.dunlop.co.jp/golf/players/detail/kohei_okada.html" target="_blank" rel="noopener noreferrer">ダンロップ公式で番手を確認する ↗</a>
            </aside>
          )}
          <p className="mt-3 text-xs leading-5 text-slate-600"><span className="md:hidden">複数の行を開いて仕様を比較できます。<br /></span>購入先は広告リンクです。各店の検索結果には別の番手やヘッド単体も含まれます。購入前に番手・ロフト・左右・シャフトをご確認ください。</p>
          <div className="mt-3 overflow-hidden rounded-lg ring-1 ring-slate-200 md:mt-4">
            <div className="hidden bg-slate-100 md:grid md:grid-cols-[0.65fr_1fr_1.7fr_1.85fr_0.7fr_0.7fr_0.7fr_0.9fr_0.9fr]">
              {['クラブ', 'メーカー', 'クラブ名', 'シャフト', '重量', 'ロフト', '硬さ', useEstimates ? '目安' : distanceMode === 'carry' ? 'キャリー' : '総距離', '購入'].map((heading) => (
                <div key={heading} className="px-4 py-3 text-[11px] font-black uppercase tracking-[0.16em] text-slate-500">
                  {heading}
                </div>
              ))}
            </div>

            <div className="divide-y divide-slate-200 bg-white">
              {setting.clubs.map((club, index) => {
                const isDriver = club.category === 'Driver';
                const shaftLabel = [club.shaftBrand, club.shaftModel].filter(Boolean).join(' ');
                const clubKey = `${setting.slug}-${club.category}-${index}`;
                const isExpanded = Boolean(expandedClubKeys[clubKey]);
                const broad = Boolean(broadSearch[clubKey]);
                const search = clubSearch(setting.slug, club, broad);
                const searchChoice = search.spec ? (
                  <div className="mt-2 text-xs leading-5 text-slate-600">
                    <div className="font-bold text-golf-700">検索語　{club.brand} {search.term}</div>
                    <button type="button" className="min-h-12 py-2 text-left font-bold underline underline-offset-4"
                      onClick={()=>{
                        setBroadSearch(prev=>({...prev,[clubKey]:!broad}));
                        trackEvent('change_club_search',{profile_slug:setting.slug,model_name:club.model,
                          ...search.params,next_search_mode:broad?'spec':'model'});
                      }}>
                      {broad ? search.spec+'を指定して探す' : '見つからないときはモデル名だけで探す'}
                    </button>
                  </div>
                ) : null;
                return (
                  <div
                    key={clubKey}
                    className="w-full text-left"
                  >
                    <div className="hidden gap-3 px-4 py-4 md:grid md:grid-cols-[0.65fr_1fr_1.7fr_1.85fr_0.7fr_0.7fr_0.7fr_0.9fr_0.9fr] md:items-center">
                      <div>
                        <div className="text-sm font-black text-trust-navy">{formatClubLabel(club.category, club.specLabel)}</div>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-600">{club.brand || EMPTY_LABEL}</div>
                      </div>
                      <div>
                        <div className="text-sm font-black text-trust-navy">{club.model}</div>
                        {searchChoice}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-600">{shaftLabel || EMPTY_LABEL}</div>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-600">{club.shaftWeight || EMPTY_LABEL}</div>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-600">{club.loft || EMPTY_LABEL}</div>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-600">{club.shaftFlex || EMPTY_LABEL}</div>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-600">
                          {useEstimates ? (club.sourceNote?.match(/^本人の飛距離目安 ([0-9〜]+yd)/)?.[1] || EMPTY_LABEL) : formatDistanceForMode(distanceMode, club.category, club.carryDistance, club.totalDistance)}
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <a
                          href={getAffiliateUrl(club.brand || '', search.term, 'RAKUTEN')}
                          target="_blank"
                          rel="sponsored noopener noreferrer"
                          onClick={() => {
                            trackEvent('click_affiliate_shop', {
                              ...search.params,
                              source_page: 'pro_setting_detail_club_table',
                              profile_slug: setting.slug,
                              profile_name: setting.name,
                              shop_id: 'RAKUTEN',
                              shop_name: '楽天市場',
                              brand: club.brand || '',
                              model_name: club.model,
                              club_category: club.category,
                            });
                          }}
                          className="inline-flex items-center justify-center rounded-full bg-[#bf0000] px-3 py-2 text-xs font-black text-white transition hover:bg-[#a60000]"
                        >
                          楽天で検索
                        </a>
                        <a
                          href={getAffiliateUrl(club.brand || '', search.term, 'AMAZON')}
                          target="_blank"
                          rel="sponsored noopener noreferrer"
                          onClick={() => {
                            trackEvent('click_affiliate_shop', {
                              ...search.params,
                              source_page: 'pro_setting_detail_club_table',
                              profile_slug: setting.slug,
                              profile_name: setting.name,
                              shop_id: 'AMAZON',
                              shop_name: 'Amazon',
                              brand: club.brand || '',
                              model_name: club.model,
                              club_category: club.category,
                            });
                          }}
                          className="inline-flex items-center justify-center rounded-full bg-slate-800 px-3 py-2 text-xs font-black text-white transition hover:bg-slate-700"
                        >
                          Amazonで検索
                        </a>
                        <a
                          href={getAffiliateUrl(club.brand || '', search.term, 'YAHOO')}
                          target="_blank"
                          rel="sponsored noopener noreferrer"
                          onClick={() => {
                            trackEvent('click_affiliate_shop', {
                              ...search.params,
                              source_page: 'pro_setting_detail_club_table',
                              profile_slug: setting.slug,
                              profile_name: setting.name,
                              shop_id: 'YAHOO',
                              shop_name: 'Yahoo!ショッピング',
                              brand: club.brand || '',
                              model_name: club.model,
                              club_category: club.category,
                            });
                          }}
                          className="inline-flex items-center justify-center rounded-full bg-orange-600 px-3 py-2 text-xs font-black text-white transition hover:bg-orange-700"
                        >
                          Yahoo!で検索
                        </a>
                        {isDriver && driverDetail ? (
                          <button
                            onClick={() => {
                              trackEvent('view_product_detail', {
                                source_page: 'pro_setting_detail',
                                profile_slug: setting.slug,
                                profile_name: setting.name,
                                product_slug: driverDetail.slug,
                                product_name: `${driverDetail.brand} ${driverDetail.name}`,
                                category: 'drivers',
                              });
                              navigate(`/clubs/drivers/${driverDetail.slug}`);
                            }}
                            className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-black text-trust-navy transition hover:border-cyan-300 hover:bg-cyan-50"
                          >
                            詳細
                          </button>
                        ) : null}
                      </div>
                    </div>

                    <div className="md:hidden">
                      <button
                        type="button"
                        onClick={() => {
                          toggleClubDetails(clubKey);
                          if (!isExpanded) trackEvent('open_club_details', {
                            ...search.params,
                            source_page: 'pro_setting_detail_club_card',
                            profile_slug: setting.slug,
                            model_name: club.model,
                            club_category: club.category,
                          });
                        }}
                        aria-expanded={isExpanded}
                        className="grid w-full grid-cols-[2.8rem_minmax(0,1fr)_4.2rem_1.25rem] items-center gap-2 px-3 py-3 text-left"
                      >
                        <div className="min-w-0">
                          <div className="text-[11px] font-black uppercase tracking-[0.1em] text-slate-500">
                            {formatClubLabel(club.category, club.specLabel)}
                          </div>
                        </div>
                        <div className="min-w-0">
                          <div className="break-words text-xs font-black text-slate-600">{club.brand || EMPTY_LABEL}</div>
                          <div className="break-words text-sm font-black leading-5 text-trust-navy">{club.model}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-black text-golf-700">
                            {useEstimates ? (club.sourceNote?.match(/^本人の飛距離目安 ([0-9〜]+yd)/)?.[1] || EMPTY_LABEL) : formatDistanceForMode(distanceMode, club.category, club.carryDistance, club.totalDistance)}
                          </div>
                          <span className="text-[11px] font-bold text-emerald-800">{isExpanded ? '閉じる' : '仕様・購入先'}</span>
                        </div>
                        <ChevronDown
                          size={16}
                          className={`justify-self-end text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                        />
                      </button>

                      {isExpanded ? (
                        <div className="border-t border-slate-100 px-3 pb-3 pt-3">
                          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                            <div>
                              <div className="text-[10px] font-black tracking-[0.14em] text-slate-400">シャフト</div>
                              <div className="mt-0.5 font-bold leading-5 text-slate-600">{shaftLabel || EMPTY_LABEL}</div>
                            </div>
                            <div>
                              <div className="text-[10px] font-black tracking-[0.14em] text-slate-400">重量</div>
                              <div className="mt-0.5 font-bold leading-5 text-slate-600">{club.shaftWeight || EMPTY_LABEL}</div>
                            </div>
                            <div>
                              <div className="text-[10px] font-black tracking-[0.14em] text-slate-400">ロフト / 硬さ</div>
                              <div className="mt-0.5 font-bold leading-5 text-slate-600">
                                {[club.loft || EMPTY_LABEL, club.shaftFlex || EMPTY_LABEL].join(' / ')}
                              </div>
                            </div>
                          </div>

                          {club.sourceNote ? (
                            <div className="mt-2 rounded-md bg-slate-50 px-3 py-2 text-xs font-bold leading-5 text-slate-500">
                              {setting.slug === 'kohei-okada' && club.specLabel === '4I' ? '過去の資料に基づく4番の参考値です。2026年4月9日の公式一覧に4番はありません。' : club.sourceNote}
                            </div>
                          ) : null}

                          {searchChoice}
                          <div className="mt-3 flex flex-wrap gap-2">
                            <a
                              href={getAffiliateUrl(club.brand || '', search.term, 'RAKUTEN')}
                              target="_blank"
                              rel="sponsored noopener noreferrer"
                              onClick={() => {
                                trackEvent('click_affiliate_shop', {
                                  ...search.params,
                                  source_page: 'pro_setting_detail_club_card',
                                  profile_slug: setting.slug,
                                  profile_name: setting.name,
                                  shop_id: 'RAKUTEN',
                                  shop_name: '楽天市場',
                                  brand: club.brand || '',
                                  model_name: club.model,
                                  club_category: club.category,
                                });
                              }}
                              className="inline-flex min-w-[7rem] flex-1 items-center justify-center rounded-full bg-[#bf0000] px-4 py-2.5 text-xs font-black text-white"
                            >
                              楽天で検索
                            </a>
                            <a
                              href={getAffiliateUrl(club.brand || '', search.term, 'AMAZON')}
                              target="_blank"
                              rel="sponsored noopener noreferrer"
                              onClick={() => {
                                trackEvent('click_affiliate_shop', {
                                  ...search.params,
                                  source_page: 'pro_setting_detail_club_card',
                                  profile_slug: setting.slug,
                                  profile_name: setting.name,
                                  shop_id: 'AMAZON',
                                  shop_name: 'Amazon',
                                  brand: club.brand || '',
                                  model_name: club.model,
                                  club_category: club.category,
                                });
                              }}
                              className="inline-flex min-w-[7rem] flex-1 items-center justify-center rounded-full bg-slate-800 px-4 py-2.5 text-xs font-black text-white"
                            >
                              Amazonで検索
                            </a>
                            <a
                              href={getAffiliateUrl(club.brand || '', search.term, 'YAHOO')}
                              target="_blank"
                              rel="sponsored noopener noreferrer"
                              onClick={() => {
                                trackEvent('click_affiliate_shop', {
                                  ...search.params,
                                  source_page: 'pro_setting_detail_club_card',
                                  profile_slug: setting.slug,
                                  profile_name: setting.name,
                                  shop_id: 'YAHOO',
                                  shop_name: 'Yahoo!ショッピング',
                                  brand: club.brand || '',
                                  model_name: club.model,
                                  club_category: club.category,
                                });
                              }}
                              className="inline-flex min-w-[7rem] flex-1 items-center justify-center rounded-full bg-orange-600 px-4 py-2.5 text-xs font-black text-white"
                            >
                              Yahoo!で検索
                            </a>
                            {isDriver && driverDetail ? (
                              <button
                                onClick={() => {
                                  trackEvent('view_product_detail', {
                                    source_page: 'pro_setting_detail',
                                    profile_slug: setting.slug,
                                    profile_name: setting.name,
                                    product_slug: driverDetail.slug,
                                    product_name: `${driverDetail.brand} ${driverDetail.name}`,
                                    category: 'drivers',
                                  });
                                  navigate(`/clubs/drivers/${driverDetail.slug}`);
                                }}
                                className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-black text-trust-navy"
                              >
                                詳細
                              </button>
                            ) : null}
                          </div>
                        </div>
                      ) : null}

                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>}

      {setting.sources.length > 0 && (
        <section className="mt-4 md:mt-6">
          <div className="rounded-lg bg-white p-4 shadow-sm ring-1 ring-slate-200/80 md:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-black tracking-[0.14em] text-slate-400">SOURCE NOTES</div>
                <h2 className="mt-1.5 text-xl font-black text-trust-navy">確認ソース</h2>
              </div>
              <p className="text-xs leading-5 text-slate-500">
                要点のみ表示
              </p>
            </div>
            <div className="mt-3 grid gap-2.5">
              {setting.sources.map((source) => {
                const sourceDateLabel = extractSourceDateLabel(source);
                return (
                  <div
                    key={`${source.type}-${source.url}`}
                    className="rounded-lg bg-slate-50/80 px-3 py-2.5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-[10px] font-black tracking-[0.14em] text-slate-400">{formatSourceTypeLabel(source.type)}</div>
                        {source.url.startsWith('https://') ? (
                          <a href={source.url} target="_blank" rel="noopener noreferrer" className="mt-1 block break-words text-sm font-black text-trust-navy underline underline-offset-4">{source.title} ↗</a>
                        ) : <div className="mt-1 text-sm font-black text-trust-navy">{source.title}</div>}
                      </div>
                      {sourceDateLabel && (
                        <div className="shrink-0 text-right text-[11px] font-bold leading-4 text-slate-500">
                          <div className="text-[10px] font-black tracking-[0.12em] text-slate-400">資料の時期</div>
                          <div>{sourceDateLabel}</div>
                        </div>
                      )}
                    </div>
                    {source.notes && <p className="mt-1 text-xs font-bold text-slate-500">{simplifySourceNote(source.notes)}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="mt-4 md:mt-6">
        <div className="overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-slate-200/80">
          <button
            type="button"
            onClick={() => setIsMediaSectionOpen((open) => !open)}
            className="flex w-full items-center justify-between gap-4 border-b border-slate-200/80 px-4 py-3.5 text-left md:px-7 md:py-4"
          >
            <h2 className="text-xl font-black text-trust-navy md:text-2xl">動画と公式リンク</h2>
            <span className="inline-flex items-center gap-2 text-sm font-black text-slate-500">
              {isMediaSectionOpen ? '閉じる' : '開く'}
              <ChevronDown size={18} className={`transition-transform ${isMediaSectionOpen ? 'rotate-180' : ''}`} />
            </span>
          </button>

          {isMediaSectionOpen && (
            <>
              {primaryYoutubeEmbed ? (
                <div className="aspect-video w-full bg-slate-950">
                  <iframe
                    src={primaryYoutubeEmbed}
                    title={`${setting.name}のスイングまたはセッティング動画`}
                    className="h-full w-full"
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="relative overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(34,197,94,0.18),_transparent_35%),linear-gradient(135deg,#0f172a_0%,#111827_50%,#0b1120_100%)] px-4 py-7 text-white md:px-7 md:py-10">
                  <div className="max-w-xl">
                    <h3 className="text-2xl font-black tracking-tight">動画は順次追加しています。</h3>
                  </div>
                </div>
              )}

              {channelLinks.length > 0 && (
                <div className="border-t border-slate-200/80 px-4 py-4 md:px-7">
                  <div className="flex flex-wrap gap-3">
                    {channelLinks.map((link) => {
                      const Icon = link.icon;
                      return (
                        <a
                          key={link.label}
                          href={link.url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() =>
                            trackEvent('open_profile_channel', {
                              source_page: 'pro_setting_detail',
                              profile_slug: setting.slug,
                              profile_name: setting.name,
                              channel_label: link.label,
                            })
                          }
                          className="inline-flex items-center gap-2 rounded-full bg-slate-50/80 px-4 py-2 text-sm font-black text-slate-700 transition-colors hover:bg-slate-50"
                        >
                          <Icon size={15} />
                          {link.label}
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {relatedArticles.length > 0 && (
        <section ref={relatedArticlesRef} className="mt-4 rounded-lg bg-white shadow-sm ring-1 ring-slate-200/80 md:mt-5">
          <button
            type="button"
            onClick={() => setIsRelatedArticlesOpen((open) => !open)}
            className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left md:px-6"
          >
            <div>
              <div className="text-[11px] font-black tracking-[0.14em] text-slate-400">ARTICLES</div>
              <h2 className="mt-1.5 text-xl font-black tracking-tight text-trust-navy md:text-2xl">関連記事</h2>
            </div>
            <span className="inline-flex items-center gap-2 text-sm font-black text-slate-500">
              {isRelatedArticlesOpen ? '閉じる' : '開く'}
              <ChevronDown size={18} className={`transition-transform ${isRelatedArticlesOpen ? 'rotate-180' : ''}`} />
            </span>
          </button>
          {isRelatedArticlesOpen && (
            <div className="border-t border-slate-200/80 px-4 py-4 md:px-6">
              <div className="mb-4 flex justify-end">
                <button
                  onClick={() => navigate('/articles')}
                  className="inline-flex items-center gap-2 rounded-full bg-slate-50/80 px-4 py-2 text-sm font-black text-slate-600 transition hover:bg-slate-100/80"
                >
                  記事一覧
                  <ArrowRight size={14} />
                </button>
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                {relatedArticles.map((article) => (
                  <button
                    key={article.slug}
                    onClick={() => navigate(`/articles/${article.slug}`)}
                    className="rounded-lg bg-slate-50/80 p-4 text-left transition hover:-translate-y-0.5 hover:bg-slate-50"
                  >
                    <div className="text-[11px] font-black tracking-[0.14em] text-slate-400">
                      {articleTypeLabel[article.articleType]}
                    </div>
                    <h3 className="mt-2 text-base font-black tracking-tight text-trust-navy">{article.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{article.excerpt}</p>
                    <div className="mt-3 inline-flex items-center gap-2 text-sm font-black text-golf-700">
                      記事を読む
                      <ArrowRight size={14} />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {driverDetail && (
        <section className="mt-4 rounded-lg bg-white p-4 shadow-sm ring-1 ring-slate-200/80 md:mt-5 md:p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-black tracking-[0.14em] text-slate-400">DRIVER DETAIL</div>
              <h2 className="mt-2 text-2xl font-black tracking-tight text-trust-navy">
                {driverDetail.brand} {driverDetail.name}
              </h2>
            </div>
            <button
              onClick={() => navigate(`/clubs/drivers/${driverDetail.slug}`)}
              className="inline-flex items-center gap-2 rounded-lg bg-trust-navy px-5 py-3 text-sm font-black text-white transition hover:bg-slate-800"
            >
              ドライバー詳細を見る
              <ShoppingBag size={16} />
            </button>
          </div>
        </section>
      )}

    </div>
  );
};
