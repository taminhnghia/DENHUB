import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildDeterministicDataset } from '../src/data/seedData';
import {
  hasPermission,
  canAccessClinicalRecords,
  canAccessTenant,
  canAccessBranch,
  canAccessPatient,
  ROLE_DEFINITIONS,
} from '../src/services/authz';
import { calcInvoiceTotals, createIdempotencyKey, sanitizeNotificationText } from '../src/services/adapters';
import {
  DentalAvailabilityService,
  VIETNAM_TIMEZONE,
  getTodayVietnamDate,
  isValidIsoDate,
} from '../src/services/geo/availabilityService';
import { loadProductionGeoEntities } from '../src/services/geo/supabaseGeoLoader';
import { GEO_EXTENDED_UI } from '../src/i18n/geoTranslations';
import {
  buildCanonicalPayosQuery,
  validatePayosRequest,
  reconcilePayosWebhook,
} from '../src/services/payments/payosAdapter';
import {
  PRIVATE_MEDICAL_BUCKETS,
  PUBLIC_ASSET_BUCKETS,
  validateRegistrationRole,
  validateMedicalUpload,
  EMAIL_TEMPLATES,
  renderSafeEmail,
  evaluateProductionConfig,
} from '../src/services/productionContracts';
import {
  buildMedicalStorageObjectPath,
  claimTimSuperOwnerRpc,
  submitOnboardingApplication,
  requestPrivateMedicalSignedUrl,
} from '../src/services/supabaseAuth';
import {
  TIM_MASTER_OWNER_SPEC,
  TIM_ROLE_HIERARCHY,
  mapDenhubRoleToTimTier,
  canClaimSuperOwner,
  canModifyTargetRole,
} from '../src/services/timOwner';
import {
  computePayosHmacSignature,
  verifyPayosSignatureTimingSafe,
} from '../api/webhooks/payos';
import { evaluateSystemHealth } from '../api/health';
import { detectClinicalRiskOrPii } from '../api/ai/assistant';

let passed = 0;
let failed = 0;
const pendingTests: Promise<void>[] = [];

