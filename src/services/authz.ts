import type { RoleDefinition, RoleId } from '../types/denhub';

export const ROLE_LABELS: Record<RoleId, { vi: string; en: string }> = {
  guest: { vi: 'Khách truy cập', en: 'Guest' },
  patient: { vi: 'Bệnh nhân', en: 'Patient' },
  family_manager: { vi: 'Quản lý gia đình', en: 'Family Account Manager' },
  dentist: { vi: 'Bác sĩ nha khoa', en: 'Dentist' },
  dental_assistant: { vi: 'Điều dưỡng nha khoa', en: 'Dental Assistant' },
  receptionist: { vi: 'Lễ tân', en: 'Receptionist' },
  treatment_coordinator: { vi: 'Điều phối điều trị', en: 'Treatment Coordinator' },
  cashier: { vi: 'Thu ngân', en: 'Cashier' },
  clinic_manager: { vi: 'Quản lý phòng khám', en: 'Clinic Manager' },
  clinic_owner: { vi: 'Chủ phòng khám', en: 'Clinic Owner' },
  branch_manager: { vi: 'Quản lý chi nhánh', en: 'Branch Manager' },
  chain_admin: { vi: 'Quản trị chuỗi', en: 'Chain Administrator' },
  inventory_manager: { vi: 'Quản lý kho', en: 'Inventory Manager' },
  procurement_manager: { vi: 'Quản lý mua hàng', en: 'Procurement Manager' },
  accountant: { vi: 'Kế toán', en: 'Accountant' },
  lab_technician: { vi: 'Kỹ thuật viên Labo', en: 'Laboratory Technician' },
  lab_manager: { vi: 'Quản lý Labo', en: 'Laboratory Manager' },
  supplier: { vi: 'Nhà cung cấp', en: 'Supplier' },
  marketplace_seller: { vi: 'Người bán Marketplace', en: 'Marketplace Seller' },
  instructor: { vi: 'Giảng viên', en: 'Instructor' },
  student: { vi: 'Học viên', en: 'Student' },
  insurance_partner: { vi: 'Đối tác bảo hiểm', en: 'Insurance Partner' },
  customer_support: { vi: 'Hỗ trợ khách hàng', en: 'Customer Support' },
  platform_admin: { vi: 'Quản trị nền tảng', en: 'Platform Administrator' },
  super_admin: { vi: 'Siêu quản trị', en: 'Super Administrator' },
};

export const ROLE_DEFINITIONS: RoleDefinition[] = [
  { id: 'guest', workspaceGroup: 'consumer', permissions: ['public:read'] },
  { id: 'patient', workspaceGroup: 'consumer', permissions: ['public:read', 'patient:self_read', 'appointment:book', 'consent:sign'] },
  { id: 'family_manager', workspaceGroup: 'consumer', permissions: ['public:read', 'patient:self_read', 'family:manage', 'appointment:book', 'consent:sign'] },
  { id: 'dentist', workspaceGroup: 'clinic', permissions: ['clinic:read', 'ehr:read', 'ehr:write', 'ehr:sign', 'odontogram:write', 'plan:write', 'imaging:read', 'lab:create', 'ai:assist'] },
  { id: 'dental_assistant', workspaceGroup: 'clinic', permissions: ['clinic:read', 'ehr:read', 'odontogram:read', 'imaging:upload', 'equipment:sterilize'] },
  { id: 'receptionist', workspaceGroup: 'clinic', permissions: ['clinic:read', 'patient:register', 'appointment:manage', 'queue:manage'] },
  { id: 'treatment_coordinator', workspaceGroup: 'clinic', permissions: ['clinic:read', 'plan:write', 'crm:manage', 'appointment:manage'] },
  { id: 'cashier', workspaceGroup: 'finance', permissions: ['invoice:read', 'payment:collect', 'pos:operate'] },
  { id: 'clinic_manager', workspaceGroup: 'clinic', permissions: ['clinic:*', 'ehr:read', 'finance:read', 'inventory:read', 'hr:manage', 'crm:manage', 'bi:clinic'] },
  { id: 'clinic_owner', workspaceGroup: 'clinic', permissions: ['clinic:*', 'finance:*', 'inventory:*', 'hr:*', 'bi:clinic', 'settings:org'] },
  { id: 'branch_manager', workspaceGroup: 'clinic', permissions: ['clinic:read', 'appointment:manage', 'inventory:read', 'hr:read', 'bi:clinic'] },
  { id: 'chain_admin', workspaceGroup: 'admin', permissions: ['org:*', 'bi:chain', 'finance:read', 'hr:read', 'master_data:read'] },
  { id: 'inventory_manager', workspaceGroup: 'inventory', permissions: ['inventory:*', 'equipment:read'] },
  { id: 'procurement_manager', workspaceGroup: 'inventory', permissions: ['inventory:read', 'po:*', 'marketplace:buy'] },
  { id: 'accountant', workspaceGroup: 'finance', permissions: ['finance:*', 'invoice:*', 'report:financial'] },
  { id: 'lab_technician', workspaceGroup: 'lab', permissions: ['lab:read_min_pii', 'lab:update_stage'] },
  { id: 'lab_manager', workspaceGroup: 'lab', permissions: ['lab:*', 'lab:invoice'] },
  { id: 'supplier', workspaceGroup: 'marketplace', permissions: ['marketplace:sell', 'rfq:respond'] },
  { id: 'marketplace_seller', workspaceGroup: 'marketplace', permissions: ['marketplace:sell', 'order:fulfill'] },
  { id: 'instructor', workspaceGroup: 'academy', permissions: ['academy:teach', 'course:manage'] },
  { id: 'student', workspaceGroup: 'academy', permissions: ['academy:enroll', 'quiz:take'] },
  { id: 'insurance_partner', workspaceGroup: 'insurance', permissions: ['insurance:verify', 'claim:review'] },
  { id: 'customer_support', workspaceGroup: 'admin', permissions: ['ticket:manage', 'clinic:read'] },
  { id: 'platform_admin', workspaceGroup: 'admin', permissions: ['platform:*', 'master_data:*', 'audit:read', 'bi:platform'] },
  { id: 'super_admin', workspaceGroup: 'admin', permissions: ['*'] },
];

