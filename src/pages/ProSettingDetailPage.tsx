import {profileHighlight,playerSeo} from '../lib/profileHighlights.mjs';
import {DriverProductLink} from '../components/DriverProductLink';
import { clubLabel, shaftSummary, ballLabel } from '../lib/equipmentDisplay.mjs';
import {ProductPhotos} from '../components/ProductPhotos';
import {ShopDisclosure} from '../components/ShopDisclosure';
import { EquipmentShops } from '../components/EquipmentShops';
import { bagComparison, retailNotice, featuredComparison, clubSearch, driverVariant, equipmentArticle } from '../lib/clubSearch.mjs';
import { driverGuides, loftLabel, tournament, shaftGuides } from '../lib/driverGuides.mjs';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, Globe, Instagram, PlayCircle, ShoppingBag, Twitter } from 'lucide-react';
import { findPlayer, indexPlayer } from '../lib/playerSearch';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { getDriverDetailBySlug } from '../data/featuredSettings';
import { trackEvent } from '../lib/analytics';
import { fetchPublishedArticles, type PublicArticle } from '../lib/articles';
import { peerBags } from '../lib/peerBags.mjs';
import { fetchPublishedSettingProfiles, fetchPublishedSettingProfileBySlug, type PublicSettingProfile } from '../lib/contentProfiles';
import { getProfileVisuals } from '../lib/profileVisuals';
import { saveRecentlyViewed } from '../lib/recentlyViewed';
import { applySeo, getSeoPath, removeStructuredData, setStructuredData, toAbsoluteUrl } from '../lib/seo';
import { ClubShopLinks } from '../components/ClubShopLinks';
import { driverListing, woodListing, shortGameListing } from '../utils/affiliate';

const EMPTY_LABEL = '-';

const formatClubLabel = (category: string, specLabel?: string) => {
  if (specLabel==='6UT（レディス）')return '6UT';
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
    .replace(/が際立つ(?:注目|発信者)セッティング$/, '')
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

const peerInput=(p:PublicSettingProfile)=>({
  slug:p.slug,name:p.name,year:p.seasonYear,clubs:p.clubs,pro:p.type==='Tour Pro',sourced:p.sources.some(s=>s.url),
});

function PeerLinks({setting}:{setting:PublicSettingProfile}){
  const [peers,setPeers]=useState<ReturnType<typeof peerBags>>([]);
  useEffect(()=>{
    let active=true;
    fetchPublishedSettingProfiles().then(players=>{
      if(active)setPeers(peerBags(peerInput(setting),players.map(peerInput)));
    });
    return ()=>{active=false;};
  },[setting]);
  const panel=useRef<HTMLElement>(null);
  const counted=useRef(false);
  const used=useRef(false);
  const seen=useRef(false);
  const recordSeen=()=>{
    if(seen.current)return;
    seen.current=true;
    trackEvent('pro_peer_view',{profile_slug:setting.slug});
  };
  useEffect(()=>{
    const element=panel.current;
    if(!element || !peers.length)return;
    if(!counted.current){
      counted.current=true;
      trackEvent('pro_peer_available',{profile_slug:setting.slug});
    }
    if(!('IntersectionObserver' in window))return;
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting && entry.intersectionRatio>=0.5){
        recordSeen();
        observer.disconnect();
      }
    },{threshold:0.5});
    observer.observe(element);
    return ()=>observer.disconnect();
  },[peers,setting.slug]);
  if(!peers.length)return null;
  return <nav ref={panel} aria-label="同じモデルを使う選手" className="mt-4 rounded-xl border border-emerald-100 bg-white p-4">
    <h2 className="font-bold text-trust-navy">同じモデルを使う選手の番手表</h2>
    <div className="mt-2 grid gap-2 md:grid-cols-2">{peers.map(peer=>
      <Link key={peer.slug} to={'/pros/'+peer.slug+'#clubs'}
        onClick={()=>{
          recordSeen();
          if(!used.current){
            used.current=true;
            trackEvent('pro_peer_used',{profile_slug:setting.slug});
          }
          trackEvent('pro_peer_click',{profile_slug:setting.slug,destination:'/pros/'+peer.slug,model_name:peer.model,club_spec:peer.spec});}}
        className="flex min-h-14 items-center justify-between gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-950 hover:bg-emerald-100">
        <span className="min-w-0"><b>{peer.name}</b>　{peer.year}年
          <span className="block break-words">{peer.spec}　{peer.model} {peer.loft}</span>
        </span><ArrowRight size={16} className="shrink-0"/>
      </Link>)}</div>
  </nav>;
}

