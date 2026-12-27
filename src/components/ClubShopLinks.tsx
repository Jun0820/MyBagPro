import { useEffect, useRef, useState } from 'react';
import { trackEvent, trackShopLink } from '../lib/analytics';
import { getAffiliateUrl, type driverListing } from '../utils/affiliate';

const shops = [
  ['RAKUTEN', '楽天市場', 'bg-[#bf0000]'],
  ['AMAZON', 'Amazon', 'bg-slate-800'],
  ['YAHOO', 'Yahoo!ショッピング', 'bg-orange-700'],
] as const;

type Props = {
  brand: string;
  term: string;
  compact: boolean;
  listing?: ReturnType<typeof driverListing>;
  fields: Record<string, string>;
};

function placement() {
  return window.matchMedia('(min-width:768px)').matches
    ? 'pro_setting_detail_club_table' : 'pro_setting_detail_club_card';
}

// Keep wording stable across eligible player pages in this tab.
let fallbackCopy: 'price' | 'search' | undefined;
function driverCopy() {
  const key = 'mbp_driver_copy_20261223';
  fallbackCopy ??= Math.random() < 0.5 ? 'price' : 'search';
  try {
    const saved = sessionStorage.getItem(key);
    if (saved === 'price' || saved === 'search') return saved;
    sessionStorage.setItem(key, fallbackCopy);
  } catch { /* Storage may be disabled. Keep the same copy for this page. */ }
  return fallbackCopy;
}

export function ClubShopLinks({ brand, term, compact, fields, listing }: Props) {
  const [copy] = useState(() => !listing && !compact && fields.club_category === 'Driver' &&
    /^(www\.)?mybagpro\.jp$/.test(window.location.hostname) ? driverCopy() : null);
  const action = copy === 'price' ? 'で価格を調べる' : 'で検索';
  const group = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  useEffect(() => {
    if (!group.current || seen.current || !('IntersectionObserver' in window)) return;
    // Once per expansion, even if the reader changes the search filters.
    const observer = new IntersectionObserver(entries => {
      if (seen.current || document.hidden || !entries.some(e => e.isIntersecting && e.intersectionRatio >= 0.5)) return;
      seen.current = true;
      observer.disconnect();
      const params = { ...fields, source_page: fields.source_page || placement() };
      trackEvent('view_club_shop_links', params);
      if (copy) trackEvent('driver_' + copy + '_view', params);
    }, { threshold: 0.5 });
    observer.observe(group.current);
    return () => observer.disconnect();
  }, [fields, copy]);

  return <div ref={group} data-club-shops="" role="group" aria-label={listing?'市販モデルの購入先':'販売店で検索'}
    className={listing ? 'mt-2 grid gap-2 sm:grid-cols-3' : compact ? 'mt-2 grid grid-cols-3 gap-1.5' : 'mt-3 grid gap-2 sm:grid-cols-3'}>
    {shops.map(([id, name, color]) => {
      const direct = listing?.[id];
      const label = direct && id==='AMAZON' && listing.amazonUsed ? 'Amazon（中古）' : name;
      return (
      <a key={id} href={direct || getAffiliateUrl(brand, term, id)}
        target="_blank" rel="sponsored noopener noreferrer"
        aria-label={direct ? label+'で'+fields.model_name+' '+listing.spec+'の現在の価格を見る' : name+action+'（'+brand+' '+term+'の検索結果）'}
        onClick={e=>{
          const params = { ...fields, source_page: fields.source_page || placement(), shop_id: id, shop_name: name,
            ...(direct ? { destination_type:'product', ...(listing.loft ? {club_loft:listing.loft} : {}), search_mode:'retail_example' } : {}) };
          trackShopLink(e.currentTarget, params);
          if (listing) trackEvent('retail_' + listing.key + (direct ? '_product' : '_search'), params);
          if (copy) trackEvent('driver_' + copy + '_click', params);
        }}
        className={'inline-flex min-h-12 items-center justify-center rounded-lg text-xs font-bold ' +
          (!listing && compact ? 'border border-emerald-800/30 bg-white px-1 text-emerald-900 hover:bg-emerald-50' : color+' px-2 py-2.5 text-white')}>
        {direct ? <span className="text-center">{label}<span className="block">現在の価格を見る ↗</span></span> : listing ? name+'で検索 ↗' : compact ? (id==='YAHOO' ? 'Yahoo!' : name) : name+action}
      </a>
    );})}
  </div>;
}
