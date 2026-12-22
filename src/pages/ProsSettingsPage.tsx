import { clubLabel, shaftLabel, ballLabel } from '../lib/equipmentDisplay.mjs';
import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { trackEvent } from '../lib/analytics';
import { fetchPublishedSettingProfiles, type PublicSettingProfile } from '../lib/contentProfiles';
import { profileCategories, type ProfileCategory } from '../lib/profileMetadata';
import { getProfileVisuals } from '../lib/profileVisuals';
import { normalizeSearchText } from '../lib/searchNormalizer';
import { findPlayer, indexPlayer } from '../lib/playerSearch';

const kanaGroups = [
  { id: 'all', label: 'すべて' },
  { id: 'a', label: 'あ' },
  { id: 'ka', label: 'か' },
  { id: 'sa', label: 'さ' },
  { id: 'ta', label: 'た' },
  { id: 'na', label: 'な' },
  { id: 'ha', label: 'は' },
  { id: 'ma', label: 'ま' },
  { id: 'ya', label: 'や' },
  { id: 'ra', label: 'ら' },
  { id: 'wa', label: 'わ' },
] as const;

const headSpeedGroups = [
  { id: 'all', label: 'すべて' },
  { id: 'lt37', label: '37m/s未満', max: 37 },
  { id: '37to39', label: '37-39.9m/s', min: 37, max: 40 },
  { id: '40to42', label: '40-42.9m/s', min: 40, max: 43 },
  { id: '43to45', label: '43-45.9m/s', min: 43, max: 46 },
  { id: '46to48', label: '46-48.9m/s', min: 46, max: 49 },
  { id: '49to51', label: '49-51.9m/s', min: 49, max: 52 },
  { id: '52to54', label: '52-54.9m/s', min: 52, max: 55 },
  { id: 'gte55', label: '55m/s以上', min: 55 },
] as const;

const toHiragana = (value: string) =>
  value.replace(/[\u30a1-\u30f6]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60));

const getKanaGroup = (name: string) => {
  const normalized = toHiragana(name.trim());
  const first = normalized.charAt(0);
  if (!first) return 'all';
  if (/[A-Za-z]/.test(first)) return 'a';
  if ('あいうえおぁぃぅぇぉ'.includes(first)) return 'a';
  if ('かがきぎくぐけげこご'.includes(first)) return 'ka';
  if ('さざしじすずせぜそぞ'.includes(first)) return 'sa';
  if ('ただちぢっつづてでとど'.includes(first)) return 'ta';
  if ('なにぬねの'.includes(first)) return 'na';
  if ('はばぱひびぴふぶぷへべぺほぼぽ'.includes(first)) return 'ha';
  if ('まみむめも'.includes(first)) return 'ma';
  if ('やゃゆゅよょ'.includes(first)) return 'ya';
  if ('らりるれろ'.includes(first)) return 'ra';
  if ('わをん'.includes(first)) return 'wa';
  return 'ka';
};

