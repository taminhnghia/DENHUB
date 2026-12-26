import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { buildDeterministicDataset, type DenhubDataset } from '../data/seedData';
import { t, type TranslationKeys } from '../i18n/translations';
import { calcInvoiceTotals, createIdempotencyKey, sanitizeNotificationText } from './adapters';
import { DentalAvailabilityService } from './geo/availabilityService';
import { signOutFromSupabase } from './supabaseAuth';
import type {
  Appointment,
  AppointmentStatus,
  AuditLog,
  BranchTransfer,
  CartItem,
  DemoAccount,
  DomainEvent,
  DomainEventName,
  EnvironmentMode,
  EquipmentItem,
  InsuranceClaim,
  Invoice,
  LabOrder,
  Locale,
  LoyaltyTransaction,
  MarketplaceOrder,
  MarketplaceProduct,
  MedicalRecord,
  MonthlyFinancialPoint,
  NotificationItem,
  Patient,
  PurchaseOrder,
  ReviewItem,
  RoleId,
  SupplierRfq,
  ToothObservation,
  TreatmentPlan,
  CourseItem,
} from '../types/denhub';

export interface ToastItem {
  id: string;
  message: string;
  tone: 'ok' | 'warn' | 'err' | 'info';
}

interface PersistedOverlay {
  locale: Locale;
  envMode: EnvironmentMode;
  activeAccountId: string;
  favorites: string[];
  compareIds: string[];
  customAppointments: Appointment[];
  statusOverrides: Record<string, AppointmentStatus>;
  customPatients: Patient[];
  toothObservations: ToothObservation[];
  medicalRecords: MedicalRecord[];
  planApprovals: Record<string, { approved: boolean; signedAt: string }>;
  customInvoices: Invoice[];
  invoicePayments: Record<string, { paidVnd: number; status: Invoice['status'] }>;
  inventoryLotsQty: Record<string, number>;
  equipmentUpdates: Record<string, Partial<EquipmentItem>>;
  labStageOverrides: Record<string, { stage: LabOrder['stage']; note?: string }>;
  customLabOrders: LabOrder[];
  cart: CartItem[];
  marketplaceOrders: MarketplaceOrder[];
  enrolledCourseIds: Record<string, { progressPct: number; completed: boolean }>;
  appliedJobIds: string[];
  claimUpdates: Record<string, { status: InsuranceClaim['status']; note: string }>;
  leadConsentUpdates: Record<string, boolean>;
  claimedVouchers: string[];
  patientMarketingConsent: boolean;
  dataExportRequestedAt: string | null;
  auditLogs: AuditLog[];
  featureFlags: Record<string, boolean>;
  activeBranchId: string | null;
  rescheduleOverrides: Record<string, { date: string; startTime: string; status: AppointmentStatus }>;
  signedRecordIds: Record<string, { signedBy: string; signedAt: string }>;
  customMedicalRecords: MedicalRecord[];
  customNotifications: NotificationItem[];
  readNotificationIds: string[];
  reviewStatusOverrides: Record<string, ReviewItem['status']>;
  customTransfers: BranchTransfer[];
  transferStatusOverrides: Record<string, BranchTransfer['status']>;
  customDomainEvents: DomainEvent[];
  customProducts: MarketplaceProduct[];
  customCourses: CourseItem[];
  rfqs: SupplierRfq[];
  purchaseOrders: PurchaseOrder[];
  customReviews: ReviewItem[];
  pinnedRoutes: string[];
  loyaltyLedger: LoyaltyTransaction[];
}

const STORAGE_KEY = 'denhub_demo_state_v1';

const defaultOverlay: PersistedOverlay = {
  locale: 'vi',
  envMode: 'DEMO',
  activeAccountId: 'acc-dentist',
  favorites: ['br-01', 'br-03'],
  compareIds: [],
  customAppointments: [],
  statusOverrides: {},
  customPatients: [],
  toothObservations: [],
  medicalRecords: [],
  planApprovals: {},
  customInvoices: [],
  invoicePayments: {},
  inventoryLotsQty: {},
  equipmentUpdates: {},
  labStageOverrides: {},
  customLabOrders: [],
  cart: [],
  marketplaceOrders: [],
  enrolledCourseIds: {},
  appliedJobIds: [],
  claimUpdates: {},
  leadConsentUpdates: {},
  claimedVouchers: [],
  patientMarketingConsent: true,
  dataExportRequestedAt: null,
  auditLogs: [],
  featureFlags: {
    ai_demo_assistant: true,
    marketplace_b2b: true,
    dental_tourism_portal: true,
    family_access_control: true,
    payos_live_webhook: false,
    dicom_diagnostic_mode: false,
  },
  activeBranchId: 'br-01',
  rescheduleOverrides: {},
  signedRecordIds: {},
  customMedicalRecords: [],
  customNotifications: [],
  readNotificationIds: [],
  reviewStatusOverrides: {},
  customTransfers: [],
  transferStatusOverrides: {},
  customDomainEvents: [],
  customProducts: [],
  customCourses: [],
  rfqs: [
    {
      id: 'rfq-seed-01',
      code: 'RFQ-2601',
      productId: 'mp-001',
      productName: 'Đèn quang trùng hợp LED · Mẫu 1',
      supplierId: 'sup-01',
      supplierName: 'MedDent Supplies Việt Nam (Demo)',
      quantity: 5,
      unit: 'máy',
      quotedUnitPriceVnd: 4200000,
      status: 'quoted',
      requester: 'Phạm Minh Tuấn (Demo)',
      createdAt: '2026-12-23',
    },
  ],
  purchaseOrders: [
    {
      id: 'po-seed-01',
      code: 'PO-2601',
      rfqId: 'rfq-seed-01',
      supplierId: 'sup-01',
      supplierName: 'MedDent Supplies Việt Nam (Demo)',
      itemName: 'Composite Nano quang trùng hợp · Lô mới',
      quantity: 20,
      unit: 'ống',
      totalVnd: 11600000,
      paidVnd: 0,
      status: 'received',
      branchId: 'br-01',
      createdAt: '2026-12-20',
    },
  ],
  customReviews: [],
  pinnedRoutes: ['/workspace/clinic', '/workspace/clinical-command', '/workspace/finance'],
  loyaltyLedger: [
    {
      id: 'ly-seed-01',
      patientId: 'pt-0001',
      type: 'earn_preventive',
      pointsDelta: 300,
      referenceCode: 'CHK-2026-01',
      description: 'Tích điểm khám kiểm tra răng miệng định kỳ 6 tháng',
      createdAt: '2026-09-10',
    },
    {
      id: 'ly-seed-02',
      patientId: 'pt-0001',
      type: 'earn_referral',
      pointsDelta: 200,
      referenceCode: 'REF-2026-04',
      description: 'Thưởng giới thiệu thành viên gia đình đăng ký phòng ngừa',
      createdAt: '2026-11-02',
    },
    {
      id: 'ly-seed-03',
      patientId: 'pt-0001',
      type: 'redeem_voucher',
      pointsDelta: -100,
      referenceCode: 'VOUCH-PREVENT',
      description: 'Đổi điểm lấy mã ưu đãi vệ sinh răng miệng dự phòng',
      createdAt: '2026-12-01',
    },
  ],
};

function loadOverlay(): PersistedOverlay {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultOverlay;
    const parsed = JSON.parse(raw) as Partial<PersistedOverlay>;
    return { ...defaultOverlay, ...parsed, featureFlags: { ...defaultOverlay.featureFlags, ...(parsed.featureFlags || {}) } };
  } catch {
    return defaultOverlay;
  }
}

