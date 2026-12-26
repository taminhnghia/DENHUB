import React, { useMemo, useState } from 'react';
import { Search, ArrowRight } from 'lucide-react';
import { useDenhub } from '../../services/store';
import { Modal } from '../ui/Primitives';

import { canAccessClinicalRecords } from '../../services/authz';

export const CommandPalette: React.FC = () => {
  const { commandOpen, setCommandOpen, navigate, dataset, patients, tr, switchAccount, envMode, activeAccount } = useDenhub();
  const [query, setQuery] = useState('');

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const routes = [
      { group: 'Trang công khai', label: 'Trang chủ DENHUB', path: '/' },
      { group: 'Trang công khai', label: tr('navClinics'), path: '/clinics' },
      { group: 'Trang công khai', label: tr('dentists'), path: '/dentists' },
      { group: 'Trang công khai', label: tr('services'), path: '/services' },
      { group: 'Trang công khai', label: tr('navMap'), path: '/map' },
      { group: 'Trang công khai', label: tr('bookNow'), path: '/booking' },
      { group: 'Trang công khai', label: tr('navMarketplace'), path: '/marketplace' },
      { group: 'Trang công khai', label: tr('navAcademy'), path: '/academy' },
      { group: 'Trang công khai', label: tr('careers'), path: '/careers' },
      { group: 'Trang công khai', label: tr('promotions'), path: '/promotions' },
      { group: 'Trang công khai', label: tr('membership'), path: '/membership' },
      { group: 'Trang công khai', label: 'DENHUB Smart Tools (DT01–DT20)', path: '/tools' },
      { group: 'Trang công khai', label: 'Đăng ký & Xác thực tài khoản', path: '/onboarding' },
      { group: 'Trang công khai', label: tr('navAccount'), path: '/account' },
      { group: 'Không gian điều hành', label: tr('wsClinic'), path: '/workspace/clinic' },
      { group: 'Không gian điều hành', label: 'Trung tâm lâm sàng (3-Panel Cockpit)', path: '/workspace/clinical-command' },
      { group: 'Không gian điều hành', label: tr('wsOdontogram'), path: '/workspace/odontogram' },
      { group: 'Không gian điều hành', label: tr('wsImaging'), path: '/workspace/imaging' },
      { group: 'Không gian điều hành', label: tr('wsSpecialties'), path: '/workspace/specialties' },
      { group: 'Không gian điều hành', label: tr('wsPlans'), path: '/workspace/treatment-plans' },
      { group: 'Không gian điều hành', label: tr('wsFinance'), path: '/workspace/finance' },
      { group: 'Không gian điều hành', label: tr('wsInventory'), path: '/workspace/inventory' },
      { group: 'Không gian điều hành', label: tr('wsEquipment'), path: '/workspace/equipment' },
      { group: 'Không gian điều hành', label: tr('wsLab'), path: '/workspace/lab' },
      { group: 'Không gian điều hành', label: 'Chuỗi đa chi nhánh (Chain 360)', path: '/workspace/chain' },
      { group: 'Không gian điều hành', label: 'Trung tâm thông báo', path: '/workspace/communications' },
      { group: 'Không gian điều hành', label: tr('wsCrm'), path: '/workspace/crm' },
      { group: 'Không gian điều hành', label: tr('wsHr'), path: '/workspace/hr' },
      { group: 'Không gian điều hành', label: tr('wsInsurance'), path: '/workspace/insurance' },
      { group: 'Không gian điều hành', label: tr('wsAi'), path: '/workspace/ai' },
      { group: 'Không gian điều hành', label: tr('wsBi'), path: '/workspace/bi' },
      { group: 'Không gian điều hành', label: 'GEO & Connect Control Center', path: '/workspace/geo' },
      { group: 'Không gian điều hành', label: 'DENHUB 360 & Customer Zero (12 phân hệ)', path: '/workspace/customer-zero' },
      { group: 'Không gian điều hành', label: 'System Setup Wizard (Admin)', path: '/admin/system/setup' },
      { group: 'Không gian điều hành', label: tr('wsMasterData'), path: '/workspace/master-data' },
      { group: 'Không gian điều hành', label: tr('wsAdmin'), path: '/workspace/admin' },
    ];
    const clinicHits = dataset.branches.slice(0, 8).map((b) => ({
      group: 'Phòng khám mẫu',
      label: b.name,
      path: `/clinics/${b.slug}`,
    }));
    const serviceHits = dataset.services.slice(0, 8).map((s) => ({
      group: 'Dịch vụ nha khoa',
      label: s.nameVi,
      path: `/services/${s.slug}`,
    }));

    // Strict RBAC guard: never leak clinical patient list to guest, patient, lab, supplier, or non-clinical roles
    const canSearchPatients =
      activeAccount.activeRole !== 'guest' &&
      activeAccount.activeRole !== 'patient' &&
      activeAccount.activeRole !== 'family_manager' &&
      canAccessClinicalRecords(activeAccount.activeRole);

    const patientHits = canSearchPatients
      ? patients
          .filter((p) => !activeAccount.organizationId || p.organizationId === activeAccount.organizationId)
          .slice(0, 5)
          .map((p) => ({
            group: 'Bệnh nhân (Phân quyền)',
            label: `${p.code} · ${p.fullName}`,
            path: `/workspace/odontogram`,
          }))
      : [];

    return [...routes, ...clinicHits, ...serviceHits, ...patientHits].filter(
      (it) => !q || it.label.toLowerCase().includes(q) || it.group.toLowerCase().includes(q),
    );
  }, [activeAccount.activeRole, activeAccount.organizationId, dataset.branches, dataset.services, patients, query, tr]);

  return (
    <Modal open={commandOpen} onClose={() => setCommandOpen(false)} title="Tìm nhanh hệ sinh thái (Ctrl+K)" maxWidth="max-w-xl">
      <div className="relative mb-3">
        <Search className="w-4 h-4 text-[#5D6F80] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Nhập tên module, phòng khám, bác sĩ hoặc mã bệnh nhân..."
          className="w-full pl-9 pr-3 py-2 text-sm border border-[#D6E2E4] rounded-md bg-[#F7FAFA] focus:outline-none focus:border-[#0B4F54]"
        />
      </div>

      <div className="max-h-72 overflow-y-auto divide-y divide-[#EFF7F6]">
        {items.slice(0, 16).map((item, idx) => (
          <button
            key={`${item.path}-${idx}`}
            onClick={() => {
              navigate(item.path);
              setCommandOpen(false);
              setQuery('');
            }}
            className="w-full flex items-center justify-between py-2.5 px-2 text-left hover:bg-[#EFF7F6] rounded cursor-pointer"
          >
            <div>
              <p className="text-sm font-medium text-[#0F2233]">{item.label}</p>
              <p className="text-xs text-[#5D6F80]">{item.group}</p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#5D6F80]" />
          </button>
        ))}
      </div>

      {envMode === 'DEMO' && (
        <div className="mt-4 pt-3 border-t border-[#D6E2E4]">
          <p className="text-xs font-medium text-[#5D6F80] mb-2">{tr('switchAccount')}</p>
          <div className="flex flex-wrap gap-1.5">
            {dataset.demoAccounts.map((acc) => (
              <button
                key={acc.id}
                onClick={() => {
                  switchAccount(acc.id);
                  setCommandOpen(false);
                }}
                className="px-2.5 py-1 text-xs border border-[#D6E2E4] rounded bg-[#F7FAFA] hover:border-[#0B4F54] cursor-pointer"
              >
                {acc.titleKey}
              </button>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
};
