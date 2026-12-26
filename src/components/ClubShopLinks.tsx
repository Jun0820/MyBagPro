import { useEffect, useRef, useState } from 'react';
import { trackEvent, trackShopLink } from '../lib/analytics';
import { getAffiliateUrl } from '../utils/affiliate';

const shops = [
  ['RAKUTEN', '楽天市場', 'bg-[#bf0000]'],
  ['AMAZON', 'Amazon', 'bg-slate-800'],
  ['YAHOO', 'Yahoo!ショッピング', 'bg-orange-700'],
] as const;

type Props = {
  brand: string;
  term: string;
  compact: boolean;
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

export function ClubShopLinks({ brand, term, compact, fields }: Props) {
  const [copy] = useState(() => !compact && fields.club_category === 'Driver' &&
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
      const params = { ...fields, source_page: placement() };
      trackEvent('view_club_shop_links', params);
      if (copy) trackEvent('driver_' + copy + '_view', params);
    }, { threshold: 0.5 });
    observer.observe(group.current);
    return () => observer.disconnect();
  }, [fields, copy]);

  return <div ref={group} data-club-shops="" role="group" aria-label="販売店で検索"
    className={compact ? 'mt-2 grid grid-cols-3 gap-1.5' : 'mt-3 grid gap-2 sm:grid-cols-3'}>
    {shops.map(([id, name, color]) => (
      <a key={id} href={getAffiliateUrl(brand, term, id)}
        target="_blank" rel="sponsored noopener noreferrer"
        aria-label={name+action+'（'+brand+' '+term+'の検索結果）'}
        onClick={e=>{
          const params = { ...fields, source_page: placement(), shop_id: id, shop_name: name };
          trackShopLink(e.currentTarget, params);
          if (copy) trackEvent('driver_' + copy + '_click', params);
        }}
        className={'inline-flex min-h-12 items-center justify-center rounded-lg text-xs font-bold ' +
          (compact ? 'border border-emerald-800/30 bg-white px-1 text-emerald-900 hover:bg-emerald-50' : color+' px-2 py-2.5 text-white')}>
        {compact ? (id==='YAHOO' ? 'Yahoo!' : name) : name+action}
      </a>
    ))}
  </div>;
}
