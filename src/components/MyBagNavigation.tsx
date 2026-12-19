import { trackEvent } from '../lib/analytics';
import { SiteSearch } from './SiteSearch';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { BookOpen, ChartNoAxesColumn, Home, Trophy, Search, Stethoscope, UserRound, UsersRound } from 'lucide-react';

const pages = [
  {path:'/', label:'ホーム', icon:Home},
  {path:'/pros', label:'選手', full:'選手一覧', icon:UsersRound},
  {path:'/clubs/drivers', label:'比較', full:'ドライバー比較', icon:ChartNoAxesColumn},
  {path:'/rankings', label:'ランキング', full:'使用ランキング', icon:Trophy},
  {path:'/articles', label:'記事', full:'記事・コラム', icon:BookOpen},
  {path:'/diagnosis', label:'診断', full:'クラブ診断', icon:Stethoscope},
];

type Props = {signedIn:boolean; account:()=>void};

export function MyBagNavigation({signedIn,account}: Props) {
  const {pathname} = useLocation();
  const [search,setSearch] = useState(false);
  const [showSearch,setShowSearch]=useState(false);
  useEffect(()=>{
    if(pathname!=='/' || !window.IntersectionObserver)return;
    const hero=document.getElementById('home-search');
    if(!hero)return;
    const observer=new IntersectionObserver(([e])=>setShowSearch(!e.isIntersecting),{rootMargin:'-70px 0px 0px'});
    observer.observe(hero);
    return ()=>observer.disconnect();
  },[pathname]);
  const ownTabs = ['/mypage','/mypage/view','/mypage/clubs','/mybag/create'].includes(pathname.replace(/\/$/,''));
  return <>
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-[67px] max-w-6xl items-center justify-between gap-2 px-4 max-[361px]:gap-0 max-[361px]:px-2 md:h-[79px] md:px-6 xl:px-0">
        <Link to="/" className="flex h-12 min-w-0 items-center overflow-hidden" aria-label="MyBagPro ホーム">
          <img src="/branding/logo-wordmark-light.svg" alt="MyBagPro" className="w-36 max-w-full max-[390px]:w-28 origin-left scale-150 lg:w-40"/>
        </Link>
        <nav aria-label="メイン" className="hidden h-full items-stretch gap-2 md:flex lg:gap-6">
          {pages.slice(1,-1).map(({path,full})=>
            <NavLink key={path} to={path} onClick={()=>{if(path==='/rankings' && pathname!==path)trackEvent('ranking_nav_click',{placement:'header'})}} className="flex items-center whitespace-nowrap border-b-[3px] border-transparent pt-[3px] text-[13px] lg:text-sm font-bold text-slate-700 hover:text-emerald-800 aria-[current=page]:border-emerald-700 aria-[current=page]:text-emerald-800">
              {full}
            </NavLink>)}
        </nav>
        <div className="flex shrink-0 items-center gap-1 max-[361px]:gap-0 lg:gap-3">
          {(pathname!=='/'||showSearch)&&<button aria-label="サイト内検索" aria-haspopup="dialog" onClick={()=>setSearch(true)}
            className="flex h-11 w-11 items-center justify-center rounded-full text-emerald-950 hover:bg-emerald-50">
            <Search size={21}/>
          </button>}
          <Link to="/articles" aria-label="記事・コラム" className="flex h-11 w-10 items-center justify-center md:hidden"><BookOpen size={19}/></Link>
          <button onClick={account} aria-label={signedIn?'マイページ':'ログイン'} className="flex h-11 w-10 items-center justify-center text-emerald-950"><UserRound size={21}/></button>
          <Link to="/diagnosis" className="inline-flex min-h-11 items-center gap-1 whitespace-nowrap rounded-lg bg-[#086245] px-3 text-sm font-bold text-white max-[375px]:px-2 max-[361px]:text-xs"><Stethoscope className="hidden lg:block" size={18}/>クラブ診断</Link>
        </div>
      </div>
    </header>
    {!ownTabs && <nav aria-label="メイン" className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(15,35,25,0.05)] md:hidden">
      {pages.filter(p=>p.path!=='/articles').map(({path,label,icon:Icon})=>
        <NavLink key={path} to={path} onClick={e=>{
          if(path==='/rankings' && pathname!==path)trackEvent('ranking_nav_click',{placement:'bottom'});
          if (pathname===path && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
            e.preventDefault();
            window.scrollTo(0,0);
          }
        }} className="flex min-h-[60px] flex-col items-center justify-center gap-1 border-t-[3px] border-transparent pb-[3px] whitespace-nowrap text-[10px] min-[350px]:text-[11px] min-[390px]:text-xs font-bold text-slate-600 aria-[current=page]:border-emerald-700 aria-[current=page]:bg-emerald-50 aria-[current=page]:text-emerald-900">
          <Icon size={20} aria-hidden/>{label}
        </NavLink>)}
    </nav>}
    {search && <SiteSearch onClose={()=>setSearch(false)}/>}
  </>;
}
