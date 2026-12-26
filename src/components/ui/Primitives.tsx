import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, X, Building2 } from 'lucide-react';
import type { ToastItem } from '../../services/store';

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    size?: 'sm' | 'md';
  }
> = ({ variant = 'primary', size = 'md', className = '', children, ...props }) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B4F54] disabled:opacity-50 disabled:cursor-not-allowed';
  const sizes = size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm';
  const variants = {
    primary: 'bg-[#0B4F54] text-white hover:bg-[#083B3F]',
    secondary: 'bg-white text-[#0F2233] border border-[#D6E2E4] hover:bg-[#EFF7F6]',
    ghost: 'text-[#3E5163] hover:bg-[#EFF7F6] hover:text-[#0F2233]',
    danger: 'bg-[#B42318] text-white hover:bg-[#911B12]',
  };
  return (
    <button className={`${base} ${sizes} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

export const SafeImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}> = ({ src, alt, className = '', fallbackLabel }) => {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EFF7F6] text-[#0B4F54] border border-[#D6E2E4] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-6 h-6 opacity-60 mb-1" />
        <span className="text-xs font-medium text-[#3E5163] px-3 text-center">{fallbackLabel || alt}</span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
};

export const SectionHeading: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}> = ({ title, subtitle, action }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
    <div>
      <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#0F2233] text-balance">{title}</h2>
      {subtitle && <p className="text-sm text-[#5D6F80] mt-1 max-w-2xl">{subtitle}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export const StatCell: React.FC<{
  label: string;
  value: string | number;
  note?: string;
}> = ({ label, value, note }) => (
  <div className="bg-white border border-[#D6E2E4] p-4 rounded-md">
    <p className="text-xs text-[#5D6F80]">{label}</p>
    <p className="text-2xl font-semibold text-[#0F2233] mt-1 tabular-nums">{value}</p>
    {note && <p className="text-xs text-[#5D6F80] mt-1">{note}</p>}
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description?: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="bg-white border border-[#D6E2E4] rounded-md p-8 text-center">
    <p className="text-sm font-medium text-[#0F2233]">{title}</p>
    {description && <p className="text-xs text-[#5D6F80] mt-1 max-w-md mx-auto">{description}</p>}
    {action && <div className="mt-4 flex justify-center">{action}</div>}
  </div>
);

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}> = ({ open, onClose, title, children, maxWidth = 'max-w-lg' }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F2233]/45" role="dialog" aria-modal="true">
      <div className={`bg-white border border-[#D6E2E4] rounded-md w-full ${maxWidth} max-h-[90vh] flex flex-col`}>
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#D6E2E4]">
          <h3 className="text-base font-semibold text-[#0F2233]">{title}</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-[#5D6F80] hover:bg-[#EFF7F6] hover:text-[#0F2233] cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export const Pagination: React.FC<{
  page: number;
  totalPages: number;
  onPageChange: (p: number) => void;
  prevLabel: string;
  nextLabel: string;
  pageLabel: string;
}> = ({ page, totalPages, onPageChange, prevLabel, nextLabel, pageLabel }) => {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between gap-4 pt-4 mt-4 border-t border-[#D6E2E4]">
      <span className="text-xs text-[#5D6F80] tabular-nums">
        {pageLabel} {page} / {totalPages}
      </span>
      <div className="flex items-center gap-2">
        <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          {prevLabel}
        </Button>
        <Button size="sm" variant="secondary" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
          {nextLabel}
        </Button>
      </div>
    </div>
  );
};

export const ToastList: React.FC<{ toasts: ToastItem[]; onDismiss: (id: string) => void }> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-20 md:bottom-5 right-4 z-50 flex flex-col gap-2 w-[320px] max-w-[calc(100vw-2rem)]">
      {toasts.map((item) => {
        const icon =
          item.tone === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 text-[#117A54] shrink-0" />
          ) : item.tone === 'warn' || item.tone === 'err' ? (
            <AlertTriangle className={`w-4 h-4 shrink-0 ${item.tone === 'err' ? 'text-[#B42318]' : 'text-[#A65C08]'}`} />
          ) : (
            <Info className="w-4 h-4 text-[#0B4F54] shrink-0" />
          );
        return (
          <div
            key={item.id}
            className="flex items-start gap-2.5 bg-white border border-[#D6E2E4] rounded-md px-3.5 py-3 text-xs text-[#0F2233]"
          >
            {icon}
            <p className="flex-1 leading-relaxed">{item.message}</p>
            <button onClick={() => onDismiss(item.id)} className="text-[#5D6F80] hover:text-[#0F2233] cursor-pointer" aria-label="Đóng">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export function downloadCsv(filename: string, rows: Record<string, string | number | boolean>[]) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const lines = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => `"${String(r[h] ?? '').replaceAll('"', '""')}"`).join(',')),
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
