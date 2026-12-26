import React from 'react';
import {
  Globe,
  User,
  Stethoscope,
  Building2,
  GitBranch,
  FlaskConical,
  Truck,
  ShoppingBag,
  GraduationCap,
  Briefcase,
  Wallet,
  Shield,
  Lock,
  MapPin,
  Bell,
  ClipboardCheck,
  Calculator,
  CheckSquare,
} from 'lucide-react';
import { useDenhub } from '../../services/store';
import { Modal } from '../ui/Primitives';

interface LauncherItem {
  id: string;
  label: string;
  sub: string;
  route: string;
  icon: React.ComponentType<{ className?: string }>;
}

const LAUNCHER_ITEMS: LauncherItem[] = [
  { id: 'consumer', label: 'Người tiêu dùng', sub: 'Tìm kiếm & giá minh bạch', route: '/', icon: Globe },
  { id: 'patient', label: 'Bệnh nhân & Gia đình', sub: 'Patient 360 & đồng thuận', route: '/account', icon: User },
  { id: 'doctor', label: 'Bác sĩ', sub: 'Odontogram FDI & EHR', route: '/workspace/odontogram', icon: Stethoscope },
  { id: 'clinical_cmd', label: 'Trung tâm lâm sàng', sub: 'Buồng khám 3 cột', route: '/workspace/clinical-command', icon: ClipboardCheck },
  { id: 'clinic', label: 'Phòng khám', sub: 'Tiếp nhận, hàng chờ & ghế', route: '/workspace/clinic', icon: Building2 },
  { id: 'chain', label: 'Chuỗi nha khoa', sub: 'Đa chi nhánh & điều chuyển', route: '/workspace/chain', icon: GitBranch },
  { id: 'lab', label: 'Xưởng Labo', sub: 'Đơn phục hình ẩn PII', route: '/workspace/lab', icon: FlaskConical },
  { id: 'supplier', label: 'Nhà cung cấp', sub: 'Kho FEFO & báo giá RFQ', route: '/workspace/inventory', icon: Truck },
  { id: 'marketplace', label: 'Chợ nha khoa', sub: 'B2B / B2C & đơn hàng', route: '/marketplace', icon: ShoppingBag },
  { id: 'tools', label: 'Smart Tools', sub: '20 công cụ DT01–DT20', route: '/tools', icon: Calculator },
  { id: 'academy', label: 'Đào tạo', sub: 'Khóa học & bài kiểm tra', route: '/academy', icon: GraduationCap },
  { id: 'recruitment', label: 'Tuyển dụng', sub: 'Việc làm & chứng chỉ HR', route: '/careers', icon: Briefcase },
  { id: 'finance', label: 'Tài chính', sub: 'Hóa đơn, thu ngân & AR', route: '/workspace/finance', icon: Wallet },
  { id: 'insurance', label: 'Bảo hiểm', sub: 'Thẩm định thủ công', route: '/workspace/insurance', icon: Shield },
  { id: 'geo', label: 'GEO 360', sub: 'Bản đồ & Connect API', route: '/workspace/geo', icon: MapPin },
  { id: 'comms', label: 'Thông báo', sub: 'Trung tâm liên lạc', route: '/workspace/communications', icon: Bell },
  { id: 'czero', label: 'Customer Zero', sub: '12 phân hệ & nghiệm thu', route: '/workspace/customer-zero', icon: CheckSquare },
  { id: 'onboarding', label: 'Đăng ký / Xác thực', sub: '6 nhóm đối tượng', route: '/onboarding', icon: User },
  { id: 'setup', label: 'Thiết lập hệ thống', sub: 'One-Time Setup Wizard', route: '/admin/system/setup', icon: Shield },
  { id: 'admin', label: 'Quản trị nền tảng', sub: 'RBAC, kiểm toán & flags', route: '/workspace/admin', icon: Lock },
];

export const WorkspaceLauncher: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { navigate, route } = useDenhub();

  return (
    <Modal open={open} onClose={onClose} title="Bộ chuyển không gian DENHUB (Một nền tảng)" maxWidth="max-w-3xl">
      <p className="text-xs text-[#5D6F80] mb-4">
        Tất cả phân hệ sử dụng chung một hệ thống định danh và nguồn dữ liệu. Chọn không gian làm việc để chuyển nhanh:
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
        {LAUNCHER_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = route === item.route;
          return (
            <button
              key={item.id}
              onClick={() => {
                navigate(item.route);
                onClose();
              }}
              className={`flex flex-col items-start gap-1.5 p-3 rounded-md border text-left cursor-pointer ${
                active ? 'bg-[#0B4F54] text-white border-[#0B4F54]' : 'bg-[#F7FAFA] border-[#D6E2E4] hover:border-[#0B4F54] text-[#0F2233]'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-[#0B4F54]'}`} />
              <span className="text-xs font-semibold leading-tight">{item.label}</span>
              <span className={`text-[10px] leading-snug ${active ? 'text-[#DCECE9]' : 'text-[#5D6F80]'}`}>{item.sub}</span>
            </button>
          );
        })}
      </div>
    </Modal>
  );
};