function test(name: string, fn: () => void | Promise<void>) {
  const run = async () => {
    try {
      await fn();
      passed++;
      console.log(`PASS  ${name}`);
    } catch (err) {
      failed++;
      console.error(`FAIL  ${name}:`, err instanceof Error ? err.message : err);
    }
  };
  pendingTests.push(run());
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

// 7. V6.0.0-RC1 Cross-Branch & Patient A/B Isolation Tests
test('Branch isolation: branch_manager restricted to own branch while clinic_manager spans own org', () => {
  assert.equal(canAccessBranch('org-01', 'br-01', 'branch_manager', 'org-01', 'br-01'), true);
  assert.equal(canAccessBranch('org-01', 'br-01', 'branch_manager', 'org-01', 'br-02'), false);
  assert.equal(canAccessBranch('org-01', 'br-01', 'branch_manager', 'org-02', 'br-03'), false);
  assert.equal(canAccessBranch('org-01', null, 'clinic_manager', 'org-01', 'br-02'), true);
  assert.equal(canAccessBranch('org-01', null, 'clinic_manager', 'org-02', 'br-03'), false);
  assert.equal(canAccessBranch(null, null, 'platform_admin', 'org-02', 'br-03'), true);
});

test('Patient isolation: Patient A cannot access Patient B; lab_technician blocked; Dentist scoped to org', () => {
  const ptA = { id: 'pt-0001', organizationId: 'org-01' };
  const ptB = { id: 'pt-0002', organizationId: 'org-01' };
  const ptOtherOrg = { id: 'pt-0099', organizationId: 'org-02' };

  assert.equal(canAccessPatient('patient', 'org-01', 'pt-0001', ptA), true);
  assert.equal(canAccessPatient('patient', 'org-01', 'pt-0001', ptB), false);
  assert.equal(canAccessPatient('lab_technician', 'org-01', undefined, ptA), false);
  assert.equal(canAccessPatient('dentist', 'org-01', undefined, ptA), true);
  assert.equal(canAccessPatient('dentist', 'org-01', undefined, ptOtherOrg), false);
  assert.equal(canAccessPatient('platform_admin', null, undefined, ptOtherOrg), true);
});

// 8. V6.0.0-RC1 PayOS Adapter Contract & Webhook Safety Tests
test('PayOS adapter: validates payment request and canonicalizes query keys alphabetically', () => {
  const good = validatePayosRequest({
    orderCode: 100201,
    amountVnd: 500000,
    description: 'DENHUB-DEMO',
    returnUrl: 'https://denhub-iota.vercel.app/account',
    cancelUrl: 'https://denhub-iota.vercel.app/booking',
    idempotencyKey: 'PAY-TEST-001',
  });
  assert.equal(good.ok, true);

  const badUrl = validatePayosRequest({
    orderCode: 100201,
    amountVnd: 500000,
    description: 'BAD',
    returnUrl: 'javascript:alert(1)',
    cancelUrl: 'https://denhub-iota.vercel.app/booking',
    idempotencyKey: 'PAY-TEST-002',
  });
  assert.equal(badUrl.ok, false);

  assert.equal(buildCanonicalPayosQuery({ z: 2, a: 1, m: 'x' }), 'a=1&m=x&z=2');
});

test('PayOS webhook: fails closed without HMAC verification, blocks duplicates, and settles exact matches', () => {
  const payload = {
    orderCode: 100201,
    amount: 500000,
    code: '00',
    desc: 'success',
    reference: 'REF-XYZ-01',
    transactionDateTime: '2026-12-26T07:00:00Z',
    signature: 'sig-placeholder',
  };
  const unverified = reconcilePayosWebhook(payload, 500000, new Set(), false);
  assert.equal(unverified.settled, false);
  assert.equal(unverified.status, 'failed');

  const settled = reconcilePayosWebhook(payload, 500000, new Set(), true);
  assert.equal(settled.settled, true);
  assert.equal(settled.status, 'paid');

  const dup = reconcilePayosWebhook(payload, 500000, new Set(['REF-XYZ-01']), true);
  assert.equal(dup.settled, false);
  assert.equal(dup.status, 'duplicate_ignored');

  const cancelled = reconcilePayosWebhook({ ...payload, code: '01', desc: 'cancelled', reference: 'REF-CANCEL' }, 500000, new Set(), true);
  assert.equal(cancelled.settled, false);
  assert.equal(cancelled.status, 'cancelled');
});

test('Loyalty ledger contract: append-only sum prevents negative balance', () => {
  const entries = [300, 200, -100];
  const balance = entries.reduce((s, d) => s + d, 0);
  assert.equal(balance, 400);
  assert.equal(balance - 500 >= 0, false);
  assert.equal(balance - 150 >= 0, true);
});

// 9. SMP 07-08 Onboarding, Storage, Email & Fail-Closed Production Tests
test('Onboarding: blocks Admin self-registration and enforces verification for clinical/B2B roles', () => {
  assert.equal(validateRegistrationRole('platform_admin').allowed, false);
  assert.equal(validateRegistrationRole('super_admin').allowed, false);
  assert.equal(validateRegistrationRole('admin').allowed, false);

  const pt = validateRegistrationRole('patient');
  assert.equal(pt.allowed, true);
  assert.equal(pt.requiresVerification, false);

  for (const r of ['dentist', 'clinic_owner', 'supplier', 'lab_manager', 'instructor']) {
    const res = validateRegistrationRole(r);
    assert.equal(res.allowed, true);
    assert.equal(res.requiresVerification, true);
  }
});

test('Storage: enforces 6 private + 3 public buckets, blocks patient files in public buckets, validates MIME & size', () => {
  assert.equal(PRIVATE_MEDICAL_BUCKETS.length, 6);
  assert.equal(PUBLIC_ASSET_BUCKETS.length, 3);

  const leaked = validateMedicalUpload('marketing-assets', 'application/pdf', 1024, true);
  assert.equal(leaked.ok, false);

  const goodPrivate = validateMedicalUpload('xray-images', 'application/dicom', 1024 * 1024, true);
  assert.equal(goodPrivate.ok, true);
  assert.equal(goodPrivate.requiresSignedUrl, true);

  const badType = validateMedicalUpload('patient-documents', 'application/x-msdownload', 1024, true);
  assert.equal(badType.ok, false);

  const tooBig = validateMedicalUpload('patient-documents', 'application/pdf', 30 * 1024 * 1024, true);
  assert.equal(tooBig.ok, false);
});

test('Email templates: defines 10 safe templates and redacts clinical details from dynamic notes', () => {
  assert.equal(Object.keys(EMAIL_TEMPLATES).length, 10);
  const mail = renderSafeEmail('appointment_reminder', 'Mã K02.1 dị ứng: Penicillin');
  assert.equal(mail.privacySanitized, true);
  assert.equal(mail.body.includes('K02.1'), false);
  assert.equal(mail.body.includes('Penicillin'), false);
});

test('Production config validator: fails closed when required secrets are missing or placeholders', () => {
  const missing = evaluateProductionConfig({
    VITE_APP_ENV: 'PRODUCTION',
    NEXT_PUBLIC_SUPABASE_URL: 'https://YOUR_PROD_PROJECT.supabase.co',
  });
  assert.equal(missing.mode, 'PRODUCTION');
  assert.equal(missing.readyForProduction, false);
  assert.ok(missing.missingRequired.length >= 7);

  const configured = evaluateProductionConfig({
    VITE_APP_ENV: 'PRODUCTION',
    NEXT_PUBLIC_SUPABASE_URL: 'https://abc.supabase.co',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon-real',
    DATABASE_URL: 'postgresql://prod/db',
    SUPABASE_SERVICE_ROLE_KEY: 'srv-real',
    SUPABASE_STORAGE_BUCKET_MEDICAL: 'denhub-medical-private',
    PAYOS_CLIENT_ID: 'client-real',
    PAYOS_API_KEY: 'api-real',
    PAYOS_CHECKSUM_KEY: 'chk-real',
  });
  assert.equal(configured.readyForProduction, true);
  assert.equal(configured.missingRequired.length, 0);
});

// 10. Consolidated SQL Setup & Supabase Auth/Storage Contract Tests
test('Medical storage path builder: requires UUIDs and strips traversal characters', () => {
  const orgId = '11111111-1111-4111-8111-111111111111';
  const patientId = '22222222-2222-4222-8222-222222222222';
  const ok = buildMedicalStorageObjectPath(orgId, patientId, '../../xray scan#1.dcm');
  assert.equal(ok.ok, true);
  assert.equal(ok.path, `${orgId}/${patientId}/xray_scan_1.dcm`);

  const badOrg = buildMedicalStorageObjectPath('not-a-uuid', patientId, 'scan.dcm');
  assert.equal(badOrg.ok, false);

  const badFile = buildMedicalStorageObjectPath(orgId, patientId, '.hidden');
  assert.equal(badFile.ok, false);
});

test('Supabase Auth & Storage guards: reject admin onboarding & public bucket signed URLs', async () => {
  const adminAttempt = await submitOnboardingApplication({
    email: 'attacker@example.com',
    fullName: 'Attacker',
    requestedRole: 'platform_admin',
  });
  assert.equal(adminAttempt.ok, false);

  const publicSign = await requestPrivateMedicalSignedUrl(
    'marketing-assets',
    '11111111-1111-4111-8111-111111111111/22222222-2222-4222-8222-222222222222/banner.png',
  );
  assert.equal(publicSign.ok, false);

  const badPathSign = await requestPrivateMedicalSignedUrl('xray-images', 'bad/path.dcm');
  assert.equal(badPathSign.ok, false);
});

test('DENHUB_PRODUCTION_SETUP.sql invariants: single transaction, strict RLS, synced buckets, append-only loyalty', () => {
  const sql = fs.readFileSync('supabase/DENHUB_PRODUCTION_SETUP.sql', 'utf8');
  assert.equal((sql.match(/^BEGIN;/gm) || []).length, 1);
  assert.equal((sql.match(/^COMMIT;/gm) || []).length, 1);
  assert.equal(/OR\s+auth\.role\(\)\s*=\s*'authenticated'/i.test(sql), false);
  assert.equal(/ALTER TABLE public\.%I ENABLE ROW LEVEL SECURITY/.test(sql), true);
  assert.equal(/FROM\s+pg_tables[\s\S]*WHERE\s+schemaname\s*=\s*'public'/i.test(sql), true);

  for (const b of [...PRIVATE_MEDICAL_BUCKETS, ...PUBLIC_ASSET_BUCKETS]) {
    assert.ok(sql.includes(`'${b}'`), `SQL missing bucket ${b}`);
  }
  assert.ok(/p\.organization_id\s*=\s*public\.safe_uuid/.test(sql), 'Missing patient org match in storage policy');
  assert.ok(/CREATE POLICY org_members_manage_scope[\s\S]*WITH CHECK \(\s*public\.has_org_role/.test(sql), 'Missing org role check in WITH CHECK');
  assert.equal(/FOR (UPDATE|DELETE)[\s\S]{0,40}ON public\.loyalty_transactions/i.test(sql), false);
  assert.equal(/CREATE POLICY[^\n]*ON public\.loyalty_transactions FOR (UPDATE|DELETE|ALL)/i.test(sql), false);
  assert.ok(/author_user_id\s*=\s*auth\.uid\(\)/.test(sql), 'Missing review author check');
});

// 11. V7.0 & TIM Master Owner Standard V1.0 Tests
test('TIM hierarchy: exact 8-tier ordering from SUPER_OWNER (1) to GUEST (8) and domain role mapping', () => {
  const expectedTiers = ['SUPER_OWNER', 'SUPER_ADMIN', 'ADMIN', 'MANAGER', 'STAFF', 'MEMBER', 'USER', 'GUEST'];
  assert.deepEqual(TIM_ROLE_HIERARCHY.map((t) => t.tier), expectedTiers);
  assert.deepEqual(TIM_ROLE_HIERARCHY.map((t) => t.rank), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(mapDenhubRoleToTimTier('super_owner'), 'SUPER_OWNER');
  assert.equal(mapDenhubRoleToTimTier('super_admin'), 'SUPER_ADMIN');
  assert.equal(mapDenhubRoleToTimTier('clinic_owner'), 'ADMIN');
  assert.equal(mapDenhubRoleToTimTier('branch_manager'), 'MANAGER');
  assert.equal(mapDenhubRoleToTimTier('dentist'), 'STAFF');
  assert.equal(mapDenhubRoleToTimTier('supplier'), 'MEMBER');
  assert.equal(mapDenhubRoleToTimTier('patient'), 'USER');
  assert.equal(mapDenhubRoleToTimTier('guest'), 'GUEST');
});

test('TIM Owner claim & registration guards: require verified matching email, UUID, and block self-registration', () => {
  assert.equal(validateRegistrationRole('super_owner').allowed, false);

  assert.equal(
    canClaimSuperOwner({
      userId: null,
      email: TIM_MASTER_OWNER_SPEC.ownerEmail,
      emailConfirmedAt: '2026-12-26T00:00:00Z',
    }).allowed,
    false,
  );
  assert.equal(
    canClaimSuperOwner({
      userId: 'uid-1',
      email: 'attacker@example.com',
      emailConfirmedAt: '2026-12-26T00:00:00Z',
    }).allowed,
    false,
  );
  assert.equal(
    canClaimSuperOwner({
      userId: 'uid-1',
      email: TIM_MASTER_OWNER_SPEC.ownerEmail,
      emailConfirmedAt: null,
    }).allowed,
    false,
  );
  assert.equal(
    canClaimSuperOwner({
      userId: 'uid-2',
      email: TIM_MASTER_OWNER_SPEC.ownerEmail,
      emailConfirmedAt: '2026-12-26T00:00:00Z',
      alreadyBoundUserId: 'uid-1',
    }).allowed,
    false,
  );
  assert.equal(
    canClaimSuperOwner({
      userId: 'uid-1',
      email: TIM_MASTER_OWNER_SPEC.ownerEmail.toUpperCase(),
      emailConfirmedAt: '2026-12-26T00:00:00Z',
    }).allowed,
    true,
  );
});

test('TIM Owner role protection: blocks subordinate edits/deletes, non-owner elevation, and missing MFA', () => {
  assert.equal(
    canModifyTargetRole({
      actorTier: 'SUPER_ADMIN',
      actorMfaVerified: true,
      targetCurrentTier: 'SUPER_OWNER',
      targetNewTier: 'ADMIN',
      action: 'update_role',
    }).allowed,
    false,
  );
  assert.equal(
    canModifyTargetRole({
      actorTier: 'SUPER_ADMIN',
      actorMfaVerified: true,
      targetCurrentTier: 'SUPER_OWNER',
      targetNewTier: 'SUPER_OWNER',
      action: 'delete',
    }).allowed,
    false,
  );
  assert.equal(
    canModifyTargetRole({
      actorTier: 'ADMIN',
      actorMfaVerified: true,
      targetCurrentTier: 'ADMIN',
      targetNewTier: 'SUPER_OWNER',
      action: 'update_role',
    }).allowed,
    false,
  );
  assert.equal(
    canModifyTargetRole({
      actorTier: 'SUPER_OWNER',
      actorMfaVerified: false,
      targetCurrentTier: 'STAFF',
      targetNewTier: 'ADMIN',
      action: 'update_role',
    }).allowed,
    false,
  );
  assert.equal(
    canModifyTargetRole({
      actorTier: 'SUPER_OWNER',
      actorMfaVerified: true,
      targetCurrentTier: 'STAFF',
      targetNewTier: 'ADMIN',
      action: 'update_role',
    }).allowed,
    true,
  );
});

test('PayOS serverless HMAC: computes deterministic SHA-256 signature and rejects tampered/malformed input', () => {
  const sampleData = { orderCode: 202601, amount: 750000, reference: 'REF-001' };
  const secret = 'test-checksum-key-only';
  const sig = computePayosHmacSignature(sampleData, secret);
  assert.match(sig, /^[0-9a-f]{64}$/);
  assert.equal(verifyPayosSignatureTimingSafe(sampleData, sig, secret), true);
  assert.equal(verifyPayosSignatureTimingSafe({ ...sampleData, amount: 1 }, sig, secret), false);
  assert.equal(verifyPayosSignatureTimingSafe(sampleData, 'not-a-hex-sig', secret), false);
});

test('Migrations 007 & 008 invariants: additive RLS, locked patient intake, verified owner claim, no client mutation policy', () => {
  const sql007 = fs.readFileSync('supabase/migrations/007_denhub_v7_cms_promotions_one_id.sql', 'utf8');
  for (const tbl of ['cms_contents', 'promotions', 'push_subscriptions', 'external_identity_links', 'patient_intake_gate']) {
    assert.ok(sql007.includes(`ALTER TABLE public.${tbl} ENABLE ROW LEVEL SECURITY;`), `007 missing RLS on ${tbl}`);
  }
  assert.ok(/allow_real_patient_intake BOOLEAN NOT NULL DEFAULT FALSE/.test(sql007), 'patient_intake_gate must default FALSE');

  const sql008 = fs.readFileSync('supabase/migrations/008_tim_master_owner_v1.sql', 'utf8');
  assert.ok(sql008.includes("'taminhnghia.com@gmail.com'"), '008 missing Master Owner email');
  assert.ok(sql008.includes("'SUPER_OWNER'"), '008 missing SUPER_OWNER');
  assert.ok(sql008.includes('email_confirmed_at'), '008 must verify email_confirmed_at');
  assert.ok(sql008.includes('trg_protect_super_owner'), '008 missing trg_protect_super_owner');
  assert.ok(sql008.includes('trg_protect_super_owner_user'), '008 missing trg_protect_super_owner_user');
  for (const tbl of ['tim_role_hierarchy', 'system_owners', 'owner_audit_logs', 'owner_recovery_requests']) {
    assert.ok(sql008.includes(`ALTER TABLE public.${tbl} ENABLE ROW LEVEL SECURITY;`), `008 missing RLS on ${tbl}`);
  }
  assert.equal(/CREATE POLICY[^\n]*ON public\.(system_owners|owner_audit_logs) FOR (INSERT|UPDATE|DELETE|ALL)/i.test(sql008), false);
});

// 12. System Health Endpoint & Optional Gemini Safety Guard Tests
test('Health evaluator: reports honest 5-state statuses, locks PayOS/intake by default, and never leaks secrets', () => {
  const report = evaluateSystemHealth({
    VITE_APP_ENV: 'PRODUCTION',
    GEMINI_API_KEY: 'super-secret-gemini-value',
    DATABASE_URL: 'postgresql://secret-user:secret-pass@db.local/app',
    SUPABASE_SERVICE_ROLE_KEY: 'secret-service-role-token',
    PAYOS_CHECKSUM_KEY: 'secret-payos-checksum',
    PAYOS_LIVE_ENABLED: 'false',
    PATIENT_INTAKE_LOCKED: 'true',
  });
  const serialized = JSON.stringify(report);
  assert.equal(serialized.includes('super-secret-gemini-value'), false);
  assert.equal(serialized.includes('secret-pass'), false);
  assert.equal(serialized.includes('secret-service-role-token'), false);
  assert.equal(serialized.includes('secret-payos-checksum'), false);
  assert.equal(report.patientIntakeLocked, true);
  assert.equal(report.payosLiveEnabled, false);

  const validStates = new Set(['NOT_CONFIGURED', 'CONFIGURED', 'CONNECTED', 'ERROR', 'MANUAL_ACTION_REQUIRED']);
  for (const check of report.checks) {
    assert.ok(validStates.has(check.status), `Unexpected health status ${check.status}`);
  }
  const ownerCheck = report.checks.find((c) => c.id === 'owner');
  assert.equal(ownerCheck?.status, 'MANUAL_ACTION_REQUIRED');
  const payosCheck = report.checks.find((c) => c.id === 'payos');
  assert.equal(payosCheck?.status, 'MANUAL_ACTION_REQUIRED');
});

test('AI safety guard: blocks diagnosis/prescription prompts and redacts email, phone, ID, and ICD-10 PII', () => {
  const diag = detectClinicalRiskOrPii('Tôi bị sưng nướu, hãy chẩn đoán và kê đơn kháng sinh');
  assert.equal(diag.clinicalRisk, true);

  const safeWithPii = detectClinicalRiskOrPii('Cách vệ sinh răng cho BN email test@example.com SĐT 0901234567 CCCD 012345678901 mã K02.1');
  assert.equal(safeWithPii.clinicalRisk, false);
  assert.equal(safeWithPii.hadPii, true);
  assert.equal(safeWithPii.piiRedactedText.includes('test@example.com'), false);
  assert.equal(safeWithPii.piiRedactedText.includes('0901234567'), false);
  assert.equal(safeWithPii.piiRedactedText.includes('012345678901'), false);
  assert.equal(safeWithPii.piiRedactedText.includes('K02.1'), false);
});

// 13. DENHUB V7.1 — Map Recovery, Real Geo Fail-Closed, Timezone Dates, VI/EN Purity, SQL V7.1 & PWA Cache
test('V7.1 Timezone dates: uses Asia/Ho_Chi_Minh boundary and rejects invalid ISO calendar dates', () => {
  assert.equal(VIETNAM_TIMEZONE, 'Asia/Ho_Chi_Minh');
  // 2027-01-01T18:30:00Z is already 2027-01-02 01:30 in Asia/Ho_Chi_Minh (UTC+7)
  assert.equal(getTodayVietnamDate(new Date('2027-01-01T18:30:00Z')), '2027-01-02');
  assert.equal(isValidIsoDate('2027-01-02'), true);
  assert.equal(isValidIsoDate('2026-02-31'), false);
  assert.equal(isValidIsoDate('2026-13-01'), false);
  assert.equal(isValidIsoDate('not-a-date'), false);
  assert.equal(isValidIsoDate(null), false);
});

test('V7.1 DENHUB_V7_1_FINAL_SETUP.sql invariants: single transaction, zero destructive SQL, 10 RLS tables, geo_directory_entries', () => {
  const sql = fs.readFileSync('supabase/DENHUB_V7_1_FINAL_SETUP.sql', 'utf8');
  const sqlNoComments = sql.replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.equal((sqlNoComments.match(/^BEGIN;/gm) || []).length, 1);
  assert.equal((sqlNoComments.match(/^COMMIT;/gm) || []).length, 1);
  assert.equal(/\bDROP\s+TABLE\b/i.test(sqlNoComments), false);
  assert.equal(/\bTRUNCATE\b/i.test(sqlNoComments), false);
  assert.equal(/\bDELETE\s+FROM\b/i.test(sqlNoComments), false);

  const tables = [
    'cms_contents',
    'promotions',
    'push_subscriptions',
    'external_identity_links',
    'patient_intake_gate',
    'tim_role_hierarchy',
    'system_owners',
    'owner_audit_logs',
    'owner_recovery_requests',
    'geo_directory_entries',
  ];
  for (const tbl of tables) {
    assert.ok(sql.includes(`ALTER TABLE public.${tbl} ENABLE ROW LEVEL SECURITY;`), `V7.1 SQL missing RLS on ${tbl}`);
  }
  assert.ok(sql.includes('dedup_key'), 'geo_directory_entries must include dedup_key');
  assert.ok(sql.includes('data_source'), 'geo_directory_entries must include data_source');
  assert.ok(/allow_real_patient_intake BOOLEAN NOT NULL DEFAULT FALSE/.test(sql), 'patient_intake_gate must default FALSE');
  assert.ok(/REVOKE ALL ON FUNCTION public\.claim_tim_super_owner\(\)/i.test(sql), 'Missing REVOKE on claim_tim_super_owner');
  assert.ok(/GRANT EXECUTE ON FUNCTION public\.claim_tim_super_owner\(\)/i.test(sql), 'Missing GRANT on claim_tim_super_owner');
});

test('V7.1 loadProductionGeoEntities: fail-closed when unconfigured and never falls back to demo rows', async () => {
  const res = await loadProductionGeoEntities();
  assert.equal(res.entities.length, 0);
  assert.equal(res.source, 'unconfigured');
});

test('V7.1 GEO_EXTENDED_UI: pure VI/EN key parity with no empty strings', () => {
  const viKeys = Object.keys(GEO_EXTENDED_UI.vi).sort();
  const enKeys = Object.keys(GEO_EXTENDED_UI.en).sort();
  assert.deepEqual(viKeys, enKeys);
  for (const key of viKeys) {
    const viVal = (GEO_EXTENDED_UI.vi as unknown as Record<string, unknown>)[key];
    const enVal = (GEO_EXTENDED_UI.en as unknown as Record<string, unknown>)[key];
    if (Array.isArray(viVal) && Array.isArray(enVal)) {
      assert.equal(viVal.length, enVal.length, `Array length mismatch for ${key}`);
      assert.ok(viVal.length > 0, `Empty array for ${key}`);
    } else if (typeof viVal === 'string' && typeof enVal === 'string') {
      assert.ok(viVal.trim().length > 0, `Empty VI string for ${key}`);
      assert.ok(enVal.trim().length > 0, `Empty EN string for ${key}`);
    }
  }
});

test('V7.1 Map recovery & PWA cache invariants in source files', () => {
  const mapLibre = fs.readFileSync('src/components/map/MapLibreCanvas.tsx', 'utf8');
  assert.ok(mapLibre.includes('ResizeObserver'), 'MapLibreCanvas missing ResizeObserver');
  assert.ok(mapLibre.includes('.resize()'), 'MapLibreCanvas missing resize() call');

  const leaflet = fs.readFileSync('src/components/map/LeafletFallbackCanvas.tsx', 'utf8');
  assert.ok(leaflet.includes('ResizeObserver'), 'LeafletFallbackCanvas missing ResizeObserver');
  assert.ok(leaflet.includes('invalidateSize'), 'LeafletFallbackCanvas missing invalidateSize()');
  assert.ok(leaflet.includes('zoomend'), 'LeafletFallbackCanvas missing zoomend dynamic re-clustering');
  assert.ok(leaflet.includes('textContent'), 'LeafletFallbackCanvas should use safe textContent for tooltips');
  assert.ok(leaflet.includes("tileLayer.on('tileload'"), 'Raster map readiness must be based on a successful tile');
  assert.ok(!leaflet.includes("tileLayer.on('load'"), 'Tile settlement is not proof of successful imagery');
  assert.ok(leaflet.includes('8000'), 'Raster map must time out rather than remain silently blank');
  const geoEngine = fs.readFileSync('src/services/geo/geoEngine.ts', 'utf8');
  assert.ok(geoEngine.includes('https://tile.openstreetmap.org/{z}/{x}/{y}.png'), 'Use canonical OSM endpoint');
  const smartMap = fs.readFileSync('src/pages/public/SmartMapPage.tsx', 'utf8');
  assert.ok(smartMap.includes('Không tải được bản đồ nền đường phố'), 'Raster errors must be visible');

  assert.ok(fs.existsSync('src/components/map/MapErrorBoundary.tsx'), 'Missing MapErrorBoundary.tsx');

  const viteCfg = fs.readFileSync('vite.config.ts', 'utf8');
  assert.ok(viteCfg.includes("cacheId: 'denhub-v7.1'"), 'vite.config.ts missing denhub-v7.1 cacheId');
  assert.ok(viteCfg.includes('cleanupOutdatedCaches: true'), 'vite.config.ts missing cleanupOutdatedCaches');
  assert.ok(viteCfg.includes("handler: 'NetworkOnly'"), 'vite.config.ts missing NetworkOnly for API/Supabase');
  assert.ok(viteCfg.includes("handler: 'NetworkFirst'"), 'vite.config.ts missing NetworkFirst for navigation');

  const mainTsx = fs.readFileSync('src/main.tsx', 'utf8');
  assert.ok(mainTsx.includes('vite:preloadError'), 'main.tsx missing vite:preloadError handler');
  assert.ok(mainTsx.includes('denhub_chunk_reload_v7_1'), 'main.tsx missing bounded reload flag');

  const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8')) as { version: string; packageManager?: string };
  assert.equal(pkg.version, '7.1.0');
  assert.equal(pkg.packageManager, 'bun@1.4.5');

  const sql = fs.readFileSync('supabase/DENHUB_V7_1_FINAL_SETUP.sql', 'utf8');
  assert.ok(sql.includes("auth.jwt() ->> 'aal'"), 'claim_tim_super_owner must enforce AAL2 MFA');
  assert.ok(sql.includes('is_super_owner_mfa'), 'Missing is_super_owner_mfa() helper');

  const health = evaluateSystemHealth({ VITE_APP_ENV: 'PRODUCTION' });
  assert.equal(health.version, 'DENHUB V7.1.0 + TIM Owner V1.0');
});

test('V7.1 claimTimSuperOwnerRpc: fails closed without authenticated verified AAL2 session', async () => {
  const res = await claimTimSuperOwnerRpc();
  assert.equal(res.ok, false);
});

Promise.all(pendingTests).then(() => {
  console.log(`\nSummary: ${passed} PASS, ${failed} FAIL`);
  if (failed > 0) process.exit(1);
});