export function hasPermission(role: RoleId, permission: string): boolean {
  const def = ROLE_DEFINITIONS.find((r) => r.id === role);
  if (!def) return false;
  if (def.permissions.includes('*')) return true;
  if (def.permissions.includes(permission)) return true;
  const domain = permission.split(':')[0];
  return def.permissions.includes(`${domain}:*`);
}

export function canAccessClinicalRecords(role: RoleId): boolean {
  return (
    hasPermission(role, 'ehr:read') ||
    hasPermission(role, 'patient:self_read') ||
    role === 'super_admin'
  );
}

export function canAccessTenant(userTenantId: string | null, role: RoleId, targetTenantId: string): boolean {
  if (role === 'super_admin' || role === 'platform_admin') return true;
  if (!userTenantId) return false;
  return userTenantId === targetTenantId;
}

export function canAccessBranch(
  userTenantId: string | null,
  userBranchId: string | null,
  role: RoleId,
  targetTenantId: string,
  targetBranchId: string,
): boolean {
  if (role === 'super_admin' || role === 'platform_admin') return true;
  if (!canAccessTenant(userTenantId, role, targetTenantId)) return false;
  if (role === 'chain_admin' || role === 'clinic_owner' || role === 'clinic_manager') return true;
  if (!userBranchId) return false;
  return userBranchId === targetBranchId;
}

export function canAccessPatient(
  role: RoleId,
  userTenantId: string | null,
  userPatientId: string | undefined,
  target: { id: string; organizationId: string },
): boolean {
  if (role === 'super_admin' || role === 'platform_admin') return true;
  if (role === 'patient' || role === 'family_manager') {
    return Boolean(userPatientId && userPatientId === target.id);
  }
  if (!hasPermission(role, 'ehr:read')) return false;
  return canAccessTenant(userTenantId, role, target.organizationId);
}

export function defaultWorkspaceRouteForRole(role: RoleId): string {
  switch (role) {
    case 'patient':
    case 'family_manager':
    case 'guest':
      return '/account';
    case 'lab_technician':
    case 'lab_manager':
      return '/workspace/lab';
    case 'accountant':
    case 'cashier':
      return '/workspace/finance';
    case 'inventory_manager':
    case 'procurement_manager':
      return '/workspace/inventory';
    case 'supplier':
    case 'marketplace_seller':
      return '/marketplace';
    case 'instructor':
    case 'student':
      return '/academy';
    case 'insurance_partner':
      return '/workspace/insurance';
    case 'chain_admin':
    case 'platform_admin':
    case 'super_admin':
      return '/workspace/bi';
    default:
      return '/workspace/clinic';
  }
}
