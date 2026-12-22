import { useEffect, useRef } from 'react';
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

export function ClubShopLinks({ brand, term, compact, fields }: Props) {
  const group = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  useEffect(() => {
    if (!group.current || seen.current || !('IntersectionObserver' in window)) return;
    // Once per expansion, even if the reader changes the search filters.
    const observer = new IntersectionObserver(entries => {
      if (seen.current || document.hidden || !entries.some(e => e.isIntersecting && e.intersectionRatio >= 0.5)) return;
      seen.current = true;
      observer.disconnect();
      trackEvent('view_club_shop_links', { ...fields, source_page: placement() });
    }, { threshold: 0.5 });
    observer.observe(group.current);
    return () => observer.disconnect();
  }, [fields]);

  return <div ref={group} data-club-shops="" role="group" aria-label="販売店で検索"
    className={compact ? 'mt-2 grid grid-cols-3 gap-1.5' : 'mt-3 grid gap-2 sm:grid-cols-3'}>
    {shops.map(([id, name, color]) => (
      <a key={id} href={getAffiliateUrl(brand, term, id)}
        target="_blank" rel="sponsored noopener noreferrer"
        aria-label={name+'で検索（'+brand+' '+term+'）'}
        onClick={e=>trackShopLink(e.currentTarget, {
          ...fields, source_page: placement(), shop_id: id, shop_name: name,
        })}
        className={'inline-flex min-h-12 items-center justify-center rounded-lg text-xs font-bold ' +
          (compact ? 'border border-emerald-800/30 bg-white px-1 text-emerald-900 hover:bg-emerald-50' : color+' px-2 py-2.5 text-white')}>
        {compact ? (id==='YAHOO' ? 'Yahoo!' : name) : name+'で検索'}
      </a>
    ))}
  </div>;
}
