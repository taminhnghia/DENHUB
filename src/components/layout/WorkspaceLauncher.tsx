import React from 'react';
import { ECOSYSTEM_HUBS } from '../../config/ecosystemHubs';
import { useDenhub } from '../../services/store';
import { Modal } from '../ui/Primitives';

export const WorkspaceLauncher: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { navigate, route, locale } = useDenhub();
  const isVi = locale === 'vi';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isVi ? 'Hệ sinh thái DENHUB — Một tài khoản One ID' : 'DENHUB Ecosystem — One ID'}
      maxWidth="max-w-4xl"
    >
      <p className="text-xs text-[#5D6F80] mb-5">
        {isVi
          ? 'Toàn bộ 12 trụ cột được tổ chức thành 4 trung tâm thống nhất, sẵn sàng liên thông hệ sinh thái TIM trên một danh tính duy nhất.'
          : 'All 12 pillars organized into 4 unified hubs, ready for TIM ecosystem linkage on a single identity.'}
      </p>
      <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
        {ECOSYSTEM_HUBS.map((hub) => (
          <section key={hub.id} className="border-t border-[#EFF7F6] first:border-t-0 first:pt-0 pt-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
              <h3 className="text-sm font-bold text-[#0F2233]">{hub.name}</h3>
              <p className="text-xs text-[#5D6F80]">{isVi ? hub.taglineVi : hub.taglineEn}</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {hub.modules.map((mod) => {
                const active = route === mod.route;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => {
                      navigate(mod.route);
                      onClose();
                    }}
                    className={`flex flex-col items-start gap-0.5 p-2.5 rounded-md border text-left cursor-pointer ${
                      active
                        ? 'bg-[#0B4F54] text-white border-[#0B4F54]'
                        : 'bg-[#F7FAFA] border-[#D6E2E4] hover:border-[#0B4F54] text-[#0F2233]'
                    }`}
                  >
                    <span className="text-xs font-semibold leading-tight">{isVi ? mod.labelVi : mod.labelEn}</span>
                    <span className={`text-[11px] leading-snug ${active ? 'text-[#DCECE9]' : 'text-[#5D6F80]'}`}>
                      {isVi ? mod.subVi : mod.subEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </Modal>
  );
};
