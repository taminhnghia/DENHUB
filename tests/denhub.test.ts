import assert from 'node:assert/strict';
import { buildDeterministicDataset } from '../src/data/seedData';
import { hasPermission, canAccessClinicalRecords, canAccessTenant, ROLE_DEFINITIONS } from '../src/services/authz';
import { calcInvoiceTotals, createIdempotencyKey, sanitizeNotificationText } from '../src/services/adapters';
import { DentalAvailabilityService } from '../src/services/geo/availabilityService';

let passed = 0;
let failed = 0;

function test(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`PASS  ${name}`);
  } catch (err) {
    failed++;
    console.error(`FAIL  ${name}:`, err instanceof Error ? err.message : err);
  }
}

// 1. Seed Master Data Counts & Idempotency (SMP05 Section 13)
const ds1 = buildDeterministicDataset();
const ds2 = buildDeterministicDataset();

test('Seed idempotency: repeated runs produce identical org/branch/patient IDs', () => {
  assert.equal(ds1.organizations.length, ds2.organizations.length);
  assert.equal(ds1.patients[0].code, ds2.patients[0].code);
  assert.equal(ds1.patients[999].fullName, ds2.patients[999].fullName);
  assert.equal(ds1.appointments[15].date, ds2.appointments[15].date);
});

test('Seed SMP05 exact targets: 30 orgs, 60 branches, 150 doctors, 1000 patients, 2000 appointments, 500 plans, 200 services, 500 supplies, 30 suppliers, 20 labs, 50 courses', () => {
  assert.equal(ds1.organizations.length, 30);
  assert.equal(ds1.branches.length, 60);
  assert.equal(ds1.practitioners.length, 150);
  assert.equal(ds1.patients.length, 1000);
  assert.equal(ds1.appointments.length, 2000);
  assert.equal(ds1.treatmentPlans.length, 500);
  assert.equal(ds1.services.length, 200);
  assert.equal(ds1.marketplaceProducts.length, 500);
  assert.equal(ds1.suppliers.length, 30);
  assert.equal(ds1.labs.length, 20);
  assert.equal(ds1.courses.length, 50);
});

test('Seed relational integrity: all appointments link to valid branch, org, patient, doctor, service', () => {
  const orgIds = new Set(ds1.organizations.map((o) => o.id));
  const brIds = new Set(ds1.branches.map((b) => b.id));
  const ptIds = new Set(ds1.patients.map((p) => p.id));
  const drIds = new Set(ds1.practitioners.map((d) => d.id));
  const srvIds = new Set(ds1.services.map((s) => s.id));
  for (const a of ds1.appointments) {
    assert.ok(orgIds.has(a.organizationId), `Missing org ${a.organizationId}`);
    assert.ok(brIds.has(a.branchId), `Missing branch ${a.branchId}`);
    assert.ok(ptIds.has(a.patientId), `Missing patient ${a.patientId}`);
    assert.ok(drIds.has(a.practitionerId), `Missing doctor ${a.practitionerId}`);
    assert.ok(srvIds.has(a.serviceId), `Missing service ${a.serviceId}`);
  }
});

// 2. RBAC & Multi-tenant Isolation Tests (SMP05 Section 10 & 17)
test('RBAC: lab_technician cannot read full EHR or sign clinical records', () => {
  assert.equal(hasPermission('lab_technician', 'ehr:read'), false);
  assert.equal(hasPermission('lab_technician', 'ehr:sign'), false);
  assert.equal(canAccessClinicalRecords('lab_technician'), false);
  assert.equal(hasPermission('lab_technician', 'lab:read_min_pii'), true);
});

test('RBAC: guest and supplier cannot read clinical records', () => {
  assert.equal(canAccessClinicalRecords('guest'), false);
  assert.equal(canAccessClinicalRecords('supplier'), false);
  assert.equal(hasPermission('dentist', 'ehr:sign'), true);
  assert.equal(hasPermission('accountant', 'finance:read'), true);
  assert.equal(ROLE_DEFINITIONS.length >= 25, true);
});