export const ProSettingDetailPage = () => {
  const navigate = useNavigate();
  const {state,hash} = useLocation();
  const listQuery = typeof state?.listQuery === 'string' ? state.listQuery : '';
  const listPath = listQuery ? '/pros?' + listQuery : '/pros';
  const [showShafts,setShowShafts] = useState(true);
  const { slug } = useParams<{ slug: string }>();
  const [setting, setSetting] = useState<PublicSettingProfile | null>(null);
  const [relatedArticles, setRelatedArticles] = useState<PublicArticle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [distanceMode, setDistanceMode] = useState<'carry' | 'total'>('carry');
  const [isMediaSectionOpen, setIsMediaSectionOpen] = useState(false);
  const [isRelatedArticlesOpen, setIsRelatedArticlesOpen] = useState(false);
  const [broadSearch, setBroadSearch] = useState<Record<string,boolean>>({});
  const [expandedClubKeys, setExpandedClubKeys] = useState<Record<string, boolean>>({});
  const highlight=setting && profileHighlight(setting.slug,setting.seasonYear,setting.summary);
  useEffect(()=>{
    if(hash!=='#clubs' || isLoading || setting?.slug!==slug)return;
    const frame=requestAnimationFrame(()=>document.getElementById('clubs')?.scrollIntoView({block:'start'}));
    return ()=>cancelAnimationFrame(frame);
  },[hash,isLoading,setting,slug]);
  const relatedArticlesRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadSetting = async () => {
      if (!slug) {
        setSetting(null);
        setIsLoading(false);
        return;
      }
      setExpandedClubKeys({});
      setBroadSearch({});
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

    const seoClubNames = setting.clubs
      .map((club) => [club.brand, club.model].filter(Boolean).join(' '))
      .filter(Boolean);
    const {title:seoTitle,description:seoDescription}=playerSeo(setting);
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
          name: `${formatClubLabel(club.category, club.specLabel)} ${clubLabel(club).full}`,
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
            text: setting.ball===EMPTY_LABEL ? '使用ボールはこの資料では未確認です。掲載ドライバーは'+(driverClub ? clubLabel(driverClub).full : EMPTY_LABEL)+'です。' :
              `${setting.name}の使用ボールは${setting.ball}、掲載ドライバーは${driverClub ? clubLabel(driverClub).full : EMPTY_LABEL}です。`,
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
          onClick={() => navigate(listPath)}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-trust-navy px-5 py-3 text-sm font-black text-white"
        >
          一覧へ戻る
        </button>
      </div>
    );
  }

  const driverClub = setting.clubs.find((club) => club.category === 'Driver');
  const driverDetail = driverClub?.productSlug && !retailNotice(setting.slug,driverClub) ? getDriverDetailBySlug(driverClub.productSlug) : undefined;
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
  const comparisonLink = (slug:string, label:string) => (
    <Link to={'/articles/'+slug} className="my-2 flex min-h-12 items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-white px-3 py-2 text-sm font-bold leading-6 text-emerald-900"
      onClick={()=>trackEvent('article_journey_click',{source_page:'pro_setting_detail',profile_slug:setting.slug,article_slug:slug,journey_id:'equipment_compare',destination:'/articles/'+slug})}>
      {label}<ArrowRight size={16} className="shrink-0"/>
    </Link>
  );
  const featured = featuredComparison(setting.slug,setting.seasonYear ?? undefined,setting.clubs);
  const primaryModel = driverVariant(driverClub)?.model;
  const comparison = primaryModel && driverGuides.find(g=>g.model===primaryModel) || undefined;
  const observations = setting.sources.filter(source => source.notes && source.title.startsWith('用具別記録｜'));
  const profileFacts = [
    { label: '生年月日', value: setting.birthDate || EMPTY_LABEL },
    { label: '出身地', value: formatBirthplace(setting.birthplace, setting.nationality) },
    { label: '契約', value: setting.contractDisplay },
  ].filter(fact => fact.value && fact.value !== EMPTY_LABEL);
  const statCards = [
    { label: '平均スコア', value: formatStatLabel(setting.averageScore) },
    { label: 'ベストスコア', value: formatStatLabel(setting.bestScore) },
  ].filter(stat => stat.value !== EMPTY_LABEL);
  const dataFreshnessItems = buildDataFreshnessItems(setting);
  const datedHeadline = /^20\d{2}年/.test(setting.strengths[0]) && setting.strengths[2]?.endsWith('本掲載')
    ? setting.strengths.slice(1).join('｜') : undefined;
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

  const result = listQuery ? findPlayer(indexPlayer(setting), new URLSearchParams(listQuery).get('search') || '') : null;
  const matched = result?.match;
  const hasCarry = setting.clubs.some(c=>c.carryDistance!=null);
  const hasTotal = setting.clubs.some(c=>c.totalDistance!=null);
  const mode = !hasCarry ? 'total' : !hasTotal ? 'carry' : distanceMode;
  const hasDistance = useEstimates || hasCarry || hasTotal;
  const distanceTitle = useEstimates ? '目安' : mode==='carry' ? 'キャリー' : '総距離';
  return (
    <div className="mx-auto min-h-screen max-w-6xl pb-12 [overflow-wrap:anywhere]">
      <nav className="mb-2 flex flex-wrap items-center justify-between gap-1 text-sm font-bold text-emerald-800 max-[360px]:text-xs">
        <Link to={listPath} replace={Boolean(listQuery)} className="flex min-h-11 items-center gap-1"><ArrowLeft size={16}/>{listQuery?'検索結果に戻る':'選手一覧'}</Link>
        {setting.clubs.length>0 && <a href="#clubs" className="inline-flex min-h-11 items-center rounded-lg bg-emerald-800 px-3 text-white hover:bg-emerald-900"
          onClick={()=>trackEvent('jump_to_clubs',{profile_slug:setting.slug,source_page:'pro_setting_detail'})}>番手表へ ↓</a>}
        {setting.sources.length>0 && <a href="#sources" className="flex min-h-11 items-center">出典へ ↓</a>}
      </nav>
      <header className="flex items-center gap-3 sm:gap-5">
        {visuals.portraitMedia && <img className="h-16 w-16 shrink-0 rounded-full bg-slate-100 object-cover object-top md:h-20 md:w-20"
          src={visuals.portraitMedia.src} alt={visuals.portraitMedia.alt}
          onError={e=>{e.currentTarget.hidden=true;}}/>}
        <div className="min-w-0">
          <div className="text-xs font-bold text-emerald-800"><Link className="underline underline-offset-2" to={`/pros?category=${setting.category}`}>{setting.categoryLabel}</Link>　{dataFreshnessItems[0].value}</div>
          <h1 className="my-1 text-2xl font-black leading-tight tracking-tight md:text-4xl">{setting.name}</h1>
          <p className="text-sm font-bold leading-5 text-slate-700">{compactTagline}</p>
        </div>
      </header>
      {highlight && <p className="mt-3 text-sm leading-6 text-slate-700 md:text-base md:leading-7">{highlight.text}</p>}
      {highlight && ['yumeno-masada','nelly-korda'].includes(setting.slug) &&
        <Link to={'/articles/'+setting.slug+'-2026-setting-update'} className="flex min-h-11 items-center gap-2 py-2 text-sm font-bold text-emerald-900 underline"
          onClick={()=>trackEvent('article_journey_click',{profile_slug:setting.slug,article_slug:setting.slug+'-2026-setting-update',source_page:'pro_setting_detail'})}>
          {setting.slug==='yumeno-masada'?'5Uから11Wへ。約170ヤードをどう狙う？':'NK Protoとウェッジを9月・12月の公式資料で比較'} →
        </Link>}
      {!setting.clubs.length && <p className="my-4 text-sm leading-6">{setting.summary}</p>}
      {setting.ball && setting.ball !== EMPTY_LABEL && (
        <details key={'ball-'+setting.slug} open={result?.ballMatch} className="my-2 rounded-xl border border-emerald-200 bg-emerald-50/50 px-3 pb-0 open:pb-3"
          onToggle={event=>{if(event.currentTarget.open && !result?.ballMatch) trackEvent('open_ball_details',{profile_slug:setting.slug,model_name:setting.ball});}}>
          <summary className="min-h-12 cursor-pointer py-3 text-sm font-bold text-emerald-900">
            {setting.seasonYear && observations.length ? setting.seasonYear+'年の使用ボール' : '使用ボール'}　{ballLabel(setting.ball)}
          </summary>
          {/Z[- ]?STAR\b/i.test(setting.ball) && comparisonLink('srixon-z-star-xv-diamond-2025','Z-STAR・XV・ダイヤモンドを比較（2025年モデル）')}
          <EquipmentShops slug={setting.slug} name={setting.name} ball={setting.ball}/>
        </details>
      )}
      <section className="my-3 rounded-xl border border-slate-200 bg-white px-3 pb-3 md:px-5">
        <div className="flex min-h-11 items-center justify-between gap-1">
          <h2 className="text-sm font-bold text-emerald-900">プロフィール・スコア</h2>
          {relatedArticles.length > 0 && <button type="button" onClick={openRelatedArticles}
            className="min-h-11 text-sm font-bold text-emerald-800 hover:underline">関連記事 ↓</button>}
        </div>
        <p className="text-sm text-slate-600">{setting.kanaName}　{setting.type} {setting.age ? setting.age+'歳' : ''}</p>
        {!!setting.clubs.length && setting.summary !== highlight?.text && <p className="mt-1 text-sm leading-6">{setting.summary}</p>}
        <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-2 border-t border-slate-100 pt-2 md:gap-x-8">
          {[...profileFacts,...statCards].map(fact=>
            <div key={fact.label}>
              <dt className="text-xs text-slate-600">{fact.label}</dt>
              <dd className="text-sm font-bold leading-5 text-slate-900">{fact.value}</dd>
            </div>)}
          {setting.speedRecord && <div>
            <dt className="text-xs text-slate-600">ヘッドスピード（MAX）</dt>
            <dd className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-sm font-bold">{setting.headSpeed}</span>
              <a className="text-xs text-emerald-800 underline" href={setting.speedRecord.url} target="_blank" rel="noopener noreferrer">{setting.speedRecord.context}</a>
            </dd>
          </div>}
        </dl>
      </section>
      {observations.length > 0 && (
        <details className="mb-3 rounded-lg bg-emerald-50 px-3 text-emerald-950" open={!setting.clubs.length}>
          <summary className="cursor-pointer py-3 text-sm font-bold">{setting.clubs.length?'番手表とは別の用具記録':'用具別の記録'}（{observations.length}件）</summary>
          {observations.map(source => (
            <div className="mt-3 border-t border-slate-100 pt-3 text-sm leading-6" key={source.url}>
              <a className="font-bold text-golf-700 underline underline-offset-4" href={source.url} target="_blank" rel="noopener noreferrer">{source.title.replace(/^用具別記録｜/, "")} ↗</a>
              <p className="mt-1 text-slate-700">{source.notes}</p>
            </div>
          ))}
        </details>
      )}

      {setting.clubs.length > 0 && <section id="clubs" className="scroll-mt-24">
        {setting.slug==='yumeno-masada' && setting.summary?.startsWith('政田夢乃の番手表は2026年ダイキン') && (
          <aside className="mb-4 rounded-lg bg-emerald-50 p-4 text-sm leading-6 text-slate-800">
            <strong>下の表は開幕戦の14本です。</strong>
            <p>10月公開の練習日には5Uが外れ、9Wと11Wが入りました。撮影は15本で、試合当日の14本は未確認です。</p>
            {comparisonLink('yumeno-masada-2026-setting-update','秋の15本とTRTLパターの変更を読む')}
          </aside>
        )}
        {setting.slug==='sakuma-akari' && setting.seasonYear===2026 && setting.summary?.includes('ダイキンオーキッド') && (
          <aside className="mb-4 rounded-lg bg-emerald-50 p-4 text-sm leading-6 text-slate-800">
            <strong>この表は3月のダイキンオーキッドレディス取材時の記録です。</strong>
            <p>11月の優勝時はi240の5番から4番に替え、6番からPWはBLUEPRINT Tを使用。G430の5番ハイブリッドは残っています。</p>
            {comparisonLink('i240-single-iron-pros','春と秋で変わったi240の番手とロフトを読む')}
          </aside>
        )}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-black md:text-2xl">{setting.seasonYear ? setting.seasonYear+'年の' : ''}クラブセッティング</h2>
            {hasCarry && hasTotal && (
            <div className="inline-flex self-start rounded-full bg-slate-100 p-1 ring-1 ring-slate-200">
              {[
                { id: 'carry', label: 'キャリー' },
                { id: 'total', label: '総距離' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  aria-pressed={mode===tab.id} onClick={() => setDistanceMode(tab.id as 'carry' | 'total')}
                  className={`min-h-11 rounded-full px-4 py-2 text-sm font-black transition ${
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

          <div className="mt-2 flex flex-wrap items-center gap-x-4 text-sm font-bold text-emerald-800">
            {matched && <button className="min-h-11 underline underline-offset-4" onClick={()=>{
              const row = document.getElementById('matched-club');
              row?.focus({preventScroll:true});
              row?.scrollIntoView({block:'center'});
            }}>検索した{formatClubLabel(matched.category,matched.specLabel)}へ ↓</button>}
            {setting.clubs.some(c=>c.shaftModel || c.shaftBrand) &&
              <button className="min-h-11 rounded-lg border border-emerald-200 bg-white px-3 aria-pressed:bg-emerald-800 aria-pressed:text-white md:hidden"
                aria-pressed={showShafts} onClick={()=>setShowShafts(!showShafts)}>
                {showShafts?'シャフトを隠す':'シャフトを一覧表示'}
              </button>}
            {useEstimates && youtubeSource && <a className="inline-flex min-h-11 items-center py-1 text-sm font-bold text-emerald-800 underline" href={youtubeSource.url} target="_blank" rel="noopener noreferrer">本人の解説動画 ↗</a>}
            {featured ? <Link to={'/articles/'+featured.article}
              className="inline-flex min-h-11 items-center gap-2 py-1 leading-5 hover:underline"
              onClick={()=>trackEvent('article_journey_click',{source_page:'pro_setting_detail',profile_slug:setting.slug,
                article_slug:featured.article,journey_id:'bag_header_compare',destination:'/articles/'+featured.article})}>
              {featured.label}<ArrowRight size={16} className="shrink-0"/>
            </Link> : <a href={(comparison || shaftGuide)?.path || '/clubs/drivers'} className="inline-flex min-h-11 items-center">
              {comparison ? (comparison.model==='Qi4D'?'Qi4D Core':comparison.model)+'を比較' : shaftGuide ? 'シャフトを比較' : 'ドライバー比較'} →
            </a>}
          </div>
          <p className="my-2 text-xs leading-5 text-slate-600">{useEstimates && '飛距離は本人の目安で、キャリーと総距離の区別はありません。'} 番手を開くと仕様と購入先を確認できます。</p>
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <div className="grid grid-cols-[3.3rem_minmax(0,1fr)_4.5rem_1rem] items-center gap-2 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600 md:grid-cols-[5rem_2fr_1.7fr_5rem_6rem_1rem] md:px-5 max-[360px]:grid-cols-[2.5rem_minmax(0,1fr)_3.6rem_1rem] max-[360px]:gap-1.5">
              <span>番手</span><span>モデル</span><span className="hidden md:block">シャフトモデル ／ フレックス</span><span className="hidden md:block">ロフト</span><span className="text-right">{hasDistance ? distanceTitle : '仕様'}</span>
            </div>
            <div className="divide-y divide-slate-200 bg-white">
              {setting.clubs.map((club, index) => {
                const isDriver = club.category === 'Driver';
                const shaft=shaftSummary(club), label=clubLabel(club);
                const clubKey = `${setting.slug}-${club.category}-${index}`;
                const isExpanded = Boolean(expandedClubKeys[clubKey]);
                const broad = Boolean(broadSearch[clubKey]);
                const equipmentSlug = equipmentArticle(club);
                const bagGuide = bagComparison(club,setting.slug);
                const variant = driverVariant(club);
                const guide = variant && driverGuides.find(g=>g.model===variant.model);
                const examples = guide?.rows.filter((row,i,rows)=>rows.findIndex(r=>r.loft===row.loft)===i);
                const notice = retailNotice(setting.slug,club);
                const search = clubSearch(setting.slug, club, broad);
                const useReviewedTerm = search.params.search_trial==='category_20261217';
                const shopBrand = (useReviewedTerm ? club.brand : variant?.brand || club.brand) || '';
                const term = useReviewedTerm ? search.term : variant?.term || search.term;
                const numberSearch = !notice && useReviewedTerm &&
                  ['Driver','Fairway Wood','Utility'].includes(club.category) &&
                  ['aoki-serena','shiho-kawasaki','arimura-chie','asuka-kashiwabara','ayako-kimura',
                    'in-gee-chun','kanazawa-shina','nanoko-hayashi','nelly-korda'].includes(setting.slug);
                const compact = numberSearch || (!notice && club.category !== 'Wedge' &&
                  ['momoka-miura','erina-hara','katsumasa-miyamoto'].includes(setting.slug));
                const extra = isExpanded && !notice ? shortGameListing(club,setting.slug) : undefined;
                const listing = isExpanded && !notice ? extra ?? driverListing(club) ?? woodListing(club) : undefined;
                const shopTerm = extra?.query ?? (listing && !isDriver && !search.spec ? term+' '+club.specLabel : term);
                const layout = extra ? 'retail_20261227' : listing ? 'retail_20261226' : numberSearch ? 'number_choice_20261222' : compact ? 'spec_first_20261222' : 'standard';
                const products = isExpanded && <>
                  {equipmentSlug==='g440-max-vs-k-driver' && variant &&
                    <ProductPhotos key={variant.model} profile={setting.slug} model={variant.model}/>}
                  {variant && club.brand && <DriverProductLink brand={variant.brand} model={variant.model}
                    loft={club.loft||''} context={{profile_slug:setting.slug,
                      source_page:window.matchMedia('(min-width:768px)').matches?'pro_setting_detail_club_table':'pro_setting_detail_club_card'}}/>}
                </>;
                const comparisons = isExpanded && <>
                  {bagGuide && comparisonLink(bagGuide.slug,bagGuide.label)}
                  {equipmentSlug==='srixon-zxi-vs-ls-driver-2024' && /ZXi LS/i.test(club.model) &&
                    comparisonLink('zxi-ls-9-vs-10-5-pros','ZXi LSの9°と10.5°｜小祝さくら・岡田晃平を比較')}
                  {equipmentSlug==='g440-lst-max-5w' && /G440 MAX/i.test(club.model) &&
                    comparisonLink('g440-max-5w-pro-shafts','G440 MAXの5W｜3人のシャフトと次のUTを比較')}
                  {equipmentSlug && comparisonLink(equipmentSlug, {
                    'g440-lst-max-5w': 'G440の5WはLSTとMAXでどう違う？',
                    'quantum-max-fast-5w-4u': 'QUANTUM MAX FASTの5Wと4Uを比較',
                    'g440-max-vs-k-driver': 'G440 MAXとKのドライバーを打点別に比較',
                    'srixon-zxi-vs-ls-driver-2024': 'ZXiとZXi LSのドライバーを比較｜中古の確認点',
                  }[equipmentSlug])}
                  {club.category==='Fairway Wood' && /^G440 MAX(?: Fairway Wood| フェアウェイウッド|（17度）)?$/i.test(club.model)
                    && /^(3|4|5|7)W$/.test(club.specLabel||'')
                    && comparisonLink('g440-max-3w-4w-5w','G440 MAXの3W・4W・5W・7Wを長さとロフトで比較')}
                  {guide && examples && (
                    <div className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-950">
                      <p className="font-bold">{guide.model==='Qi4D'?'Qi4D Core':guide.model} のロフト別使用例</p>
                      <p className="mt-1 text-xs leading-5">2026年の比較対象{guide.rows.length}人から、ロフトごとに1人を表示</p>
                      <ul className="my-2 divide-y divide-emerald-900/10">
                        {examples.map(row=><li key={row.slug} className="flex flex-wrap justify-between gap-1 py-2">
                          <span>{row.name}</span><strong>{loftLabel(row)}</strong>
                        </li>)}
                      </ul>
                      <a href={guide.path} className="inline-flex min-h-11 items-center font-bold underline underline-offset-4"
                        onClick={()=>trackEvent('pro_driver_compare',{profile_slug:setting.slug,model_name:guide.model,source_page:'club_specs'})}>
                        {guide.rows.length}人のロフトとシャフトを比較 →
                      </a>
                    </div>
                  )}
                </>;
                const searchChoice = search.spec ? (
                  <div className="mt-2 text-xs leading-5 text-slate-600">
                    {!compact && <div className="font-bold text-golf-700">検索語　{shopBrand} {term}</div>}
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

                    <div>
                      <button
                        type="button"
                        onClick={event => {
                          const row = event.currentTarget;
                          toggleClubDetails(clubKey);
                          if (!isExpanded && compact && window.matchMedia('(max-width:767px)').matches) {
                            // Keep the selected row below the header and the shop choices above the bottom nav.
                            requestAnimationFrame(() => {
                              if (row.getAttribute('aria-expanded') !== 'true') return;
                              const shops = row.nextElementSibling?.querySelector('[data-club-shops]');
                              if (!shops) return;
                              const overflow = shops.getBoundingClientRect().bottom + 88 - window.innerHeight;
                              const shift = Math.min(overflow, row.getBoundingClientRect().top - 80);
                              if (shift > 0) window.scrollBy({top:shift,behavior:'instant'});
                            });
                          }
                          if (!isExpanded) trackEvent('open_club_details', {
                            shop_layout: layout,
                            ...search.params,
                            source_page: window.matchMedia('(min-width:768px)').matches ? 'pro_setting_detail_club_table' : 'pro_setting_detail_club_card',
                            profile_slug: setting.slug,
                            model_name: club.model,
                            club_category: club.category,
                          });
                        }}
                        id={club===matched?'matched-club':undefined}
                        aria-expanded={isExpanded}

                        className="grid w-full [&:is(#matched-club)]:bg-emerald-50 grid-cols-[3.3rem_minmax(0,1fr)_4.5rem_1rem] items-center gap-2 px-3 py-3 text-left hover:bg-emerald-50 aria-expanded:bg-emerald-50 md:grid-cols-[5rem_2fr_1.7fr_5rem_6rem_1rem] md:px-5 max-[360px]:grid-cols-[2.5rem_minmax(0,1fr)_3.6rem_1rem] max-[360px]:gap-1.5"
                      >
                        <span className="text-sm font-black text-emerald-800">{formatClubLabel(club.category,club.specLabel)}</span>
                        <span className="min-w-0 text-sm font-bold leading-5 md:text-base">
                          {label.brand && <span className="block text-xs font-medium text-slate-600">{label.brand}</span>}
                          {club.specLabel==='6UT（レディス）' && !label.model.includes('レディス') ? 'レディス '+label.model : label.model}
                          {label.loft &&
                            <span className="inline-block whitespace-nowrap text-xs font-medium text-slate-600 md:hidden">　{label.loft}</span>}
                          {showShafts && <span className="mt-1 block [overflow-wrap:anywhere] text-xs font-medium leading-5 text-slate-700 md:hidden">
                            {shaft.text}
                          </span>}
                        </span>
                        <span className="hidden text-sm text-slate-700 md:block">{shaft.text || EMPTY_LABEL}</span>
                        <span className="hidden text-sm md:block">{label.loft || EMPTY_LABEL}</span>
                        <span className="text-right text-sm font-bold tabular-nums text-emerald-800">{hasDistance ?
(useEstimates ? (club.sourceNote?.match(/^本人の飛距離目安 ([0-9〜]+yd)/)?.[1] || EMPTY_LABEL) : formatDistanceForMode(mode, club.category, club.carryDistance, club.totalDistance))
                          : isExpanded ? '閉じる' : numberSearch ? <span className="text-xs">仕様と<br/>購入先</span> : '開く'}</span>
                        <ChevronDown
                          size={16}
                          className={`justify-self-end text-slate-600 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                        />
                      </button>

                      {isExpanded ? (
                        <div className="border-t border-slate-100 px-3 pb-3 pt-3">
                          {club.shaftBrand && !shaft.model?.toLowerCase().includes(club.shaftBrand.toLowerCase()) &&
                            <p className="text-xs text-slate-600">シャフトメーカー　{club.shaftBrand}</p>}
                          {!showShafts && shaft.text && <p className="text-sm md:hidden">シャフト　{shaft.text}</p>}
                          {(label.variant || label.detail) && <p className="mt-2 text-sm">資料の表記　{label.model}{label.variant && ' '+label.variant}{label.detail && '（'+label.detail+'）'}</p>}
                          {/^26VENTUS TR BLUE(?: [567])?$/.test(shaft.model) && (
                            <p className="mt-3 text-xs leading-5 text-slate-600">
                              <a className="underline" href="https://www.fujikurashaft.jp/material/ventus/26ventus_trbl/" target="_blank" rel="noopener noreferrer">26VENTUS TR BLUE のメーカー公称重量</a>
                              （製品長46インチ）<br />5 は61.0g、6 は69.5g、7 は79.5g。装着後の実測値ではありません。
                            </p>
                          )}
                          {club.sourceNote ? (
                            <div className={compact ? "mt-1 text-xs leading-5 text-slate-600" : "mt-2 rounded-md bg-slate-50 px-3 py-2 text-xs font-bold leading-5 text-slate-500"}>
                              {setting.slug === 'kohei-okada' && club.specLabel === '4I' ? '過去の資料に基づく4番の参考値です。2026年4月9日の公式一覧に4番はありません。' : club.sourceNote.replace(/\d+(?:\.\d+)?g(?:台| class)\s*/gi,'')}
                            </div>
                          ) : null}


                          {!compact && comparisons}
                          {notice ? <p className="mt-3 text-sm leading-6 text-slate-700">{notice}</p> : club.category === 'Wedge' && !extra ? (
                            <EquipmentShops slug={setting.slug} name={setting.name} club={club}/>
                          ) : <>
                          <p className="mt-3 text-sm font-bold text-slate-800">{listing ? '市販モデルの価格を見る' : compact ? '市販モデルの価格・在庫を探す' : '販売店で検索'}<ShopDisclosure/></p>
                          {listing ? <p className="mt-1 text-xs leading-5 text-slate-600">
                            市販例は{listing.spec}。選手と同じ仕様とは限りません。{listing.note}{!extra && ' 左右・ロフト・硬さをご確認ください。'}
                          </p> : <>
                          {numberSearch && !search.spec && <p className="mt-1 text-xs text-slate-600">モデル名で検索します。販売店で番手やロフトを選んでください。</p>}
                          {(compact || variant) && !search.spec && <p className="mt-1 text-sm">{shopBrand} {term}</p>}
                          <p className="mt-1 text-xs leading-5 text-slate-600">同じ仕様の在庫は未確認です。番手・左右・ロフト・シャフトと硬さ、ヘッド単体かをご確認ください。</p>
                          </>}
                          {!compact && !listing && products}
                          {!listing && useReviewedTerm && club.category==='Iron' && !search.spec &&
                            <p className="mt-2 text-sm leading-6">アイアンセットの検索です。{club.specLabel}が含まれるか、単品かセットかを確認してください。</p>}
                          {setting.slug==='max-homa' && club.brand==='Cobra' && search.spec && useReviewedTerm &&
                            <p className="mt-2 text-sm leading-6">ヘッド表記は{search.spec}、選手の調整後は{club.loft}。販売店ではヘッド表記で探します。</p>}
                          {!listing && numberSearch && search.spec && (
                            <div role="group" aria-label="販売店の検索条件" className="mt-2 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
                              {[false,true].map(all=><button key={String(all)} type="button" aria-pressed={all===broad}
                                className="min-h-11 rounded-lg px-1 text-sm font-bold text-slate-700 aria-pressed:bg-emerald-800 aria-pressed:text-white"
                                onClick={()=>{
                                  if(all===broad)return;
                                  setBroadSearch(prev=>({...prev,[clubKey]:all}));
                                  trackEvent('change_club_search',{...search.params,profile_slug:setting.slug,model_name:club.model,
                                    shop_layout:layout,next_search_mode:all?'model':'spec'});
                                }}>{all?'モデル全体':search.spec+'で探す'}</button>)}
                            </div>
                          )}
                          {!listing && compact && search.spec && <p aria-live="polite" className="mt-1 text-xs font-bold leading-5 text-golf-700">検索語　{shopBrand} {term}</p>}
                          {!compact && !listing && searchChoice}
                          <ClubShopLinks key={layout} listing={listing} compact={compact} brand={shopBrand} term={shopTerm}
                            fields={{...search.params, ...(extra ? {club_spec:club.specLabel||extra.spec,product_type:club.specLabel==='PW'?'iron':club.category.toLowerCase()} : {}), shop_layout:layout, profile_slug:setting.slug,
                              profile_name:setting.name, brand:club.brand || '', model_name:club.model,
                              club_category:club.category}}/>
                          {listing && <details className="mt-2 text-sm">
                            <summary className="cursor-pointer py-3 font-bold text-emerald-900">ほかの仕様や販売店を検索</summary>
                            {extra && club.category==='Wedge' && club.specLabel!=='PW' ?
                              <EquipmentShops slug={setting.slug} name={setting.name} club={club}/> : <>
                            {!extra && searchChoice}
                            <ClubShopLinks compact brand={shopBrand} term={shopTerm}
                              fields={{...search.params,shop_layout:'retail_fallback',profile_slug:setting.slug,
                                profile_name:setting.name,brand:club.brand||'',model_name:club.model,club_category:club.category}}/>
                            </>}
                          </details>}
                          {compact && !listing && !numberSearch && searchChoice}
                          {(compact || listing) && products}
                            {isDriver && club === driverClub && driverDetail ? (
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
                          </>}
                          {compact && comparisons}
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

      {setting.slug==='scottie-scheffler' && setting.summary.startsWith('2026年12月のヒーロー') &&
        <Link to="/articles/scottie-scheffler-2026-setting-update" className="mt-3 flex min-h-12 items-center justify-between gap-2 rounded-lg bg-white px-4 py-2 text-sm font-bold text-emerald-900 hover:underline"
          onClick={()=>trackEvent('article_journey_click',{profile_slug:setting.slug,article_slug:'scottie-scheffler-2026-setting-update',source_page:'pro_setting_detail'})}>
          1月の優勝時と比較する　Qi10の1WとQi4Dの7W <ArrowRight className="shrink-0" size={16}/>
        </Link>}
      {setting.clubs.length>0 && <PeerLinks key={setting.slug} setting={setting}/>}
      {setting.sources.length > 0 && (
        <section id="sources" className="mt-4 scroll-mt-24 md:mt-6">
          <div className="rounded-lg bg-white p-4 shadow-sm ring-1 ring-slate-200/80 md:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-black tracking-[0.14em] text-slate-400">SOURCE NOTES</div>
                <h2 className="mt-1.5 text-xl font-black text-trust-navy">出典・確認時期</h2>
              </div>
              <p className="text-xs leading-5 text-slate-500">
                {dataFreshnessItems[1].label}　{dataFreshnessItems[1].value}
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
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0 flex-1 basis-48">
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


      <nav className="mt-4 grid gap-2 md:grid-cols-2">
        <a className="rounded-xl border bg-white p-4 font-bold text-emerald-900" href="/clubs/drivers">ほかの選手のドライバーを探す →</a>
      {tournament.rows.some(r=>r.slug===setting.slug) && <a href={tournament.path} className="block rounded-2xl bg-slate-900 p-4 font-bold text-white underline">
        同じ大会の女子プロ14人とシャフトを比較する（2026年ダイキン） →
      </a>}
      {shaftGuide && <a href={shaftGuide.path} className="block rounded-2xl bg-emerald-50 p-4 font-bold text-golf-700 underline">
        {shaftGuide.label}を使う{shaftGuide.rows.length}人のモデルとフレックスを比較する →
      </a>}
      {comparison && <a href={comparison.path} className="block rounded-2xl bg-emerald-50 p-4 font-bold text-golf-700 underline">
        {comparison.model==='Qi4D'?'Qi4D Core':comparison.model}の使用プロ{comparison.rows.length}人を比較する（2026年） →
      </a>}
      </nav>
      {(primaryYoutubeEmbed || channelLinks.length>0) && <>
      <section className="mt-4 md:mt-6">
        <div className="overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-slate-200/80">
          <button
            type="button"
            onClick={() => setIsMediaSectionOpen((open) => !open)}
            className="flex w-full items-center justify-between gap-4 border-b border-slate-200/80 px-4 py-3.5 text-left md:px-7 md:py-4"
          >
            <h2 className="text-xl font-black text-trust-navy md:text-2xl">{primaryYoutubeEmbed?'動画と公式リンク':'公式リンク'}</h2>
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
              ) : null}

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
      </>}
      <section className="mt-4 rounded-lg bg-emerald-950 px-4 py-5 text-white shadow-sm ring-1 ring-emerald-900/40 md:mt-6 md:px-6">
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <div className="text-[11px] font-black uppercase tracking-[0.16em] text-emerald-200">Golf ID</div>
            <h2 className="mt-2 text-xl font-black md:text-2xl">自分のクラブ構成を共有する</h2>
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
