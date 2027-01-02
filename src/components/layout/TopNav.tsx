import React from 'react';
import { Home, Building2, MapPin, ShoppingBag, User, Sun, Moon } from 'lucide-react';
import { useDenhub } from '../../services/store';
import { useTheme } from '../../hooks/useTheme';

export const TopNav: React.FC = () => {
  const { route, navigate, tr, locale } = useDenhub();
  const { theme, toggleTheme } = useTheme();

  const navItems = [
    { path: '/clinics', label: tr('navClinics'), icon: Building2 },
    { path: '/map', label: tr('navMap'), icon: MapPin },
    { path: '/marketplace', label: tr('navMarketplace'), icon: ShoppingBag },
    { path: '/academy', label: tr('navAcademy'), icon: Home },
    { path: '/account', label: tr('navAccount'), icon: User },
  ];

  const homeLabel = locale === 'vi' ? 'Trang chủ' : locale === 'zh-CN' ? '首页' : locale === 'ja' ? 'ホーム' : locale === 'ko' ? '홈' : locale === 'es' ? 'Inicio' : 'Home';
  const mobileItems = [
    { path: '/', label: homeLabel, icon: Home },
    { path: '/clinics', label: tr('navClinics'), icon: Building2 },
    { path: '/map', label: tr('navMap'), icon: MapPin },
    { path: '/marketplace', label: tr('navMarketplace'), icon: ShoppingBag },
    { path: '/account', label: tr('navAccount'), icon: User },
  ];

  return (
    <>
      {/* Strict 3-zone top bar contract */}
      <header className="sticky top-0 z-40 h-14 bg-white border-b border-[#D6E2E4]">
        <div className="max-w-[1360px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-[#0B4F54] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img
              src="/favicon.svg"
              alt="DENHUB logo"
              className="w-7 h-7 rounded-md shrink-0"
              referrerPolicy="no-referrer"
            />
            <span>DENHUB</span>
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3E5163]" aria-label="Primary">
            {navItems.map((item) => {
              const active = route === item.path || (item.path !== '/' && route.startsWith(item.path + '/'));
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`py-1 whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active ? 'text-[#0B4F54] border-[#0B4F54]' : 'border-transparent hover:text-[#0F2233] hover:border-[#D6E2E4]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? (locale === 'vi' ? 'Chuyển sang sáng' : 'Switch to light mode') : (locale === 'vi' ? 'Chuyển sang tối' : 'Switch to dark mode')}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="p-2 rounded-md border border-[#D6E2E4] text-[#3E5163] hover:border-[#0B4F54] cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => navigate('/booking')}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#0B4F54] rounded-md hover:bg-[#083B3F] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {tr('bookNow')}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom navigation bar (compact height <= 56px to respect 15% sticky cap) */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-white border-t border-[#D6E2E4] grid grid-cols-5"
        aria-label="Mobile Navigation"
      >
        {mobileItems.map((item) => {
          const Icon = item.icon;
          const active = item.path === '/' ? route === '/' : route.startsWith(item.path);
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
                active ? 'text-[#0B4F54]' : 'text-[#5D6F80]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-[68px]">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