interface DenhubContextValue {
  route: string;
  navigate: (path: string) => void;
  locale: Locale;
  setLocale: (loc: Locale) => void;
  tr: (key: keyof TranslationKeys) => string;
  envMode: EnvironmentMode;
  setEnvMode: (mode: EnvironmentMode) => void;
  dataset: DenhubDataset;
  activeAccount: DemoAccount;
  switchAccount: (accountId: string) => void;
  switchActiveRole: (role: RoleId) => void;
  // Derived live data (seed + persisted overlay)
  appointments: Appointment[];
  patients: Patient[];
  toothObservations: ToothObservation[];
  medicalRecords: MedicalRecord[];
  treatmentPlans: TreatmentPlan[];
  invoices: Invoice[];
  inventoryLots: DenhubDataset['inventoryLots'];
  equipment: EquipmentItem[];
  labOrders: LabOrder[];
  marketplaceOrders: MarketplaceOrder[];
  courses: DenhubDataset['courses'];
  jobs: DenhubDataset['jobs'];
  insuranceClaims: InsuranceClaim[];
  auditLogs: AuditLog[];
  financialSeriesLive: MonthlyFinancialPoint[];
  notifications: NotificationItem[];
  reviews: ReviewItem[];
  branchTransfers: BranchTransfer[];
  domainEvents: DomainEvent[];
  activeBranchId: string | null;
  setActiveBranchId: (branchId: string | null) => void;
  // UI globals
  favorites: string[];
  toggleFavorite: (id: string) => void;
  compareIds: string[];
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  cart: CartItem[];
  addToCart: (productId: string, pricingTier?: CartItem['pricingTier']) => void;
  updateCartQty: (productId: string, qty: number) => void;
  checkoutCart: (buyerName: string) => { ok: boolean; error?: string; order?: MarketplaceOrder };
  // Clinical & Ops mutations
  bookAppointment: (input: Omit<Appointment, 'id' | 'createdAt' | 'status'>) => { ok: boolean; error?: string; appointment?: Appointment };
  rescheduleAppointment: (id: string, date: string, startTime: string) => { ok: boolean; error?: string };
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  registerPatient: (input: Omit<Patient, 'id' | 'code' | 'isDemo' | 'relationships' | 'rewardPoints' | 'outstandingBalanceVnd' | 'lastVisit'>) => Patient;
  saveToothObservation: (obs: Omit<ToothObservation, 'id' | 'recordedAt' | 'chartVersion'>) => void;
  createMedicalRecord: (input: Omit<MedicalRecord, 'id' | 'version' | 'amendments' | 'signed'>) => void;
  signMedicalRecord: (recordId: string) => void;
  amendMedicalRecord: (recordId: string, reason: string, note: string) => void;
  approveTreatmentPlan: (planId: string) => void;
  createInvoicePayment: (invoiceId: string, amountVnd: number, method: Invoice['paymentMethod']) => void;
  adjustInventoryQty: (lotId: string, delta: number, reason: string) => { ok: boolean; error?: string };
  verifySterilization: (equipmentId: string) => void;
  updateLabStage: (orderId: string, stage: LabOrder['stage']) => void;
  createLabOrder: (input: Omit<LabOrder, 'id' | 'code' | 'stage'>) => LabOrder;
  enrollCourse: (courseId: string) => void;
  completeCourseQuiz: (courseId: string, correct: boolean) => void;
  applyJob: (jobId: string) => void;
  reviewInsuranceClaim: (claimId: string, status: InsuranceClaim['status'], note: string) => void;
  toggleLeadConsent: (leadId: string, next: boolean) => void;
  markNotificationRead: (id: string) => void;
  sendNotification: (input: { channel: NotificationItem['channel']; category: NotificationItem['category']; title: string; body: string; recipient: string }) => void;
  moderateReview: (id: string, status: ReviewItem['status']) => void;
  createBranchTransfer: (input: Omit<BranchTransfer, 'id' | 'code' | 'status' | 'createdAt'>) => void;
  advanceBranchTransfer: (id: string, next: BranchTransfer['status']) => void;
  claimVoucher: (code: string) => void;
  claimedVouchers: string[];
  toggleFeatureFlag: (flag: string) => void;
  featureFlags: Record<string, boolean>;
  patientMarketingConsent: boolean;
  setPatientMarketingConsent: (val: boolean) => void;
  dataExportRequestedAt: string | null;
  requestDataExport: () => void;
  resetDemoData: () => void;
  // V5.0 SMP05 Full-Feature CRUD (Supply, Academy, Reviews)
  marketplaceProducts: MarketplaceProduct[];
  rfqs: SupplierRfq[];
  purchaseOrders: PurchaseOrder[];
  createMarketplaceProduct: (input: Omit<MarketplaceProduct, 'id' | 'rating' | 'verifiedSupplier'>) => MarketplaceProduct;
  createRfq: (input: { productId: string; quantity: number }) => SupplierRfq | null;
  quoteRfq: (rfqId: string, unitPriceVnd: number) => void;
  convertRfqToPo: (rfqId: string) => PurchaseOrder | null;
  advancePurchaseOrder: (poId: string, next: PurchaseOrder['status']) => void;
  createCourse: (input: { title: string; instructor: string; format: CourseItem['format']; hours: number; feeVnd: number; level: CourseItem['level'] }) => CourseItem;
  submitReview: (input: { targetType: ReviewItem['targetType']; targetId: string; rating: number; comment: string }) => ReviewItem;
  // V6.0 Unified Workspace & Loyalty Ledger
  pinnedRoutes: string[];
  togglePinnedRoute: (path: string) => void;
  recentActivities: { path: string; timestamp: string }[];
  sessionLocked: boolean;
  lockSession: () => void;
  unlockSession: () => void;
  loyaltyLedger: LoyaltyTransaction[];
  loyaltyBalance: number;
  addLoyaltyTransaction: (input: Omit<LoyaltyTransaction, 'id' | 'createdAt'>) => { ok: boolean; error?: string };
  // Command palette & Toasts
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  toasts: ToastItem[];
  pushToast: (message: string, tone?: ToastItem['tone']) => void;
  dismissToast: (id: string) => void;
}

const DenhubContext = createContext<DenhubContextValue | null>(null);