export const ProsSettingsPage = () => {

  const [searchParams, setSearchParams] = useSearchParams();
  const [profiles, setProfiles] = useState<PublicSettingProfile[]>([]);
  const [retry,setRetry]=useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [searchText, setSearchText] = useState(searchParams.get('search') || '');
  const [expanded,setExpanded]=useState(false);
  const activeCategory = (searchParams.get('category') as 'all' | ProfileCategory | null) || 'all';
  const activeKana = searchParams.get('kana') || 'all';
  const activeHeadSpeed = searchParams.get('headSpeed') || 'all';

  useEffect(() => {
    let isMounted = true;

    const loadProfiles = async () => {
      setIsLoading(true);
      const data = await fetchPublishedSettingProfiles().catch(()=>[]);
      if (isMounted) {
        setProfiles(data);
        setIsLoading(false);
      }
    };

    loadProfiles();

    return () => {
      isMounted = false;
    };
  }, [retry]);

  useEffect(() => {
    setSearchText(searchParams.get('search') || '');
  }, [searchParams]);

  const indexed = useMemo(() => profiles.map(indexPlayer), [profiles]);
  const {filteredProfiles,mentions} = useMemo(() => {
    const mentions: PublicSettingProfile[] = [];
    const query = searchText.trim();
    const phrase = normalizeSearchText(query);
    const filteredProfiles = indexed
      .filter(({setting: profile}) => {
        if (activeCategory !== 'all' && profile.category !== activeCategory) {
          return false;
        }
        if (activeKana !== 'all' && getKanaGroup(profile.kanaName || profile.name) !== activeKana) {
          return false;
        }
        if (activeHeadSpeed !== 'all') {
          const speed = profile.headSpeedMps;
          if (speed === null || speed === undefined) return false;
          const group = headSpeedGroups.find((item) => item.id === activeHeadSpeed);
          if (!group) return false;
          if ('min' in group && group.min !== undefined && speed < group.min) return false;
          if ('max' in group && group.max !== undefined && speed >= group.max) return false;
        }
        return true;
      })
      .flatMap(entry => {
        const result = findPlayer(entry,query);
        if (!result && phrase.length >= 2) {
          const p = entry.setting;
          const notes = [p.tagline,p.summary,p.contractMaker,...p.strengths,
            ...p.sources.flatMap(source=>[source.title,source.notes]),...p.clubs.map(c=>c.sourceNote)];
          if (notes.some(note=>normalizeSearchText(note).includes(phrase))) mentions.push(p);
        }
        return result ? [{setting:entry.setting,...result}] : [];
      })
      .sort((a,b) => a.rank - b.rank ||
        (a.setting.kanaName || a.setting.name).localeCompare(b.setting.kanaName || b.setting.name,'ja'));
    return {filteredProfiles,mentions};
  }, [activeCategory, activeHeadSpeed, activeKana, indexed, searchText]);

  const makeParams = (next: { search?: string; category?: string; kana?: string; headSpeed?: string }) => {
    const params = new URLSearchParams(
      {
        ...(next.search ? { search: next.search } : {}),
        ...(next.category && next.category !== 'all' ? { category: next.category } : {}),
        ...(next.kana && next.kana !== 'all' ? { kana: next.kana } : {}),
        ...(next.headSpeed && next.headSpeed !== 'all' ? { headSpeed: next.headSpeed } : {}),
      }
    );
    return params;
  };


  const applyFilters = (next: Parameters<typeof makeParams>[0]) => setSearchParams(makeParams(next),{replace:true});
  const filters = {category:activeCategory,kana:activeKana,headSpeed:activeHeadSpeed,search:searchText.trim()};
  const listQuery = makeParams(filters).toString();
  const options = [
    {key:'category',label:'カテゴリ',items:profileCategories},
    {key:'kana',label:'フリガナ',items:kanaGroups},
    {key:'headSpeed',label:'ヘッドスピード（MAX）',items:headSpeedGroups.filter(group=>
      group.id==='all' || group.id===activeHeadSpeed || profiles.some(({headSpeedMps:v})=>v!=null &&
        (!('min' in group) || v>=group.min) && (!('max' in group) || v<group.max)))},
  ] as const;
  const hasFilters=[activeCategory,activeKana,activeHeadSpeed].some(v=>v!=='all');
  const reset=()=>{setSearchText('');applyFilters({});};
  return (
    <div className="mx-auto min-h-screen max-w-6xl space-y-4">
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-2">
          <h1 className="text-xl font-black md:text-3xl">選手のクラブセッティング</h1>
          <a className="inline-flex min-h-11 items-center text-sm font-bold text-emerald-800" href="/clubs/drivers">ドライバー比較 →</a>
        </div>
        <form className="flex gap-2" role="search" onSubmit={e=>{
          e.preventDefault();
          applyFilters({search:searchText.trim(),category:activeCategory,kana:activeKana,headSpeed:activeHeadSpeed});
        }}>
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border bg-white px-3 focus-within:ring-2 focus-within:ring-emerald-700">
            <Search size={18} className="shrink-0 text-slate-500"/>
            <input type="search" value={searchText} onChange={e=>setSearchText(e.target.value)}
              aria-label="選手名・メーカー・番手・クラブ名・ボールで検索" placeholder="選手名・型名・番手・ボール"
              className="h-12 min-w-0 flex-1 text-base outline-none placeholder:text-sm"/>
          </label>
          <button className="rounded-xl bg-emerald-800 px-4 font-bold text-white">検索</button>
        </form>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span role="status" className="font-bold">{isLoading?'読み込み中…':filteredProfiles.length+'件'}</span>
          <div className="flex gap-3">
            {(hasFilters || searchText) && <button onClick={reset} className="min-h-11 text-emerald-800 underline">条件をクリア</button>}
            <button className="min-h-11 font-bold" aria-expanded={expanded} aria-controls="player-filters" onClick={()=>setExpanded(!expanded)}>
              {expanded?'条件を閉じる':hasFilters?'絞り込み中 ▾':'絞り込み ▾'}
            </button>
          </div>
        </div>
        <div hidden={!expanded} id="player-filters" className="rounded-xl border bg-white p-4">
          <div className="grid gap-3 sm:grid-cols-3">
            {options.map(({key,label,items}) => (
              <label key={key} className="flex items-center justify-between gap-2 text-sm font-bold sm:block">
                {label}
                <select className="min-h-11 w-1/2 rounded-lg border bg-white px-2 text-base font-normal sm:mt-1 sm:w-full"
                  value={filters[key]} onChange={e=>applyFilters({...filters,[key]:e.target.value})}>
                  {items.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}
                </select>
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-600">MAXは練習を含む公開記録の最高値です。速度を指定すると記録を確認できた選手だけを表示します。</p>
          <button onClick={()=>setExpanded(false)} className="mt-3 min-h-11 w-full rounded-lg bg-emerald-800 font-bold text-white">{filteredProfiles.length}件の結果を見る</button>
        </div>
        {!expanded && hasFilters && <div className="flex flex-wrap gap-2">
          {options.map(({key,label,items}) => filters[key] !== 'all' &&
            <button key={key} className="min-h-11 rounded-lg bg-emerald-50 px-3 text-sm font-bold text-emerald-900"
              onClick={()=>applyFilters({...filters,[key]:'all'})}>
              {label}　{items.find(item=>item.id===filters[key])?.label} ×
            </button>)}
        </div>}
      </section>
      <Link to="/rankings" className="flex min-h-12 items-center justify-between border-y border-slate-200 bg-white px-3 text-sm font-bold text-emerald-900">プロの使用ギアランキング・全8部門 <ArrowRight size={16}/></Link>
      <section className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
        {isLoading && (
          <div className="rounded-lg bg-white p-6 text-sm font-bold text-slate-500 shadow-sm ring-1 ring-slate-200">
            掲載プロフィールを読み込んでいます...
          </div>
        )}

        {!isLoading && profiles.length === 0 && (
          <div className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <div className="text-[11px] font-black tracking-[0.15em] text-slate-400">読み込みエラー</div>
            <h2 className="mt-3 text-2xl font-black text-trust-navy">プロフィールを取得できませんでした。</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              検索条件を残したまま、もう一度読み込めます。<button className="block min-h-11 font-bold text-emerald-800 underline" onClick={()=>setRetry(v=>v+1)}>再試行</button>
            </p>
          </div>
        )}

        {filteredProfiles.map(({setting,match,ballMatch}) => {
          const visuals = getProfileVisuals(setting.slug, setting.instagramHandle, { preferInstagramPortrait: true });

          const club = match || setting.clubs.find(c=>c.category==='Driver') || setting.clubs[0];
          const label=club && clubLabel(club);

          return (
            <Link to={'/pros/'+setting.slug} state={{listQuery}}
              key={setting.slug}
              onClick={() => {
                trackEvent('view_setting_detail', {
                  source_page: 'pros_library',
                  profile_slug: setting.slug,
                  profile_name: setting.name,
                });

                if (searchText.trim()!==(searchParams.get('search') || '')) {
                  applyFilters({search:searchText.trim(),category:activeCategory,kana:activeKana,headSpeed:activeHeadSpeed});
                }

              }}
              className="flex flex-col justify-center rounded-[1.125rem] bg-white p-2.5 text-left shadow-sm ring-1 ring-slate-200/80 transition-all hover:-translate-y-0.5 hover:ring-golf-300 hover:shadow-md md:rounded-[1.25rem] md:p-3"
            >
              <div className="flex items-center gap-2.5">

                {visuals.portraitMedia && <img src={visuals.portraitMedia.src} alt="" loading="lazy"
                  className="h-12 w-12 shrink-0 rounded-full object-cover" onError={e=>{e.currentTarget.hidden=true;}}/>}
                <div className="min-w-0 [overflow-wrap:anywhere]">
                  <span className="font-bold">{setting.name}</span>
                  <span className="ml-2 inline-block text-xs text-slate-600">{setting.seasonYear && setting.clubs.length ? setting.seasonYear+'年' : '番手表確認中'}</span>
                  {ballMatch ? <p className="mt-1 text-sm"><b className="mr-2 text-emerald-800">ボール</b>{ballLabel(setting.ball)}</p> : club && label && <p className="mt-1 text-sm text-slate-700"><b className="mr-2 text-emerald-800">{club.specLabel || (club.category==='Driver'?'1W':club.category==='Putter'?'PT':club.category)}</b>{label.brand && <span className="mr-1.5 inline-block text-xs font-medium text-slate-600">{label.brand}</span>}<strong className="text-slate-900">{label.model}</strong></p>}
                  {match && (match.shaftModel || match.loft) && <p className="mt-1 text-xs leading-5 text-slate-600">
                    {[label?.loft,shaftLabel(match).model,shaftLabel(match).flex].filter(Boolean).join(' ／ ')}
                  </p>}

                </div>
                <ArrowRight size={16} className="ml-auto shrink-0 text-slate-400" />
              </div>
            </Link>
          );
        })}

        {!isLoading && filteredProfiles.length === 0 && profiles.length > 0 && (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm font-bold text-slate-500">
            条件に合う選手が見つかりませんでした。
            <p className="mt-2 font-normal">型名と番手は同じクラブの記録から探します。型名だけでもお試しください。</p>
            <button onClick={reset} className="mt-2 min-h-11 text-emerald-800 underline">全選手を表示</button>
          </div>
        )}
      </section>
      {mentions.length > 0 && <details key={listQuery} className="rounded-xl border bg-white px-4">
        <summary className="cursor-pointer py-3 text-sm font-bold text-emerald-900">
          紹介文・資料だけに一致した選手（{mentions.length}件）
        </summary>
        <p className="mb-2 text-sm text-slate-600">番手表での一致はありません。使用の有無や時期は出典をご確認ください。</p>
        {mentions.map(p=><Link key={p.slug} state={{listQuery}} to={'/pros/'+p.slug}
          onClick={()=>{
            applyFilters(filters);
            trackEvent('view_setting_detail',{source_page:'pros_library_notes',profile_slug:p.slug,profile_name:p.name});
          }}
          className="flex min-h-11 items-center justify-between border-t text-sm font-bold">
          {p.name}<ArrowRight size={16}/>
        </Link>)}
      </details>}
      <section className="rounded-lg bg-emerald-950 px-4 py-5 text-white shadow-sm ring-1 ring-emerald-900/40 md:px-6">
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <div className="text-[11px] font-black uppercase tracking-[0.16em] text-emerald-200">Golf ID</div>
            <h2 className="mt-2 text-xl font-black md:text-2xl">自分のクラブ構成を共有する</h2>
            <p className="mt-2 text-sm font-semibold leading-6 text-emerald-50">
              自分のスコア・My Bag・SNSリンクをGolf IDにまとめて共有できます。詳しいクラブ診断はMyBagProで確認できます。
            </p>
          </div>
          <a
            href="https://golfid.jp/create"
            onClick={() => trackEvent('mybagpro_to_golfid_click', { source_page: 'pros', destination: 'https://golfid.jp/create' })}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-black text-emerald-950 transition hover:bg-emerald-50"
          >
            無料でGolf IDを作る
            <ArrowRight size={16} />
          </a>
        </div>
      </section>
    </div>
  );
};
