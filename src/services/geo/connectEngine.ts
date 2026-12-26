import type { ConnectSyncEvent } from '../../types/geo';

export interface ConnectApiContract {
  version: 'v1';
  method: 'GET' | 'POST';
  path: string;
  purpose: string;
  exposesClinicalRecords: false;
  authScope: string;
}

/**
 * DENHUB CONNECT Engine — Versioned integration gateway contracts & sync event processor.
 * Strictly blocks exposure of private patient records on public discovery APIs.
 */
export const CONNECT_API_CONTRACTS: ConnectApiContract[] = [
  { version: 'v1', method: 'GET', path: '/api/v1/discovery/clinics', purpose: 'Đồng bộ hồ sơ phòng khám công khai & tọa độ đã xác minh', exposesClinicalRecords: false, authScope: 'public:read' },
  { version: 'v1', method: 'GET', path: '/api/v1/discovery/branches', purpose: 'Đồng bộ chi nhánh, giờ mở cửa & tiện ích', exposesClinicalRecords: false, authScope: 'public:read' },
  { version: 'v1', method: 'GET', path: '/api/v1/discovery/practitioners', purpose: 'Đồng bộ địa điểm hành nghề bác sĩ công khai', exposesClinicalRecords: false, authScope: 'public:read' },
  { version: 'v1', method: 'GET', path: '/api/v1/discovery/services', purpose: 'Đồng bộ danh mục dịch vụ & khoảng giá tham khảo', exposesClinicalRecords: false, authScope: 'public:read' },
  { version: 'v1', method: 'GET', path: '/api/v1/discovery/availability', purpose: 'Đồng bộ khung giờ trống thời gian thực từ DentalAvailabilityService', exposesClinicalRecords: false, authScope: 'public:read' },
  { version: 'v1', method: 'POST', path: '/api/v1/connect/bookings', purpose: 'Tiếp nhận sự kiện đặt lịch có idempotency key', exposesClinicalRecords: false, authScope: 'booking:write' },
  { version: 'v1', method: 'GET', path: '/api/v1/connect/labs', purpose: 'Danh bạ dịch vụ Labo đối tác', exposesClinicalRecords: false, authScope: 'partner:read' },
  { version: 'v1', method: 'GET', path: '/api/v1/connect/suppliers', purpose: 'Danh bạ nhà cung cấp thiết bị & vật tư', exposesClinicalRecords: false, authScope: 'partner:read' },
  { version: 'v1', method: 'POST', path: '/api/v1/connect/referrals', purpose: 'Chuyển tuyến bệnh nhân có xác nhận đồng thuận', exposesClinicalRecords: false, authScope: 'referral:authorized' },
];

export const INITIAL_CONNECT_EVENTS: ConnectSyncEvent[] = [
  {
    id: 'ce-001',
    version: 'v1',
    topic: 'clinic.profile.updated',
    externalId: 'EXT-ORG-01',
    idempotencyKey: 'SYNC-20261226-001',
    status: 'synced',
    attempts: 1,
    payloadSummary: 'Đồng bộ hồ sơ công khai Oris Dental — Chi nhánh Quận 1 (Demo)',
    timestamp: '2026-12-26 08:12:04',
    consentVerified: true,
  },
  {
    id: 'ce-002',
    version: 'v1',
    topic: 'availability.slot.changed',
    externalId: 'EXT-BR-01',
    idempotencyKey: 'SYNC-20261226-002',
    status: 'synced',
    attempts: 1,
    payloadSummary: 'Cập nhật khung giờ trống 26/12 từ DentalAvailabilityService',
    timestamp: '2026-12-26 08:30:11',
    consentVerified: true,
  },
  {
    id: 'ce-003',
    version: 'v1',
    topic: 'branch.location.updated',
    externalId: 'EXT-BR-14',
    idempotencyKey: 'SYNC-20261226-003',
    status: 'conflict',
    attempts: 2,
    payloadSummary: 'Xung đột tọa độ chờ quản trị viên phê duyệt trước khi công khai',
    timestamp: '2026-12-26 09:04:45',
    consentVerified: true,
  },
  {
    id: 'ce-004',
    version: 'v1',
    topic: 'lab.directory.synced',
    externalId: 'EXT-LAB-01',
    idempotencyKey: 'SYNC-20261226-004',
    status: 'synced',
    attempts: 1,
    payloadSummary: 'Đồng bộ danh mục dịch vụ 30 xưởng Labo mẫu (không kèm PII)',
    timestamp: '2026-12-26 09:15:00',
    consentVerified: true,
  },
  {
    id: 'ce-005',
    version: 'v1',
    topic: 'referral.authorized',
    externalId: 'EXT-REF-009',
    idempotencyKey: 'SYNC-20261226-005',
    status: 'retrying',
    attempts: 2,
    payloadSummary: 'Chờ retry webhook chuyển tuyến chuyên khoa Implant',
    timestamp: '2026-12-26 09:42:18',
    consentVerified: true,
  },
];

export function retryConnectEvent(ev: ConnectSyncEvent): ConnectSyncEvent {
  return {
    ...ev,
    status: 'synced',
    attempts: ev.attempts + 1,
    timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
  };
}
