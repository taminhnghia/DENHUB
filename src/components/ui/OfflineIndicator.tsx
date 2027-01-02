import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/usePWAInstall';
import { useDenhub } from '../../services/store';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { envMode, locale } = useDenhub();

  if (isOnline) return null;

  const isVi = locale === 'vi';
  const msg =
    envMode === 'PRODUCTION'
      ? isVi
        ? 'Mất kết nối mạng — không tự động chuyển sang dữ liệu Demo.'
        : 'Offline — will not fall back to Demo data automatically.'
      : isVi
        ? 'Đang ngoại tuyến — chỉ hiển thị giao diện đã lưu cục bộ.'
        : 'Offline — showing cached interface shell only.';

  return (
    <div
      role="status"
      className="fixed bottom-16 md:bottom-4 left-4 right-4 md:right-auto z-50 flex items-center gap-2 rounded-md bg-[#A65C08] px-3.5 py-2 text-xs font-medium text-white shadow-sm"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>{msg}</span>
    </div>
  );
};
