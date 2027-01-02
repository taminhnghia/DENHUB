/**
 * TIM MASTER OWNER STANDARD V1.0 — Global Ownership, Identity & RBAC Layer
 *
 * Security rules:
 * - SUPER_OWNER cannot be self-registered, deleted, locked, or demoted by subordinates.
 * - Unverified email matches NEVER grant SUPER_OWNER privileges.
 * - Sensitive owner operations require verified email + MFA (TOTP) + server-side UUID binding.
 * - SUPER_OWNER authority never bypasses privacy, medical confidentiality, or legal obligations.
 */
import type { RoleId } from '../types/denhub';

export type TimRoleTier =
  | 'SUPER_OWNER'
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'MANAGER'
  | 'STAFF'
  | 'MEMBER'
  | 'USER'
  | 'GUEST';

export const TIM_MASTER_OWNER_SPEC = {
  ownerName: 'TIM',
  ownerEmail: 'taminhnghia.com@gmail.com',
  role: 'SUPER_OWNER' as TimRoleTier,
  authorityLevel: 'Highest',
  scope: 'Global',
  accountType: 'Verified Owner',
  route: '/admin/owner',
  requiresVerifiedEmail: true,
  requiresMfaForSensitiveActions: true,
} as const;

export const TIM_ROLE_HIERARCHY: readonly {
  tier: TimRoleTier;
  rank: number;
  scope: string;
  requiresMfa: boolean;
  labelVi: string;
  labelEn: string;
}[] = [
  { tier: 'SUPER_OWNER', rank: 1, scope: 'Global', requiresMfa: true, labelVi: 'Chủ sở hữu tối cao', labelEn: 'Super Owner' },
  { tier: 'SUPER_ADMIN', rank: 2, scope: 'Global', requiresMfa: true, labelVi: 'Quản trị cấp cao', labelEn: 'Super Admin' },
  { tier: 'ADMIN', rank: 3, scope: 'Global / Org', requiresMfa: true, labelVi: 'Quản trị viên', labelEn: 'Admin' },
  { tier: 'MANAGER', rank: 4, scope: 'Org / Branch', requiresMfa: false, labelVi: 'Quản lý', labelEn: 'Manager' },
  { tier: 'STAFF', rank: 5, scope: 'Org / Branch', requiresMfa: false, labelVi: 'Nhân sự chuyên môn', labelEn: 'Staff' },
  { tier: 'MEMBER', rank: 6, scope: 'Partner / Org', requiresMfa: false, labelVi: 'Thành viên / Đối tác', labelEn: 'Member' },
  { tier: 'USER', rank: 7, scope: 'Self', requiresMfa: false, labelVi: 'Người dùng đã xác minh', labelEn: 'Verified User' },
  { tier: 'GUEST', rank: 8, scope: 'Public', requiresMfa: false, labelVi: 'Khách truy cập', labelEn: 'Guest' },
] as const;

export function getRoleTierRank(tier: TimRoleTier): number {
  return TIM_ROLE_HIERARCHY.find((r) => r.tier === tier)?.rank ?? 99;
}

/**
 * Maps every existing DENHUB domain role into the standardized 8-tier TIM hierarchy
 * without deleting or renaming any domain role.
 */
export function mapDenhubRoleToTimTier(role: RoleId | string): TimRoleTier {
  switch (role) {
    case 'super_owner':
      return 'SUPER_OWNER';
    case 'super_admin':
      return 'SUPER_ADMIN';
    case 'platform_admin':
    case 'chain_admin':
    case 'clinic_owner':
    case 'compliance_officer':
      return 'ADMIN';
    case 'clinic_manager':
    case 'branch_manager':
    case 'lab_manager':
    case 'procurement_manager':
    case 'inventory_manager':
    case 'marketing_manager':
      return 'MANAGER';
    case 'dentist':
    case 'dental_assistant':
    case 'receptionist':
    case 'treatment_coordinator':
    case 'cashier':
    case 'accountant':
    case 'lab_technician':
    case 'support_agent':
    case 'hr_manager':
      return 'STAFF';
    case 'supplier':
    case 'marketplace_seller':
    case 'instructor':
    case 'insurance_partner':
    case 'family_manager':
      return 'MEMBER';
    case 'patient':
      return 'USER';
    case 'guest':
    default:
      return 'GUEST';
  }
}

export function isSuperOwnerEmailMatch(email: string | null | undefined): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === TIM_MASTER_OWNER_SPEC.ownerEmail.toLowerCase();
}

export function canClaimSuperOwner(input: {
  userId?: string | null;
  email?: string | null;
  emailConfirmedAt?: string | null;
  alreadyBoundUserId?: string | null;
}): { allowed: boolean; reason: string } {
  if (!input.userId) {
    return { allowed: false, reason: 'Authenticated immutable user_id is required.' };
  }
  if (input.alreadyBoundUserId && input.alreadyBoundUserId !== input.userId) {
    return { allowed: false, reason: 'SUPER_OWNER is already bound to another verified user.' };
  }
  if (!isSuperOwnerEmailMatch(input.email)) {
    return { allowed: false, reason: 'Email does not match TIM Master Owner.' };
  }
  if (!input.emailConfirmedAt) {
    return { allowed: false, reason: 'Email must be verified before claiming SUPER_OWNER.' };
  }
  return { allowed: true, reason: 'Eligible to link verified TIM Master Owner account.' };
}

/**
 * Protects SUPER_OWNER from deletion, lock, demotion, or transfer by any subordinate role.
 */
