import React, { useEffect, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useDenhub } from '../../services/store';

export const PWAUpdatePrompt: React.FC = () => {
  const { locale } = useDenhub();
  const [dismissed, setDismissed] = useState(false);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      // Periodically check for updated builds (every 30 minutes) without hammering the server
      const timer = window.setInterval(() => {
        registration.update().catch(() => {});
      }, 30 * 60 * 1000);
      return () => window.clearInterval(timer);
    },
    onRegisterError() {
      // Non-fatal: app continues working normally when SW registration is unavailable
    },
  });

  useEffect(() => {
    if (needRefresh) {
      setDismissed(false);
    }
  }, [needRefresh]);

  if (!needRefresh || dismissed) return null;

  const isVi = locale === 'vi';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-16 md:bottom-5 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-50 bg-[#0F2233] text-white border border-white/15 rounded-lg shadow-xl p-3.5 flex items-center gap-3"
    >
      <RefreshCw className="w-4 h-4 text-[#6ED2C4] shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold">
          {isVi ? 'Đã có phiên bản DENHUB mới' : 'New DENHUB version available'}
        </p>
        <p className="text-[11px] text-white/75 truncate">
          {isVi ? 'Tải lại để cập nhật bản vá và bộ nhớ đệm.' : 'Reload to apply the latest update and cache.'}
        </p>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => updateServiceWorker(true)}
          className="px-2.5 py-1.5 text-[11px] font-semibold rounded-md bg-[#0B8A82] hover:bg-[#0D9F96] text-white cursor-pointer transition-colors"
        >
          {isVi ? 'Tải lại' : 'Reload'}
        </button>
        <button
          type="button"
          onClick={() => {
            setDismissed(true);
            setNeedRefresh(false);
          }}
          aria-label={isVi ? 'Đóng thông báo cập nhật' : 'Dismiss update notice'}
          className="p-1 text-white/70 hover:text-white cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