test('Tenant isolation: clinic_manager scoped to own organization, platform_admin global', () => {
  assert.equal(canAccessTenant('org-01', 'clinic_manager', 'org-01'), true);
  assert.equal(canAccessTenant('org-01', 'clinic_manager', 'org-02'), false);
  assert.equal(canAccessTenant(null, 'clinic_manager', 'org-01'), false);
  assert.equal(canAccessTenant(null, 'platform_admin', 'org-02'), true);
  assert.equal(canAccessTenant(null, 'super_admin', 'org-30'), true);
});

// 3. Privacy & PII Masking Guards
test('Privacy: Lab orders contain only BN-* internal code and never full patient names', () => {
  const realNames = new Set(ds1.patients.map((p) => p.fullName));
  for (const lo of ds1.labOrders) {
    assert.match(lo.patientCode, /^BN-\d+$/);
    assert.equal(realNames.has(lo.patientCode), false);
  }
});

test('Privacy: sanitizeNotificationText redacts ICD-10 and sensitive clinical keywords', () => {
  const cleaned = sanitizeNotificationText('Mã K02.1 dị ứng: Penicillin rất nặng. Vui lòng tái khám.');
  assert.equal(cleaned.includes('K02.1'), false);
  assert.equal(cleaned.includes('Penicillin'), false);
});

// 4. Financial & Idempotency Unit Tests
test('Finance: calcInvoiceTotals handles integer VND safely and clamps discount', () => {
  const res = calcInvoiceTotals(1000000, 150000, 8);
  assert.equal(res.subtotalVnd, 1000000);
  assert.equal(res.discountVnd, 150000);
  assert.equal(res.taxVnd, 68000);
  assert.equal(res.totalVnd, 918000);

  const clamped = calcInvoiceTotals(500000, 999999, 0);
  assert.equal(clamped.discountVnd, 500000);
  assert.equal(clamped.totalVnd, 0);
});

test('Payments: idempotency keys are unique and prefixed', () => {
  const k1 = createIdempotencyKey('PAY');
  const k2 = createIdempotencyKey('PAY');
  assert.ok(k1.startsWith('PAY-'));
  assert.notEqual(k1, k2);
});

// 5. Booking Conflict Engine Integration Tests
test('Booking engine: excludes cancelled/rescheduled from conflicts and counts open slots', () => {
  const baseApt = {
    id: 't1',
    organizationId: 'org-01',
    branchId: 'br-01',
    patientId: 'pt-0001',
    practitionerId: 'dr-001',
    chairId: 'ch-br-01-1',
    serviceId: 'srv-01',
    date: '2026-12-30',
    startTime: '09:30',
    durationMin: 40,
    status: 'confirmed' as const,
    source: 'consumer_portal' as const,
    notes: '',
    createdAt: '2026-12-26',
  };
  const conflictRes = DentalAvailabilityService.hasSlotConflict(
    [baseApt],
    { practitionerId: 'dr-001', chairId: 'ch-br-01-2', date: '2026-12-30', startTime: '09:30' },
  );
  assert.equal(conflictRes, true);

  const chairConflictRes = DentalAvailabilityService.hasSlotConflict(
    [baseApt],
    { practitionerId: 'dr-002', chairId: 'ch-br-01-1', date: '2026-12-30', startTime: '09:30' },
  );
  assert.equal(chairConflictRes, true);

  const cancelledRes = DentalAvailabilityService.hasSlotConflict(
    [{ ...baseApt, status: 'cancelled' }],
    { practitionerId: 'dr-001', chairId: 'ch-br-01-1', date: '2026-12-30', startTime: '09:30' },
  );
  assert.equal(cancelledRes, false);

  const rescheduledRes = DentalAvailabilityService.hasSlotConflict(
    [{ ...baseApt, status: 'rescheduled' }],
    { practitionerId: 'dr-001', chairId: 'ch-br-01-1', date: '2026-12-30', startTime: '09:30' },
  );
  assert.equal(rescheduledRes, false);

  const openCount = DentalAvailabilityService.getAvailableCount([baseApt], 'br-01', '2026-12-30');
  assert.equal(openCount, 8);
});

// 6. Academy Compliance Test (SMP05 Section 08)
test('Academy compliance: platform courses never falsely claim official accreditation', () => {
  assert.ok(ds1.courses.every((c) => c.accredited === false));
});

console.log(`\nSummary: ${passed} PASS, ${failed} FAIL`);
if (failed > 0) process.exit(1);
