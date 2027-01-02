import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useDenhub } from '../../services/store';

export const PWAInstallButton: React.FC<{ variant?: 'compact' | 'card' }> = ({ variant = 'compact' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { locale } = useDenhub();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  const isVi = locale === 'vi';
  const label = isVi ? 'Cài đặt ứng dụng' : 'Install App';
  const iosLabel = isVi ? 'Cài trên iOS' : 'Install on iOS';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          variant === 'card'
            ? 'inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#0B4F54] text-white rounded-md hover:bg-[#083B3F] whitespace-nowrap cursor-pointer'
            : 'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#EFF7F6] text-[#0B4F54] border border-[#D6E2E4] rounded-md hover:border-[#0B4F54] whitespace-nowrap cursor-pointer'
        }
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white text-[#0B4F54] border border-[#D6E2E4] rounded-md hover:border-[#0B4F54] whitespace-nowrap cursor-pointer"
        >
          <Smartphone className="w-3.5 h-3.5 shrink-0" />
          <span>{iosLabel}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2233]/50 p-4">
            <div className="w-full max-w-sm bg-white border border-[#D6E2E4] rounded-lg p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F2233]">
                  {isVi ? 'Cài đặt DENHUB trên iPhone / iPad' : 'Install DENHUB on iPhone / iPad'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 text-[#5D6F80] hover:text-[#0F2233] cursor-pointer"
                  aria-label={isVi ? 'Đóng' : 'Close'}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-[#3E5163] leading-relaxed">
                {isVi ? (
                  <>
                    1. Nhấn nút <strong>Chia sẻ</strong> trên thanh công cụ Safari.<br />
                    2. Chọn <strong>Thêm vào màn hình chính</strong> để mở DENHUB như ứng dụng độc lập.
                  </>
                ) : (
                  <>
                    1. Tap the <strong>Share</strong> button in Safari.<br />
                    2. Select <strong>Add to Home Screen</strong> to launch DENHUB as a standalone app.
                  </>
                )}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2 text-xs font-medium bg-[#0B4F54] text-white rounded-md cursor-pointer"
              >
                {isVi ? 'Đã hiểu' : 'Got it'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
