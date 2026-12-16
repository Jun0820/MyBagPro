import { trackEvent } from '../lib/analytics';
import { SiteSearch } from './SiteSearch';
import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { BookOpen, ChartNoAxesColumn, Home, Trophy, Search, Stethoscope, UserRound, UsersRound } from 'lucide-react';

const pages = [
  {path:'/', label:'ホーム', icon:Home},
  {path:'/pros', label:'選手', full:'選手一覧', icon:UsersRound},
  {path:'/clubs/drivers', label:'比較', full:'ドライバー比較', icon:ChartNoAxesColumn},
  {path:'/rankings', label:'ランキング', full:'ランキング', icon:Trophy},
  {path:'/articles', label:'記事', full:'記事・コラム', icon:BookOpen},
  {path:'/diagnosis', label:'診断', full:'クラブ診断', icon:Stethoscope},
];

type Props = {signedIn:boolean; account:()=>void};

export function MyBagNavigation({signedIn,account}: Props) {
  const {pathname} = useLocation();
  const [search,setSearch] = useState(false);
  const ownTabs = ['/mypage','/mypage/view','/mypage/clubs','/mybag/create'].includes(pathname.replace(/\/$/,''));
  return <>
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-[67px] max-w-6xl items-center justify-between gap-2 px-4 md:h-[79px] md:px-6 xl:px-0">
        <Link to="/" className="flex h-12 min-w-0 items-center overflow-hidden" aria-label="MyBagPro ホーム">
          <img src="/branding/logo-wordmark-light.svg" alt="MyBagPro" className="w-36 max-w-full origin-left scale-150 lg:w-40"/>
        </Link>
        <nav aria-label="メイン" className="hidden h-full items-stretch gap-3 md:flex lg:gap-6">
          {pages.slice(1).map(({path,full})=>
            <NavLink key={path} to={path} onClick={()=>{if(path==='/rankings' && pathname!==path)trackEvent('ranking_nav_click',{placement:'header'})}} className="flex items-center whitespace-nowrap border-b-[3px] border-transparent pt-[3px] text-[13px] lg:text-sm font-bold text-slate-700 hover:text-emerald-800 aria-[current=page]:border-emerald-700 aria-[current=page]:text-emerald-800">
              {full}
            </NavLink>)}
        </nav>
        <div className="flex shrink-0 items-center gap-1 lg:gap-3">
          <button aria-label="サイト内検索" aria-haspopup="dialog" onClick={()=>setSearch(true)}
            className="flex h-11 w-11 items-center justify-center rounded-full text-emerald-950 hover:bg-emerald-50">
            <Search size={21}/>
          </button>
          <button onClick={account} className="flex min-h-11 items-center gap-1.5 rounded-xl bg-[#166342] px-3 text-sm font-bold text-white hover:bg-emerald-900 lg:px-4">
            <UserRound size={16} className="hidden lg:block"/>{signedIn?'マイページ':'ログイン'}
          </button>
        </div>
      </div>
    </header>
    {!ownTabs && <nav aria-label="メイン" className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-6 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(15,35,25,0.05)] md:hidden">
      {pages.map(({path,label,icon:Icon})=>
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
