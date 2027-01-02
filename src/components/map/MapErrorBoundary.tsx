import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import type { Locale } from '../../types/denhub';

interface MapErrorBoundaryProps {
  children: React.ReactNode;
  engineLabel: string;
  locale: Locale;
  onFallback?: () => void;
  fallbackLabel?: string;
  onRetry?: () => void;
}

interface MapErrorBoundaryState {
  hasError: boolean;
  message: string;
}

/**
 * Dedicated Error Boundary for lazy-loaded MapLibre and Leaflet engines.
 * Prevents WebGL, ESM worker, or dynamic ChunkLoadError crashes from blanking the page.
 */
export class MapErrorBoundary extends React.Component<MapErrorBoundaryProps, MapErrorBoundaryState> {
  constructor(props: MapErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): MapErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Map rendering error.',
    };
  }

  componentDidCatch(): void {
    if (this.props.onFallback) {
      this.props.onFallback();
    }
  }

  private handleRetry = () => {
    this.setState({ hasError: false, message: '' });
    this.props.onRetry?.();
  };

  render() {
    if (this.state.hasError) {
      const isVi = this.props.locale === 'vi';
      return (
        <div className="w-full h-full min-h-[360px] flex flex-col items-center justify-center bg-[#EFF7F6] p-6 text-center gap-3">
          <AlertTriangle className="w-7 h-7 text-[#A65C08]" />
          <div className="space-y-1 max-w-sm">
            <p className="text-sm font-semibold text-[#0F2233]">
              {isVi
                ? `Không thể khởi chạy ${this.props.engineLabel}`
                : `Unable to load ${this.props.engineLabel}`}
            </p>
            <p className="text-xs text-[#5D6F80]">
              {isVi
                ? 'Danh sách cơ sở vẫn sẵn sàng sử dụng. Bạn có thể thử tải lại bản đồ hoặc chuyển engine dự phòng.'
                : 'The clinic directory remains usable. Retry loading the map or switch to the fallback engine.'}
            </p>
            {this.state.message && (
              <p className="text-[11px] font-mono text-[#5D6F80] break-words">{this.state.message}</p>
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#0B4F54] text-white rounded-md cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {isVi ? 'Thử tải lại' : 'Retry'}
            </button>
            {this.props.onFallback && this.props.fallbackLabel && (
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, message: '' });
                  this.props.onFallback?.();
                }}
                className="px-3 py-1.5 text-xs font-medium bg-white border border-[#D6E2E4] text-[#0F2233] rounded-md cursor-pointer"
              >
                {this.props.fallbackLabel}
              </button>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
