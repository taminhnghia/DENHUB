import React from 'react';
import { LOCALES } from '../../i18n/translations';
import { useDenhub } from '../../services/store';
import { PWAInstallButton } from '../ui/PWAInstallButton';

export const Footer: React.FC = () => {
  const { navigate, locale, setLocale, tr } = useDenhub();

  return (
    <footer className="bg-white border-t border-[#D6E2E4] mt-16 pb-20 md:pb-8">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-[#D6E2E4]">
          <div>
            <div className="inline-flex items-center gap-2.5">
              <img
                src="/favicon.svg"
                alt="DENHUB logo"
                className="w-8 h-8 rounded-md shrink-0"
                referrerPolicy="no-referrer"
              />
              <p className="text-lg font-bold tracking-tight text-[#0B4F54]">DENHUB</p>
            </div>
            <p className="text-sm text-[#3E5163] mt-2">{tr('tagline')}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {LOCALES.map((l) => (
                <button
                  key={l.code}
                  onClick={() => setLocale(l.code)}
                  className={`px-2 py-1 text-xs rounded border cursor-pointer ${
                    locale === l.code
                      ? 'bg-[#0B4F54] text-white border-[#0B4F54]'
                      : 'bg-[#F7FAFA] text-[#3E5163] border-[#D6E2E4] hover:border-[#0B4F54]'
                  }`}
                >
                  {l.short}
                </button>
              ))}
            </div>
            <div className="mt-4">
              <PWAInstallButton />
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-[#0F2233] mb-3">{tr('footerPlatform')}</p>
            <ul className="space-y-2 text-sm text-[#3E5163]">
              <li><button onClick={() => navigate('/clinics')} className="hover:text-[#0B4F54] cursor-pointer">{tr('navClinics')}</button></li>
              <li><button onClick={() => navigate('/dentists')} className="hover:text-[#0B4F54] cursor-pointer">{tr('dentists')}</button></li>
              <li><button onClick={() => navigate('/services')} className="hover:text-[#0B4F54] cursor-pointer">{tr('services')}</button></li>
              <li><button onClick={() => navigate('/map')} className="hover:text-[#0B4F54] cursor-pointer">{tr('navMap')}</button></li>
              <li><button onClick={() => navigate('/tools')} className="hover:text-[#0B4F54] cursor-pointer">Smart Tools (DT01–DT20)</button></li>
              <li><button onClick={() => navigate('/booking')} className="hover:text-[#0B4F54] cursor-pointer">{tr('bookNow')}</button></li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold text-[#0F2233] mb-3">{tr('footerEcosystem')}</p>
            <ul className="space-y-2 text-sm text-[#3E5163]">
              <li><button onClick={() => navigate('/marketplace')} className="hover:text-[#0B4F54] cursor-pointer">{tr('navMarketplace')}</button></li>
              <li><button onClick={() => navigate('/academy')} className="hover:text-[#0B4F54] cursor-pointer">{tr('navAcademy')}</button></li>
              <li><button onClick={() => navigate('/careers')} className="hover:text-[#0B4F54] cursor-pointer">{tr('careers')}</button></li>
              <li><button onClick={() => navigate('/journal')} className="hover:text-[#0B4F54] cursor-pointer">{tr('journalTitle')}</button></li>
              <li><button onClick={() => navigate('/workspace/clinic')} className="font-medium text-[#0B4F54] hover:underline cursor-pointer">{tr('openWorkspace')}</button></li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold text-[#0F2233] mb-3">{tr('footerSupport')}</p>
            <ul className="space-y-2 text-sm text-[#3E5163]">
              <li><button onClick={() => navigate('/promotions')} className="hover:text-[#0B4F54] cursor-pointer">{tr('promotions')}</button></li>
              <li><button onClick={() => navigate('/membership')} className="hover:text-[#0B4F54] cursor-pointer">{tr('membership')}</button></li>
              <li><button onClick={() => navigate('/account')} className="hover:text-[#0B4F54] cursor-pointer">{tr('navAccount')}</button></li>
              <li><button onClick={() => navigate('/workspace/admin')} className="hover:text-[#0B4F54] cursor-pointer">{tr('wsAdmin')}</button></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#5D6F80]">
          <p>© 2026 {tr('footerRights')}</p>
          <p className="max-w-xl sm:text-right">{tr('footerDemoDisclaimer')}</p>
        </div>
      </div>
    </footer>
  );
};