export const DenhubProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const baseDataset = useMemo(() => buildDeterministicDataset(), []);
  const [overlay, setOverlay] = useState<PersistedOverlay>(() => loadOverlay());
  const [route, setRoute] = useState<string>(() => window.location.pathname || '/');
  const [activeRoleOverride, setActiveRoleOverride] = useState<RoleId | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [recentActivities, setRecentActivities] = useState<{ path: string; timestamp: string }[]>([
    { path: '/workspace/clinic', timestamp: new Date().toISOString().slice(11, 16) },
  ]);
  const [sessionLocked, setSessionLocked] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(overlay));
    } catch {
      // Storage quota fallback safe ignore
    }
  }, [overlay]);

  useEffect(() => {
    const onPop = () => setRoute(window.location.pathname || '/');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setCommandOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const pushToast = useCallback((message: string, tone: ToastItem['tone'] = 'ok') => {
    const id = `ts-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const navigate = useCallback((path: string) => {
    const clean = path.startsWith('/') ? path : `/${path}`;
    if (clean !== window.location.pathname) {
      window.history.pushState({}, '', clean);
    }
    setRoute(clean);
    setRecentActivities((prev) => {
      const filtered = prev.filter((item) => item.path !== clean);
      return [{ path: clean, timestamp: new Date().toISOString().slice(11, 16) }, ...filtered].slice(0, 8);
    });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const appendAudit = useCallback(
    (action: string, entity: string, entityId: string, summary: string) => {
      const account = baseDataset.demoAccounts.find((a) => a.id === overlay.activeAccountId) || baseDataset.demoAccounts[0];
      const entry: AuditLog = {
        id: `au-${Date.now()}`,
        actor: account.name,
        role: activeRoleOverride || account.activeRole,
        tenantId: account.organizationId || 'platform',
        action,
        entity,
        entityId,
        summary,
        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      };
      setOverlay((prev) => ({ ...prev, auditLogs: [entry, ...prev.auditLogs].slice(0, 100) }));
    },
    [activeRoleOverride, baseDataset.demoAccounts, overlay.activeAccountId],
  );

  const emitDomainEvent = useCallback(
    (name: DomainEventName, entityType: string, entityId: string, summary: string) => {
      const idempotencyKey = createIdempotencyKey(`EVT-${name.slice(0, 4).toUpperCase()}`);
      const evt: DomainEvent = {
        id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        name,
        idempotencyKey,
        entityType,
        entityId,
        summary,
        status: 'processed',
        attempts: 1,
        timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
      };
      setOverlay((prev) => ({
        ...prev,
        customDomainEvents: [evt, ...(prev.customDomainEvents || [])].slice(0, 100),
      }));
    },
    [],
  );

  const activeAccount = useMemo(() => {
    const base = baseDataset.demoAccounts.find((a) => a.id === overlay.activeAccountId) || baseDataset.demoAccounts[0];
    if (activeRoleOverride && base.roles.includes(activeRoleOverride)) {
      return { ...base, activeRole: activeRoleOverride };
    }
    return base;
  }, [activeRoleOverride, baseDataset.demoAccounts, overlay.activeAccountId]);

  const tr = useCallback((key: keyof TranslationKeys) => t(overlay.locale, key), [overlay.locale]);

  const setLocale = useCallback((loc: Locale) => {
    setOverlay((prev) => ({ ...prev, locale: loc }));
  }, []);

  const setEnvMode = useCallback(
    (mode: EnvironmentMode) => {
      setOverlay((prev) => ({ ...prev, envMode: mode }));
      pushToast(
        mode === 'PRODUCTION'
          ? 'Đã bật chế độ xem thử bảo vệ môi trường thật (Production Guard).'
          : 'Đã chuyển về môi trường thử nghiệm (DEMO).',
        mode === 'PRODUCTION' ? 'warn' : 'info',
      );
    },
    [pushToast],
  );

  const switchAccount = useCallback(
    (accountId: string) => {
      if (overlay.envMode === 'PRODUCTION') {
        pushToast('Không thể chuyển tài khoản mẫu khi đang bật chế độ Production Guard.', 'err');
        return;
      }
      setActiveRoleOverride(null);
      setOverlay((prev) => ({ ...prev, activeAccountId: accountId }));
      const acc = baseDataset.demoAccounts.find((a) => a.id === accountId);
      if (acc) pushToast(`Đã chuyển sang ${acc.name}`, 'info');
    },
    [baseDataset.demoAccounts, overlay.envMode, pushToast],
  );

  const switchActiveRole = useCallback(
    (role: RoleId) => {
      if (overlay.envMode === 'PRODUCTION') {
        pushToast('Không thể chuyển vai trò khi bật chế độ Production Guard.', 'err');
        return;
      }
      const base = baseDataset.demoAccounts.find((a) => a.id === overlay.activeAccountId) || baseDataset.demoAccounts[0];
      if (!base.roles.includes(role)) {
        appendAudit('ROLE_ESCALATION_BLOCKED', 'auth', base.id, `Chặn tự nâng quyền trái phép sang ${role}`);
        pushToast('Từ chối: tài khoản không được cấp vai trò này.', 'err');
        return;
      }
      setActiveRoleOverride(role);
      appendAudit('ROLE_SWITCH', 'auth', base.id, `Chuyển vai trò hợp lệ sang ${role}`);
    },
    [appendAudit, baseDataset.demoAccounts, overlay.activeAccountId, overlay.envMode, pushToast],
  );

  // Derived merged datasets
  const patients = useMemo(
    () => [...overlay.customPatients, ...baseDataset.patients],
    [baseDataset.patients, overlay.customPatients],
  );

  const appointments = useMemo(() => {
    const merged = [...overlay.customAppointments, ...baseDataset.appointments];
    return merged.map((a) => {
      const resch = overlay.rescheduleOverrides?.[a.id];
      const st = overlay.statusOverrides[a.id];
      if (resch) return { ...a, date: resch.date, startTime: resch.startTime, status: st || resch.status };
      return st ? { ...a, status: st } : a;
    });
  }, [baseDataset.appointments, overlay.customAppointments, overlay.rescheduleOverrides, overlay.statusOverrides]);

  const toothObservations = useMemo(
    () => [...overlay.toothObservations, ...baseDataset.toothObservations],
    [baseDataset.toothObservations, overlay.toothObservations],
  );

  const medicalRecords = useMemo(() => {
    const baseList = overlay.medicalRecords.length > 0 ? overlay.medicalRecords : baseDataset.medicalRecords;
    return [...(overlay.customMedicalRecords || []), ...baseList].map((mr) => {
      const sig = overlay.signedRecordIds?.[mr.id];
      return sig ? { ...mr, signed: true, signedBy: sig.signedBy, signedAt: sig.signedAt } : mr;
    });
  }, [baseDataset.medicalRecords, overlay.customMedicalRecords, overlay.medicalRecords, overlay.signedRecordIds]);

  const treatmentPlans = useMemo(
    () =>
      baseDataset.treatmentPlans.map((tp) => {
        const appr = overlay.planApprovals[tp.id];
        return appr ? { ...tp, status: 'approved' as const, consentSigned: true, consentSignedAt: appr.signedAt } : tp;
      }),
    [baseDataset.treatmentPlans, overlay.planApprovals],
  );

  const invoices = useMemo(() => {
    const merged = [...overlay.customInvoices, ...baseDataset.invoices];
    return merged.map((inv) => {
      const ov = overlay.invoicePayments[inv.id];
      return ov ? { ...inv, paidVnd: ov.paidVnd, status: ov.status } : inv;
    });
  }, [baseDataset.invoices, overlay.customInvoices, overlay.invoicePayments]);

  const inventoryLots = useMemo(
    () =>
      baseDataset.inventoryLots.map((lot) =>
        overlay.inventoryLotsQty[lot.id] !== undefined ? { ...lot, quantity: overlay.inventoryLotsQty[lot.id] } : lot,
      ),
    [baseDataset.inventoryLots, overlay.inventoryLotsQty],
  );

  const equipment = useMemo(
    () =>
      baseDataset.equipment.map((eq) =>
        overlay.equipmentUpdates[eq.id] ? { ...eq, ...overlay.equipmentUpdates[eq.id] } : eq,
      ),
    [baseDataset.equipment, overlay.equipmentUpdates],
  );

  const labOrders = useMemo(() => {
    const merged = [...overlay.customLabOrders, ...baseDataset.labOrders];
    return merged.map((lo) =>
      overlay.labStageOverrides[lo.id] ? { ...lo, stage: overlay.labStageOverrides[lo.id].stage } : lo,
    );
  }, [baseDataset.labOrders, overlay.customLabOrders, overlay.labStageOverrides]);

  const marketplaceProducts = useMemo(
    () => [...(overlay.customProducts || []), ...baseDataset.marketplaceProducts],
    [baseDataset.marketplaceProducts, overlay.customProducts],
  );

  const courses = useMemo(
    () =>
      [...(overlay.customCourses || []), ...baseDataset.courses].map((c) => {
        const ov = overlay.enrolledCourseIds[c.id];
        return ov ? { ...c, enrolled: true, progressPct: ov.progressPct, completed: ov.completed } : c;
      }),
    [baseDataset.courses, overlay.customCourses, overlay.enrolledCourseIds],
  );

  const jobs = useMemo(
    () => baseDataset.jobs.map((j) => (overlay.appliedJobIds.includes(j.id) ? { ...j, applied: true } : j)),
    [baseDataset.jobs, overlay.appliedJobIds],
  );

  const insuranceClaims = useMemo(
    () =>
      baseDataset.insuranceClaims.map((cl) => {
        const ov = overlay.claimUpdates[cl.id];
        return ov ? { ...cl, status: ov.status, reviewerNote: ov.note } : cl;
      }),
    [baseDataset.insuranceClaims, overlay.claimUpdates],
  );

  const auditLogs = useMemo(
    () => [...overlay.auditLogs, ...baseDataset.auditLogs],
    [baseDataset.auditLogs, overlay.auditLogs],
  );

  const financialSeriesLive = useMemo<MonthlyFinancialPoint[]>(() => {
    return baseDataset.financialSeries.map((basePoint, mIdx) => {
      const mStr = String(mIdx + 1).padStart(2, '0');
      const monthInvoices = invoices.filter((inv) => inv.issueDate.startsWith(`2026-${mStr}`));
      const revenue = monthInvoices.reduce((acc, inv) => acc + inv.paidVnd, 0);
      const expense = Math.round(revenue * (0.58 + (mIdx % 3) * 0.03));
      return {
        ...basePoint,
        revenueVnd: revenue,
        expenseVnd: expense,
        profitVnd: revenue - expense,
      };
    });
  }, [baseDataset.financialSeries, invoices]);

  const notifications = useMemo(
    () =>
      [...(overlay.customNotifications || []), ...baseDataset.notifications].map((n) =>
        (overlay.readNotificationIds || []).includes(n.id) ? { ...n, read: true } : n,
      ),
    [baseDataset.notifications, overlay.customNotifications, overlay.readNotificationIds],
  );

  const reviews = useMemo(
    () =>
      [...(overlay.customReviews || []), ...baseDataset.reviews].map((rv) =>
        overlay.reviewStatusOverrides?.[rv.id] ? { ...rv, status: overlay.reviewStatusOverrides[rv.id] } : rv,
      ),
    [baseDataset.reviews, overlay.customReviews, overlay.reviewStatusOverrides],
  );

  const branchTransfers = useMemo(
    () =>
      [...(overlay.customTransfers || []), ...baseDataset.branchTransfers].map((trf) =>
        overlay.transferStatusOverrides?.[trf.id] ? { ...trf, status: overlay.transferStatusOverrides[trf.id] } : trf,
      ),
    [baseDataset.branchTransfers, overlay.customTransfers, overlay.transferStatusOverrides],
  );

  const domainEvents = useMemo(
    () => [...(overlay.customDomainEvents || []), ...baseDataset.domainEvents],
    [baseDataset.domainEvents, overlay.customDomainEvents],
  );

  // Actions
  const toggleFavorite = useCallback((id: string) => {
    setOverlay((prev) => ({
      ...prev,
      favorites: prev.favorites.includes(id) ? prev.favorites.filter((x) => x !== id) : [...prev.favorites, id],
    }));
  }, []);

  const toggleCompare = useCallback(
    (id: string) => {
      setOverlay((prev) => {
        if (prev.compareIds.includes(id)) {
          return { ...prev, compareIds: prev.compareIds.filter((x) => x !== id) };
        }
        if (prev.compareIds.length >= 3) {
          pushToast('Chỉ có thể so sánh tối đa 3 phòng khám cùng lúc.', 'warn');
          return prev;
        }
        return { ...prev, compareIds: [...prev.compareIds, id] };
      });
    },
    [pushToast],
  );

  const clearCompare = useCallback(() => setOverlay((prev) => ({ ...prev, compareIds: [] })), []);

  const addToCart = useCallback(
    (productId: string, pricingTier: CartItem['pricingTier'] = 'b2b') => {
      setOverlay((prev) => {
        const exists = prev.cart.find((item) => item.productId === productId);
        const nextCart = exists
          ? prev.cart.map((item) => (item.productId === productId ? { ...item, qty: item.qty + 1 } : item))
          : [...prev.cart, { productId, qty: 1, pricingTier }];
        return { ...prev, cart: nextCart };
      });
      pushToast('Đã thêm sản phẩm vào giỏ hàng.', 'ok');
    },
    [pushToast],
  );

  const updateCartQty = useCallback((productId: string, qty: number) => {
    setOverlay((prev) => ({
      ...prev,
      cart: qty <= 0 ? prev.cart.filter((i) => i.productId !== productId) : prev.cart.map((i) => (i.productId === productId ? { ...i, qty } : i)),
    }));
  }, []);

  const checkoutCart = useCallback(
    (buyerName: string) => {
      if (overlay.envMode === 'PRODUCTION') {
        return { ok: false, error: 'Thanh toán giả lập đã bị khóa trong chế độ Production Guard.' };
      }
      if (overlay.cart.length === 0) return { ok: false, error: 'Giỏ hàng đang trống.' };
      const items = overlay.cart
        .map((c) => {
          const p = marketplaceProducts.find((x) => x.id === c.productId);
          if (!p) return null;
          const unit = c.qty >= p.wholesaleMinQty ? p.wholesalePriceVnd : c.pricingTier === 'retail' ? p.retailPriceVnd : p.b2bPriceVnd;
          return { productId: p.id, name: p.name, qty: c.qty, unitPriceVnd: unit };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);
      if (items.length === 0) return { ok: false, error: 'Không tìm thấy sản phẩm hợp lệ trong giỏ hàng.' };
      const totalVnd = items.reduce((s, it) => s + it.qty * it.unitPriceVnd, 0);
      const order: MarketplaceOrder = {
        id: `mpo-${Date.now()}`,
        code: `DH-MP-${Math.floor(10000 + Math.random() * 89999)}`,
        buyerName: buyerName || activeAccount.name,
        items,
        totalVnd,
        commissionVnd: Math.round(totalVnd * 0.05),
        status: 'paid_sim',
        idempotencyKey: createIdempotencyKey('MP'),
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setOverlay((prev) => ({ ...prev, cart: [], marketplaceOrders: [order, ...prev.marketplaceOrders] }));
      appendAudit('CHECKOUT_SIM', 'marketplace_order', order.id, `Đơn hàng mô phỏng ${order.code}`);
      pushToast(`Đặt hàng mô phỏng thành công: ${order.code}`, 'ok');
      return { ok: true, order };
    },
    [activeAccount.name, appendAudit, marketplaceProducts, overlay.cart, overlay.envMode, pushToast],
  );

  const bookAppointment = useCallback(
    (input: Omit<Appointment, 'id' | 'createdAt' | 'status'>) => {
      // Single authoritative conflict check shared with Smart Map & Booking UI
      if (DentalAvailabilityService.hasSlotConflict(appointments, input)) {
        return { ok: false, error: t(overlay.locale, 'conflictError') };
      }
      const created: Appointment = {
        ...input,
        id: `apt-new-${Date.now()}`,
        status: 'confirmed',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setOverlay((prev) => ({
        ...prev,
        customAppointments: [created, ...prev.customAppointments],
        customNotifications: [
          {
            id: `nt-${Date.now()}`,
            channel: 'email_sim',
            category: 'appointment',
            title: 'Xác nhận đặt lịch hẹn',
            body: sanitizeNotificationText(`Lịch hẹn ngày ${created.date} lúc ${created.startTime} đã được xác nhận.`),
            recipient: 'patient@demo.denhub.local',
            read: false,
            privacySanitized: true,
            createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
          },
          ...(prev.customNotifications || []),
        ],
      }));
      appendAudit('CREATE_APPOINTMENT', 'appointment', created.id, `Đặt lịch ${created.date} ${created.startTime}`);
      emitDomainEvent('AppointmentCreated', 'appointment', created.id, `Đặt lịch ${created.date} ${created.startTime}`);
      emitDomainEvent('AppointmentConfirmed', 'appointment', created.id, `Xác nhận lịch ${created.date} ${created.startTime}`);
      pushToast(t(overlay.locale, 'bookingSuccess'), 'ok');
      return { ok: true, appointment: created };
    },
    [appendAudit, appointments, emitDomainEvent, overlay.locale, pushToast],
  );

  const rescheduleAppointment = useCallback(
    (id: string, date: string, startTime: string) => {
      const target = appointments.find((a) => a.id === id);
      if (!target) return { ok: false, error: 'Không tìm thấy lịch hẹn.' };
      if (
        DentalAvailabilityService.hasSlotConflict(appointments, {
          date,
          startTime,
          practitionerId: target.practitionerId,
          chairId: target.chairId,
          excludeId: id,
        })
      ) {
        return { ok: false, error: t(overlay.locale, 'conflictError') };
      }
      setOverlay((prev) => ({
        ...prev,
        rescheduleOverrides: { ...(prev.rescheduleOverrides || {}), [id]: { date, startTime, status: 'confirmed' } },
      }));
      appendAudit('RESCHEDULE_APT', 'appointment', id, `Đổi lịch sang ${date} ${startTime}`);
      emitDomainEvent('FollowUpScheduled', 'appointment', id, `Dời lịch sang ${date} ${startTime}`);
      pushToast(`Đã đổi lịch hẹn sang ${date} ${startTime}.`, 'ok');
      return { ok: true };
    },
    [appendAudit, appointments, emitDomainEvent, overlay.locale, pushToast],
  );

  const updateAppointmentStatus = useCallback(
    (id: string, status: AppointmentStatus) => {
      setOverlay((prev) => ({ ...prev, statusOverrides: { ...prev.statusOverrides, [id]: status } }));
      appendAudit('UPDATE_APT_STATUS', 'appointment', id, `Chuyển trạng thái sang ${status}`);
      if (status === 'checked_in') emitDomainEvent('PatientCheckedIn', 'appointment', id, `Bệnh nhân đã check-in`);
      if (status === 'in_chair' || status === 'in_consultation') emitDomainEvent('EncounterStarted', 'appointment', id, `Bắt đầu ca khám`);
      if (status === 'completed') emitDomainEvent('TreatmentCompleted', 'appointment', id, `Hoàn tất buổi khám`);
      pushToast('Đã cập nhật trạng thái lịch hẹn.', 'info');
    },
    [appendAudit, emitDomainEvent, pushToast],
  );

  const registerPatient = useCallback(
    (input: Omit<Patient, 'id' | 'code' | 'isDemo' | 'relationships' | 'rewardPoints' | 'outstandingBalanceVnd' | 'lastVisit'>) => {
      const nextNum = 260501 + overlay.customPatients.length;
      const patient: Patient = {
        ...input,
        id: `pt-new-${Date.now()}`,
        code: `BN-${nextNum}`,
        isDemo: true,
        relationships: [],
        rewardPoints: 0,
        outstandingBalanceVnd: 0,
        lastVisit: new Date().toISOString().slice(0, 10),
      };
      setOverlay((prev) => ({ ...prev, customPatients: [patient, ...prev.customPatients] }));
      appendAudit('REGISTER_PATIENT', 'patient', patient.id, `Tiếp nhận bệnh nhân ${patient.code}`);
      pushToast(`Đã tạo hồ sơ ${patient.code}`, 'ok');
      return patient;
    },
    [appendAudit, overlay.customPatients.length, pushToast],
  );

  const saveToothObservation = useCallback(
    (obs: Omit<ToothObservation, 'id' | 'recordedAt' | 'chartVersion'>) => {
      const created: ToothObservation = {
        ...obs,
        id: `to-${Date.now()}`,
        recordedAt: new Date().toISOString().slice(0, 10),
        chartVersion: 3,
      };
      setOverlay((prev) => ({ ...prev, toothObservations: [created, ...prev.toothObservations] }));
      appendAudit('UPDATE_ODONTOGRAM', 'tooth_observation', created.id, `Răng ${obs.toothNumber} (${obs.surface}): ${obs.condition}`);
      pushToast(`Đã lưu ghi nhận răng ${obs.toothNumber}.`, 'ok');
    },
    [appendAudit, pushToast],
  );

  const createMedicalRecord = useCallback(
    (input: Omit<MedicalRecord, 'id' | 'version' | 'amendments' | 'signed'>) => {
      const rec: MedicalRecord = {
        ...input,
        id: `mr-new-${Date.now()}`,
        signed: false,
        version: 1,
        amendments: [],
      };
      setOverlay((prev) => ({ ...prev, customMedicalRecords: [rec, ...(prev.customMedicalRecords || [])] }));
      appendAudit('CREATE_EHR_DRAFT', 'medical_record', rec.id, `Tạo bản nháp bệnh án ${rec.diagnosisCode}`);
      emitDomainEvent('EncounterStarted', 'medical_record', rec.id, `Tạo hồ sơ lâm sàng nháp ${rec.diagnosisCode}`);
      pushToast('Đã lưu bản nháp bệnh án lâm sàng.', 'ok');
    },
    [appendAudit, emitDomainEvent, pushToast],
  );

  const signMedicalRecord = useCallback(
    (recordId: string) => {
      const signedAt = new Date().toISOString();
      setOverlay((prev) => ({
        ...prev,
        signedRecordIds: { ...(prev.signedRecordIds || {}), [recordId]: { signedBy: activeAccount.name, signedAt } },
      }));
      appendAudit('SIGN_EHR', 'medical_record', recordId, `Ký khóa bệnh án bởi ${activeAccount.name}`);
      emitDomainEvent('ProcedureCompleted', 'medical_record', recordId, 'Bác sĩ ký khóa hồ sơ lâm sàng');
      pushToast('Đã ký khóa bệnh án (từ giờ chỉ bổ sung phụ lục, không ghi đè).', 'ok');
    },
    [activeAccount.name, appendAudit, emitDomainEvent, pushToast],
  );

  const amendMedicalRecord = useCallback(
    (recordId: string, reason: string, note: string) => {
      const current = overlay.medicalRecords.length > 0 ? overlay.medicalRecords : baseDataset.medicalRecords;
      const updated = current.map((mr) => {
        if (mr.id !== recordId) return mr;
        return {
          ...mr,
          version: mr.version + 1,
          amendments: [
            ...mr.amendments,
            {
              id: `am-${Date.now()}`,
              amendedBy: activeAccount.name,
              amendedAt: new Date().toISOString(),
              reason,
              note,
            },
          ],
        };
      });
      setOverlay((prev) => ({
        ...prev,
        medicalRecords: updated,
        customMedicalRecords: (prev.customMedicalRecords || []).map((mr) =>
          mr.id === recordId
            ? {
                ...mr,
                version: mr.version + 1,
                amendments: [...mr.amendments, { id: `am-${Date.now()}`, amendedBy: activeAccount.name, amendedAt: new Date().toISOString(), reason, note }],
              }
            : mr,
        ),
      }));
      appendAudit('AMEND_EHR', 'medical_record', recordId, `Phụ lục hồ sơ: ${reason}`);
      pushToast('Đã bổ sung phụ lục phiên bản mới (không ghi đè bản gốc).', 'ok');
    },
    [activeAccount.name, appendAudit, baseDataset.medicalRecords, overlay.medicalRecords, pushToast],
  );

  const approveTreatmentPlan = useCallback(
    (planId: string) => {
      const signedAt = new Date().toISOString().slice(0, 10);
      setOverlay((prev) => ({ ...prev, planApprovals: { ...prev.planApprovals, [planId]: { approved: true, signedAt } } }));
      appendAudit('APPROVE_PLAN', 'treatment_plan', planId, 'Bệnh nhân phê duyệt kế hoạch & ký đồng thuận');
      emitDomainEvent('TreatmentPlanApproved', 'treatment_plan', planId, 'Phê duyệt kế hoạch điều trị và đồng thuận điện tử');
      pushToast('Đã ghi nhận phê duyệt và đồng thuận điện tử.', 'ok');
    },
    [appendAudit, emitDomainEvent, pushToast],
  );

  const createInvoicePayment = useCallback(
    (invoiceId: string, amountVnd: number, method: Invoice['paymentMethod']) => {
      const inv = invoices.find((i) => i.id === invoiceId);
      if (!inv) return;
      const calc = calcInvoiceTotals(inv.subtotalVnd, inv.discountVnd, 0);
      const nextPaid = Math.min(calc.totalVnd, inv.paidVnd + Math.max(0, Math.round(amountVnd)));
      const nextStatus: Invoice['status'] = nextPaid >= calc.totalVnd ? 'paid' : nextPaid > 0 ? 'partial' : 'unpaid';
      setOverlay((prev) => ({
        ...prev,
        invoicePayments: { ...prev.invoicePayments, [invoiceId]: { paidVnd: nextPaid, status: nextStatus } },
      }));
      appendAudit('RECORD_PAYMENT', 'invoice', invoiceId, `Thu ${amountVnd} đ qua ${method}`);
      emitDomainEvent('PaymentConfirmed', 'invoice', invoiceId, `Thu ${amountVnd} đ (${inv.code})`);
      pushToast('Đã ghi nhận thanh toán mô phỏng vào sổ cái.', 'ok');
    },
    [appendAudit, emitDomainEvent, invoices, pushToast],
  );

  const adjustInventoryQty = useCallback(
    (lotId: string, delta: number, reason: string) => {
      const lot = inventoryLots.find((l) => l.id === lotId);
      if (!lot) return { ok: false, error: 'Không tìm thấy lô vật tư.' };
      if (lot.recalled && delta < 0) {
        return { ok: false, error: 'Lô vật tư đang bị thu hồi (Recall), không được phép xuất dùng.' };
      }
      const nextQty = lot.quantity + delta;
      if (nextQty < 0) {
        return { ok: false, error: 'Từ chối thao tác: không cho phép tồn kho âm.' };
      }
      setOverlay((prev) => ({ ...prev, inventoryLotsQty: { ...prev.inventoryLotsQty, [lotId]: nextQty } }));
      appendAudit('STOCK_MOVEMENT', 'inventory_lot', lotId, `${reason} (${delta >= 0 ? '+' : ''}${delta} ${lot.unit})`);
      if (delta < 0) emitDomainEvent('InventoryConsumed', 'inventory_lot', lotId, `Xuất ${Math.abs(delta)} ${lot.unit} lô ${lot.lotNumber}`);
      pushToast(`Cập nhật tồn kho lô ${lot.lotNumber}: ${nextQty} ${lot.unit}.`, 'ok');
      return { ok: true };
    },
    [appendAudit, emitDomainEvent, inventoryLots, pushToast],
  );

  const verifySterilization = useCallback(
    (equipmentId: string) => {
      const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
      setOverlay((prev) => ({
        ...prev,
        equipmentUpdates: { ...prev.equipmentUpdates, [equipmentId]: { sterilizationVerifiedAt: stamp, status: 'operational' } },
      }));
      appendAudit('STERILIZE_LOG', 'equipment', equipmentId, 'Xác nhận nhật ký tiệt trùng / an toàn');
      pushToast('Đã ký nhật ký vô trùng thiết bị.', 'ok');
    },
    [appendAudit, pushToast],
  );

  const updateLabStage = useCallback(
    (orderId: string, stage: LabOrder['stage']) => {
      setOverlay((prev) => ({ ...prev, labStageOverrides: { ...prev.labStageOverrides, [orderId]: { stage } } }));
      appendAudit('LAB_STAGE', 'lab_order', orderId, `Cập nhật công đoạn Labo: ${stage}`);
      if (stage === 'delivered' || stage === 'in_delivery' || stage === 'completed') {
        emitDomainEvent('LabOrderDelivered', 'lab_order', orderId, `Đơn Labo chuyển sang ${stage}`);
      }
      pushToast('Đã cập nhật tiến độ đơn Labo.', 'ok');
    },
    [appendAudit, emitDomainEvent, pushToast],
  );

  const createLabOrder = useCallback(
    (input: Omit<LabOrder, 'id' | 'code' | 'stage'>) => {
      const order: LabOrder = {
        ...input,
        id: `lo-new-${Date.now()}`,
        code: `LAB-${Math.floor(2700 + Math.random() * 7000)}`,
        stage: 'submitted',
      };
      setOverlay((prev) => ({ ...prev, customLabOrders: [order, ...prev.customLabOrders] }));
      appendAudit('CREATE_LAB_ORDER', 'lab_order', order.id, `Tạo đơn Labo ${order.code} (chỉ gửi mã BN ${order.patientCode})`);
      emitDomainEvent('LabOrderCreated', 'lab_order', order.id, `Tạo đơn Labo ${order.code} (ẩn PII)`);
      pushToast(`Đã tạo đơn Labo ${order.code}.`, 'ok');
      return order;
    },
    [appendAudit, emitDomainEvent, pushToast],
  );

  const enrollCourse = useCallback(
    (courseId: string) => {
      setOverlay((prev) => ({
        ...prev,
        enrolledCourseIds: { ...prev.enrolledCourseIds, [courseId]: { progressPct: 25, completed: false } },
      }));
      pushToast('Đã ghi danh khóa học mẫu.', 'ok');
    },
    [pushToast],
  );

  const completeCourseQuiz = useCallback(
    (courseId: string, correct: boolean) => {
      if (!correct) {
        pushToast('Chưa chính xác, vui lòng đọc lại tài liệu và thử lại.', 'warn');
        return;
      }
      setOverlay((prev) => ({
        ...prev,
        enrolledCourseIds: { ...prev.enrolledCourseIds, [courseId]: { progressPct: 100, completed: true } },
      }));
      pushToast('Hoàn thành bài kiểm tra! Đã cấp chứng nhận hoàn thành nền tảng (không phải chứng chỉ hành nghề).', 'ok');
    },
    [pushToast],
  );

  const applyJob = useCallback(
    (jobId: string) => {
      setOverlay((prev) => ({
        ...prev,
        appliedJobIds: prev.appliedJobIds.includes(jobId) ? prev.appliedJobIds : [...prev.appliedJobIds, jobId],
      }));
      pushToast('Đã gửi hồ sơ ứng tuyển mẫu.', 'ok');
    },
    [pushToast],
  );

  const reviewInsuranceClaim = useCallback(
    (claimId: string, status: InsuranceClaim['status'], note: string) => {
      setOverlay((prev) => ({ ...prev, claimUpdates: { ...prev.claimUpdates, [claimId]: { status, note } } }));
      appendAudit('REVIEW_CLAIM', 'insurance_claim', claimId, `Chuyên viên duyệt thủ công: ${status}`);
      pushToast('Đã cập nhật trạng thái thẩm định hồ sơ bảo hiểm.', 'ok');
    },
    [appendAudit, pushToast],
  );

  const toggleLeadConsent = useCallback((leadId: string, next: boolean) => {
    setOverlay((prev) => ({ ...prev, leadConsentUpdates: { ...prev.leadConsentUpdates, [leadId]: next } }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setOverlay((prev) => ({
      ...prev,
      readNotificationIds: (prev.readNotificationIds || []).includes(id)
        ? prev.readNotificationIds
        : [...(prev.readNotificationIds || []), id],
    }));
  }, []);

  const sendNotification = useCallback(
    (input: { channel: NotificationItem['channel']; category: NotificationItem['category']; title: string; body: string; recipient: string }) => {
      const safeBody = input.channel === 'in_app' ? input.body : sanitizeNotificationText(input.body);
      const item: NotificationItem = {
        id: `nt-${Date.now()}`,
        ...input,
        body: safeBody,
        read: false,
        privacySanitized: true,
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      };
      setOverlay((prev) => ({ ...prev, customNotifications: [item, ...(prev.customNotifications || [])] }));
      pushToast('Đã tạo thông báo mô phỏng (đã lọc dữ liệu lâm sàng nhạy cảm).', 'ok');
    },
    [pushToast],
  );

  const moderateReview = useCallback(
    (id: string, status: ReviewItem['status']) => {
      setOverlay((prev) => ({
        ...prev,
        reviewStatusOverrides: { ...(prev.reviewStatusOverrides || {}), [id]: status },
      }));
      appendAudit('MODERATE_REVIEW', 'review', id, `Kiểm duyệt đánh giá sang ${status}`);
      pushToast('Đã cập nhật trạng thái kiểm duyệt đánh giá.', 'info');
    },
    [appendAudit, pushToast],
  );

  const createBranchTransfer = useCallback(
    (input: Omit<BranchTransfer, 'id' | 'code' | 'status' | 'createdAt'>) => {
      const trf: BranchTransfer = {
        ...input,
        id: `trf-${Date.now()}`,
        code: `TR-2026-${Math.floor(100 + Math.random() * 899)}`,
        status: 'requested',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setOverlay((prev) => ({ ...prev, customTransfers: [trf, ...(prev.customTransfers || [])] }));
      appendAudit('CREATE_TRANSFER', 'branch_transfer', trf.id, `Yêu cầu điều chuyển ${trf.code}: ${trf.itemName}`);
      pushToast(`Đã tạo phiếu điều chuyển liên chi nhánh ${trf.code}.`, 'ok');
    },
    [appendAudit, pushToast],
  );

  const advanceBranchTransfer = useCallback(
    (id: string, next: BranchTransfer['status']) => {
      setOverlay((prev) => ({
        ...prev,
        transferStatusOverrides: { ...(prev.transferStatusOverrides || {}), [id]: next },
      }));
      appendAudit('ADVANCE_TRANSFER', 'branch_transfer', id, `Điều chuyển sang trạng thái ${next}`);
      pushToast('Đã cập nhật trạng thái điều chuyển kho.', 'info');
    },
    [appendAudit, pushToast],
  );

  const setActiveBranchId = useCallback((branchId: string | null) => {
    setOverlay((prev) => ({ ...prev, activeBranchId: branchId }));
  }, []);

  const claimVoucher = useCallback(
    (code: string) => {
      setOverlay((prev) => ({
        ...prev,
        claimedVouchers: prev.claimedVouchers.includes(code) ? prev.claimedVouchers : [...prev.claimedVouchers, code],
      }));
      pushToast(`Đã lưu mã ưu đãi mẫu: ${code}`, 'ok');
    },
    [pushToast],
  );

  const toggleFeatureFlag = useCallback((flag: string) => {
    setOverlay((prev) => ({
      ...prev,
      featureFlags: { ...prev.featureFlags, [flag]: !prev.featureFlags[flag] },
    }));
  }, []);

  const requestDataExport = useCallback(() => {
    const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setOverlay((prev) => ({ ...prev, dataExportRequestedAt: stamp }));
    appendAudit('DATA_EXPORT_REQ', 'patient_privacy', activeAccount.patientId || activeAccount.userId, 'Yêu cầu xuất bản sao dữ liệu cá nhân');
    pushToast('Đã ghi nhận yêu cầu xuất dữ liệu cá nhân.', 'info');
  }, [activeAccount.patientId, activeAccount.userId, appendAudit, pushToast]);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setOverlay(defaultOverlay);
    setActiveRoleOverride(null);
    pushToast('Đã đặt lại toàn bộ dữ liệu mẫu về trạng thái ban đầu.', 'info');
  }, [pushToast]);

  const createMarketplaceProduct = useCallback(
    (input: Omit<MarketplaceProduct, 'id' | 'rating' | 'verifiedSupplier'>) => {
      const prod: MarketplaceProduct = {
        ...input,
        id: `mp-custom-${Date.now()}`,
        rating: 5.0,
        verifiedSupplier: true,
      };
      setOverlay((prev) => ({ ...prev, customProducts: [prod, ...(prev.customProducts || [])] }));
      appendAudit('CREATE_PRODUCT', 'marketplace_product', prod.id, `Đăng sản phẩm ${prod.sku} — ${prod.name}`);
      pushToast(`Đã đăng sản phẩm mới ${prod.sku}.`, 'ok');
      return prod;
    },
    [appendAudit, pushToast],
  );

  const createRfq = useCallback(
    (input: { productId: string; quantity: number }) => {
      const prod = marketplaceProducts.find((p) => p.id === input.productId);
      if (!prod) return null;
      const rfq: SupplierRfq = {
        id: `rfq-${Date.now()}`,
        code: `RFQ-${Math.floor(2700 + Math.random() * 7000)}`,
        productId: prod.id,
        productName: prod.name,
        supplierId: prod.supplierId,
        supplierName: prod.supplierName,
        quantity: Math.max(1, Math.round(input.quantity)),
        unit: prod.unit,
        quotedUnitPriceVnd: prod.wholesalePriceVnd,
        status: 'requested',
        requester: activeAccount.name,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setOverlay((prev) => ({ ...prev, rfqs: [rfq, ...(prev.rfqs || [])] }));
      appendAudit('CREATE_RFQ', 'supplier_rfq', rfq.id, `Tạo yêu cầu báo giá ${rfq.code} (${rfq.quantity} ${rfq.unit})`);
      pushToast(`Đã gửi yêu cầu báo giá ${rfq.code}.`, 'ok');
      return rfq;
    },
    [activeAccount.name, appendAudit, marketplaceProducts, pushToast],
  );

  const quoteRfq = useCallback(
    (rfqId: string, unitPriceVnd: number) => {
      setOverlay((prev) => ({
        ...prev,
        rfqs: (prev.rfqs || []).map((r) =>
          r.id === rfqId ? { ...r, quotedUnitPriceVnd: Math.max(1000, Math.round(unitPriceVnd)), status: 'quoted' } : r,
        ),
      }));
      appendAudit('QUOTE_RFQ', 'supplier_rfq', rfqId, `Nhà cung cấp gửi báo giá đơn vị ${unitPriceVnd} đ`);
      pushToast('Đã cập nhật báo giá từ nhà cung cấp.', 'ok');
    },
    [appendAudit, pushToast],
  );

  const convertRfqToPo = useCallback(
    (rfqId: string) => {
      const rfq = (overlay.rfqs || []).find((r) => r.id === rfqId);
      if (!rfq) return null;
      const po: PurchaseOrder = {
        id: `po-${Date.now()}`,
        code: `PO-${Math.floor(2700 + Math.random() * 7000)}`,
        rfqId: rfq.id,
        supplierId: rfq.supplierId,
        supplierName: rfq.supplierName,
        itemName: rfq.productName,
        quantity: rfq.quantity,
        unit: rfq.unit,
        totalVnd: rfq.quotedUnitPriceVnd * rfq.quantity,
        paidVnd: 0,
        status: 'ordered',
        branchId: overlay.activeBranchId || 'br-01',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setOverlay((prev) => ({
        ...prev,
        rfqs: (prev.rfqs || []).map((r) => (r.id === rfqId ? { ...r, status: 'converted_to_po' } : r)),
        purchaseOrders: [po, ...(prev.purchaseOrders || [])],
      }));
      appendAudit('CREATE_PO', 'purchase_order', po.id, `Chuyển ${rfq.code} thành đơn mua hàng ${po.code}`);
      pushToast(`Đã tạo đơn mua hàng ${po.code}.`, 'ok');
      return po;
    },
    [appendAudit, overlay.activeBranchId, overlay.rfqs, pushToast],
  );

  const advancePurchaseOrder = useCallback(
    (poId: string, next: PurchaseOrder['status']) => {
      setOverlay((prev) => ({
        ...prev,
        purchaseOrders: (prev.purchaseOrders || []).map((po) =>
          po.id === poId ? { ...po, status: next, paidVnd: next === 'paid' ? po.totalVnd : po.paidVnd } : po,
        ),
      }));
      appendAudit('UPDATE_PO', 'purchase_order', poId, `Cập nhật đơn mua hàng sang ${next}`);
      pushToast(next === 'paid' ? 'Đã ghi nhận thanh toán công nợ NCC (mô phỏng).' : 'Đã cập nhật trạng thái đơn mua hàng.', 'ok');
    },
    [appendAudit, pushToast],
  );

  const createCourse = useCallback(
    (input: { title: string; instructor: string; format: CourseItem['format']; hours: number; feeVnd: number; level: CourseItem['level'] }) => {
      const course: CourseItem = {
        id: `crs-custom-${Date.now()}`,
        slug: `course-custom-${Date.now()}`,
        title: input.title,
        instructor: input.instructor,
        provider: 'DENHUB Academy (Demo)',
        format: input.format,
        hours: Math.max(1, input.hours),
        feeVnd: Math.max(0, input.feeVnd),
        level: input.level,
        enrolledCount: 1,
        progressPct: 0,
        enrolled: false,
        completed: false,
        quizQuestion: {
          q: 'Nguyên tắc an toàn cốt lõi khi áp dụng kiến thức từ khóa học này là gì?',
          options: [
            'Áp dụng máy móc không cần khám lâm sàng',
            'Tuân thủ chỉ định bác sĩ, kiểm soát nhiễm khuẩn và có đồng thuận bệnh nhân',
            'Bỏ qua quy trình lưu trữ hồ sơ',
          ],
          answerIndex: 1,
        },
        accredited: false,
        image: baseDataset.courses[0]?.image || '/src/assets/images/dental_academy_training_1798281242363.jpg',
      };
      setOverlay((prev) => ({ ...prev, customCourses: [course, ...(prev.customCourses || [])] }));
      appendAudit('CREATE_COURSE', 'course', course.id, `Tạo khóa học mới: ${course.title}`);
      pushToast(`Đã xuất bản khóa học mẫu "${course.title}".`, 'ok');
      return course;
    },
    [appendAudit, baseDataset.courses, pushToast],
  );

  const submitReview = useCallback(
    (input: { targetType: ReviewItem['targetType']; targetId: string; rating: number; comment: string }) => {
      const rv: ReviewItem = {
        id: `rv-${Date.now()}`,
        ...input,
        authorLabel: 'Bệnh nhân đã xác nhận (Mẫu)',
        verifiedVisit: true,
        status: 'pending',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setOverlay((prev) => ({ ...prev, customReviews: [rv, ...(prev.customReviews || [])] }));
      appendAudit('SUBMIT_REVIEW', 'review', rv.id, `Gửi đánh giá ${rv.rating}/5 chờ kiểm duyệt`);
      pushToast('Đã gửi đánh giá (đang chờ kiểm duyệt trước khi hiển thị công khai).', 'ok');
      return rv;
    },
    [appendAudit, pushToast],
  );

  const togglePinnedRoute = useCallback(
    (path: string) => {
      setOverlay((prev) => {
        const list = prev.pinnedRoutes || [];
        const exists = list.includes(path);
        const next = exists ? list.filter((x) => x !== path) : [...list, path].slice(-8);
        return { ...prev, pinnedRoutes: next };
      });
      pushToast('Đã cập nhật danh sách lối tắt yêu thích.', 'info');
    },
    [pushToast],
  );

  const lockSession = useCallback(() => {
    void signOutFromSupabase();
    setSessionLocked(true);
    appendAudit('SESSION_LOCKED', 'auth', activeAccount.id, 'Phiên làm việc đã khóa / đăng xuất an toàn');
  }, [activeAccount.id, appendAudit]);

  const unlockSession = useCallback(() => {
    setSessionLocked(false);
    appendAudit('SESSION_UNLOCKED', 'auth', activeAccount.id, 'Mở khóa phiên DEMO thành công');
    pushToast('Đã khôi phục phiên làm việc.', 'ok');
  }, [activeAccount.id, appendAudit, pushToast]);

  const loyaltyLedger = overlay.loyaltyLedger || defaultOverlay.loyaltyLedger;
  const activeLoyaltyPatientId = activeAccount.patientId || 'pt-0001';
  const loyaltyBalance = useMemo(
    () => loyaltyLedger.filter((t) => t.patientId === activeLoyaltyPatientId).reduce((sum, t) => sum + t.pointsDelta, 0),
    [activeLoyaltyPatientId, loyaltyLedger],
  );

  const addLoyaltyTransaction = useCallback(
    (input: Omit<LoyaltyTransaction, 'id' | 'createdAt'>) => {
      const currentBal = (overlay.loyaltyLedger || defaultOverlay.loyaltyLedger)
        .filter((t) => t.patientId === input.patientId)
        .reduce((sum, t) => sum + t.pointsDelta, 0);
      if (input.pointsDelta === 0) {
        return { ok: false, error: 'Số điểm giao dịch phải khác 0.' };
      }
      if (currentBal + input.pointsDelta < 0) {
        return { ok: false, error: 'Số dư điểm thưởng không đủ để đổi ưu đãi này.' };
      }
      const entry: LoyaltyTransaction = {
        ...input,
        id: `ly-${Date.now()}`,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setOverlay((prev) => ({ ...prev, loyaltyLedger: [entry, ...(prev.loyaltyLedger || defaultOverlay.loyaltyLedger)] }));
      appendAudit('LOYALTY_LEDGER', 'loyalty_transaction', entry.id, `${entry.type} (${entry.pointsDelta > 0 ? '+' : ''}${entry.pointsDelta} điểm)`);
      pushToast(`Đã ghi sổ cái điểm thưởng: ${entry.pointsDelta > 0 ? '+' : ''}${entry.pointsDelta} điểm.`, 'ok');
      return { ok: true };
    },
    [appendAudit, overlay.loyaltyLedger, pushToast],
  );

  const value: DenhubContextValue = {
    route,
    navigate,
    locale: overlay.locale,
    setLocale,
    tr,
    envMode: overlay.envMode,
    setEnvMode,
    dataset: baseDataset,
    activeAccount,
    switchAccount,
    switchActiveRole,
    appointments,
    patients,
    toothObservations,
    medicalRecords,
    treatmentPlans,
    invoices,
    inventoryLots,
    equipment,
    labOrders,
    marketplaceOrders: overlay.marketplaceOrders,
    courses,
    jobs,
    insuranceClaims,
    auditLogs,
    financialSeriesLive,
    notifications,
    reviews,
    branchTransfers,
    domainEvents,
    activeBranchId: overlay.activeBranchId,
    setActiveBranchId,
    favorites: overlay.favorites,
    toggleFavorite,
    compareIds: overlay.compareIds,
    toggleCompare,
    clearCompare,
    cart: overlay.cart,
    addToCart,
    updateCartQty,
    checkoutCart,
    bookAppointment,
    rescheduleAppointment,
    updateAppointmentStatus,
    registerPatient,
    saveToothObservation,
    createMedicalRecord,
    signMedicalRecord,
    amendMedicalRecord,
    approveTreatmentPlan,
    createInvoicePayment,
    adjustInventoryQty,
    verifySterilization,
    updateLabStage,
    createLabOrder,
    enrollCourse,
    completeCourseQuiz,
    applyJob,
    reviewInsuranceClaim,
    toggleLeadConsent,
    markNotificationRead,
    sendNotification,
    moderateReview,
    createBranchTransfer,
    advanceBranchTransfer,
    claimVoucher,
    claimedVouchers: overlay.claimedVouchers,
    toggleFeatureFlag,
    featureFlags: overlay.featureFlags,
    patientMarketingConsent: overlay.patientMarketingConsent,
    setPatientMarketingConsent: (val) => setOverlay((prev) => ({ ...prev, patientMarketingConsent: val })),
    dataExportRequestedAt: overlay.dataExportRequestedAt,
    requestDataExport,
    resetDemoData,
    marketplaceProducts,
    rfqs: overlay.rfqs || [],
    purchaseOrders: overlay.purchaseOrders || [],
    createMarketplaceProduct,
    createRfq,
    quoteRfq,
    convertRfqToPo,
    advancePurchaseOrder,
    createCourse,
    submitReview,
    pinnedRoutes: overlay.pinnedRoutes || defaultOverlay.pinnedRoutes,
    togglePinnedRoute,
    recentActivities,
    sessionLocked,
    lockSession,
    unlockSession,
    loyaltyLedger,
    loyaltyBalance,
    addLoyaltyTransaction,
    commandOpen,
    setCommandOpen,
    toasts,
    pushToast,
    dismissToast,
  };

  return <DenhubContext.Provider value={value}>{children}</DenhubContext.Provider>;
};

export function useDenhub() {
  const ctx = useContext(DenhubContext);
  if (!ctx) throw new Error('useDenhub must be used inside DenhubProvider');
  return ctx;
}