export function canModifyTargetRole(input: {
  actorTier: TimRoleTier;
  actorMfaVerified: boolean;
  targetCurrentTier: TimRoleTier;
  targetNewTier: TimRoleTier;
  action: 'update_role' | 'lock' | 'delete' | 'transfer_ownership';
}): { allowed: boolean; reason: string } {
  if (input.targetCurrentTier === 'SUPER_OWNER' && input.actorTier !== 'SUPER_OWNER') {
    return {
      allowed: false,
      reason: 'Subordinates cannot delete, lock, demote, or transfer SUPER_OWNER.',
    };
  }
  if (input.targetNewTier === 'SUPER_OWNER' && input.actorTier !== 'SUPER_OWNER') {
    return {
      allowed: false,
      reason: 'Self-elevation or assigning SUPER_OWNER by non-owner is blocked.',
    };
  }
  const sensitive =
    input.action === 'delete' ||
    input.action === 'transfer_ownership' ||
    input.targetNewTier === 'SUPER_OWNER' ||
    input.targetNewTier === 'SUPER_ADMIN' ||
    input.targetNewTier === 'ADMIN';
  if (sensitive && !input.actorMfaVerified) {
    return {
      allowed: false,
      reason: 'Verified MFA is mandatory for sensitive administrative role actions.',
    };
  }
  if (getRoleTierRank(input.actorTier) > getRoleTierRank(input.targetCurrentTier)) {
    return {
      allowed: false,
      reason: 'Insufficient authority rank to modify target role.',
    };
  }
  return { allowed: true, reason: 'Action permitted under TIM hierarchy.' };
}

export interface InfrastructureOwnershipItem {
  service: string;
  targetOwner: string;
  status: 'PENDING_OWNER_CONFIRMATION' | 'NOT_CONFIGURED' | 'NOT_USED' | 'READY_IN_CODE';
  resource: string;
  noteVi: string;
  noteEn: string;
}

export const TIM_INFRASTRUCTURE_OWNERSHIP: readonly InfrastructureOwnershipItem[] = [
  { service: 'GitHub', targetOwner: TIM_MASTER_OWNER_SPEC.ownerEmail, status: 'PENDING_OWNER_CONFIRMATION', resource: 'https://github.com/taminhnghia/DENHUB', noteVi: 'Cần xác nhận quyền chủ sở hữu org/repo trực tiếp trên GitHub.', noteEn: 'Confirm org/repo ownership directly on GitHub.' },
  { service: 'Vercel', targetOwner: TIM_MASTER_OWNER_SPEC.ownerEmail, status: 'PENDING_OWNER_CONFIRMATION', resource: 'https://denhub-iota.vercel.app/', noteVi: 'Kiểm tra thành viên owner, domain và biến môi trường Encrypted.', noteEn: 'Verify owner seat, domain, and Encrypted env vars.' },
  { service: 'Supabase', targetOwner: TIM_MASTER_OWNER_SPEC.ownerEmail, status: 'PENDING_OWNER_CONFIRMATION', resource: 'https://hedpqmuqjtsowjvnagth.supabase.co', noteVi: 'Không tạo project mới; xác minh email owner và chạy migration 007–008.', noteEn: 'Keep existing project; verify owner email and apply migrations 007–008.' },
  { service: 'Neon', targetOwner: TIM_MASTER_OWNER_SPEC.ownerEmail, status: 'NOT_USED', resource: '—', noteVi: 'Không sử dụng (DENHUB dùng Supabase PostgreSQL).', noteEn: 'Not used (DENHUB uses Supabase PostgreSQL).' },
  { service: 'Firebase', targetOwner: TIM_MASTER_OWNER_SPEC.ownerEmail, status: 'NOT_USED', resource: '—', noteVi: 'Không sử dụng (dùng Supabase Auth & Storage).', noteEn: 'Not used (uses Supabase Auth & Storage).' },
  { service: 'Google Cloud / AI Studio', targetOwner: TIM_MASTER_OWNER_SPEC.ownerEmail, status: 'PENDING_OWNER_CONFIRMATION', resource: 'Optional GEMINI_API_KEY', noteVi: 'Chỉ tùy chọn cho AI quản trị; không tự chẩn đoán.', noteEn: 'Optional for admin AI; zero clinical auto-diagnosis.' },
  { service: 'PayOS', targetOwner: TIM_MASTER_OWNER_SPEC.ownerEmail, status: 'NOT_CONFIGURED', resource: '/api/webhooks/payos.ts', noteVi: 'Đang khóa (HTTP 503) đến khi nhập khóa và xác minh webhook HMAC.', noteEn: 'Locked (HTTP 503) until keys and HMAC webhook are verified.' },
  { service: 'Domain & DNS', targetOwner: TIM_MASTER_OWNER_SPEC.ownerEmail, status: 'PENDING_OWNER_CONFIRMATION', resource: 'denhub-iota.vercel.app', noteVi: 'Xác minh quyền quản lý DNS và TLS khi gắn custom domain.', noteEn: 'Verify DNS/registrar ownership before binding custom domain.' },
  { service: 'Storage', targetOwner: TIM_MASTER_OWNER_SPEC.ownerEmail, status: 'READY_IN_CODE', resource: '6 Private + 3 Public Buckets', noteVi: 'RLS chặt đã sẵn sàng; cần xác minh trên Supabase thật.', noteEn: 'Strict RLS ready; confirm on live Supabase Storage.' },
  { service: 'Email Services (SMTP/Resend)', targetOwner: TIM_MASTER_OWNER_SPEC.ownerEmail, status: 'NOT_CONFIGURED', resource: '10 safe templates', noteVi: 'Cần thông tin SMTP/Resend miễn phí để gửi mail xác minh thật.', noteEn: 'Configure free-tier SMTP/Resend for live verification emails.' },
] as const;
