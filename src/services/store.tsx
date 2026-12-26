import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { buildDeterministicDataset, type DenhubDataset } from '../data/seedData';
import { t, type TranslationKeys } from '../i18n/translations';
import { calcInvoiceTotals, createIdempotencyKey } from './adapters';
import type {
  Appointment,
  AppointmentStatus,
  AuditLog,
  CartItem,
  DemoAccount,
  EnvironmentMode,
  EquipmentItem,
  InsuranceClaim,
  Invoice,
  LabOrder,
  Locale,
  MarketplaceOrder,
  MedicalRecord,
  Patient,
  RoleId,
  ToothObservation,
  TreatmentPlan,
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
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  registerPatient: (input: Omit<Patient, 'id' | 'code' | 'isDemo' | 'relationships' | 'rewardPoints' | 'outstandingBalanceVnd' | 'lastVisit'>) => Patient;
  saveToothObservation: (obs: Omit<ToothObservation, 'id' | 'recordedAt' | 'chartVersion'>) => void;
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
  claimVoucher: (code: string) => void;
  claimedVouchers: string[];
  toggleFeatureFlag: (flag: string) => void;
  featureFlags: Record<string, boolean>;
  patientMarketingConsent: boolean;
  setPatientMarketingConsent: (val: boolean) => void;
  dataExportRequestedAt: string | null;
  requestDataExport: () => void;
  resetDemoData: () => void;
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
      setOverlay((prev) => ({ ...prev, auditLogs: [entry, ...prev.auditLogs].slice(0, 80) }));
    },
    [activeRoleOverride, baseDataset.demoAccounts, overlay.activeAccountId],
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
      if (overlay.envMode === 'PRODUCTION') return;
      setActiveRoleOverride(role);
    },
    [overlay.envMode],
  );

  // Derived merged datasets
  const patients = useMemo(
    () => [...overlay.customPatients, ...baseDataset.patients],
    [baseDataset.patients, overlay.customPatients],
  );

  const appointments = useMemo(() => {
    const merged = [...overlay.customAppointments, ...baseDataset.appointments];
    return merged.map((a) => (overlay.statusOverrides[a.id] ? { ...a, status: overlay.statusOverrides[a.id] } : a));
  }, [baseDataset.appointments, overlay.customAppointments, overlay.statusOverrides]);

  const toothObservations = useMemo(
    () => [...overlay.toothObservations, ...baseDataset.toothObservations],
    [baseDataset.toothObservations, overlay.toothObservations],
  );

  const medicalRecords = useMemo(
    () => (overlay.medicalRecords.length > 0 ? overlay.medicalRecords : baseDataset.medicalRecords),
    [baseDataset.medicalRecords, overlay.medicalRecords],
  );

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

  const courses = useMemo(
    () =>
      baseDataset.courses.map((c) => {
        const ov = overlay.enrolledCourseIds[c.id];
        return ov ? { ...c, enrolled: true, progressPct: ov.progressPct, completed: ov.completed } : c;
      }),
    [baseDataset.courses, overlay.enrolledCourseIds],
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
          const p = baseDataset.marketplaceProducts.find((x) => x.id === c.productId);
          if (!p) return null;
          const unit = c.qty >= p.wholesaleMinQty ? p.wholesalePriceVnd : c.pricingTier === 'retail' ? p.retailPriceVnd : p.b2bPriceVnd;
          return { productId: p.id, name: p.name, qty: c.qty, unitPriceVnd: unit };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);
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
    [activeAccount.name, appendAudit, baseDataset.marketplaceProducts, overlay.cart, overlay.envMode, pushToast],
  );

  const bookAppointment = useCallback(
    (input: Omit<Appointment, 'id' | 'createdAt' | 'status'>) => {
      // Server-style conflict detection: prevent overlapping dentist OR chair on same date & slot
      const conflict = appointments.find(
        (a) =>
          a.status !== 'cancelled' &&
          a.date === input.date &&
          a.startTime === input.startTime &&
          (a.practitionerId === input.practitionerId || a.chairId === input.chairId),
      );
      if (conflict) {
        return { ok: false, error: t(overlay.locale, 'conflictError') };
      }
      const created: Appointment = {
        ...input,
        id: `apt-new-${Date.now()}`,
        status: 'confirmed',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setOverlay((prev) => ({ ...prev, customAppointments: [created, ...prev.customAppointments] }));
      appendAudit('CREATE_APPOINTMENT', 'appointment', created.id, `Đặt lịch ${created.date} ${created.startTime}`);
      pushToast(t(overlay.locale, 'bookingSuccess'), 'ok');
      return { ok: true, appointment: created };
    },
    [appendAudit, appointments, overlay.locale, pushToast],
  );

  const updateAppointmentStatus = useCallback(
    (id: string, status: AppointmentStatus) => {
      setOverlay((prev) => ({ ...prev, statusOverrides: { ...prev.statusOverrides, [id]: status } }));
      appendAudit('UPDATE_APT_STATUS', 'appointment', id, `Chuyển trạng thái sang ${status}`);
      pushToast('Đã cập nhật trạng thái lịch hẹn.', 'info');
    },
    [appendAudit, pushToast],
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

  const amendMedicalRecord = useCallback(
    (recordId: string, reason: string, note: string) => {
      const current = medicalRecords;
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
      setOverlay((prev) => ({ ...prev, medicalRecords: updated }));
      appendAudit('AMEND_EHR', 'medical_record', recordId, `Phụ lục hồ sơ: ${reason}`);
      pushToast('Đã bổ sung phụ lục phiên bản mới (không ghi đè bản gốc).', 'ok');
    },
    [activeAccount.name, appendAudit, medicalRecords, pushToast],
  );

  const approveTreatmentPlan = useCallback(
    (planId: string) => {
      const signedAt = new Date().toISOString().slice(0, 10);
      setOverlay((prev) => ({ ...prev, planApprovals: { ...prev.planApprovals, [planId]: { approved: true, signedAt } } }));
      appendAudit('APPROVE_PLAN', 'treatment_plan', planId, 'Bệnh nhân phê duyệt kế hoạch & ký đồng thuận');
      pushToast('Đã ghi nhận phê duyệt và đồng thuận điện tử.', 'ok');
    },
    [appendAudit, pushToast],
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
      pushToast('Đã ghi nhận thanh toán mô phỏng vào sổ cái.', 'ok');
    },
    [appendAudit, invoices, pushToast],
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
      pushToast(`Cập nhật tồn kho lô ${lot.lotNumber}: ${nextQty} ${lot.unit}.`, 'ok');
      return { ok: true };
    },
    [appendAudit, inventoryLots, pushToast],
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
      pushToast('Đã cập nhật tiến độ đơn Labo.', 'ok');
    },
    [appendAudit, pushToast],
  );

  const createLabOrder = useCallback(
    (input: Omit<LabOrder, 'id' | 'code' | 'stage'>) => {
      const order: LabOrder = {
        ...input,
        id: `lo-new-${Date.now()}`,
        code: `LAB-${Math.floor(2700 + Math.random() * 7000)}`,
        stage: 'received',
      };
      setOverlay((prev) => ({ ...prev, customLabOrders: [order, ...prev.customLabOrders] }));
      appendAudit('CREATE_LAB_ORDER', 'lab_order', order.id, `Tạo đơn Labo ${order.code} (chỉ gửi mã BN ${order.patientCode})`);
      pushToast(`Đã tạo đơn Labo ${order.code}.`, 'ok');
      return order;
    },
    [appendAudit, pushToast],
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
    updateAppointmentStatus,
    registerPatient,
    saveToothObservation,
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
    claimVoucher,
    claimedVouchers: overlay.claimedVouchers,
    toggleFeatureFlag,
    featureFlags: overlay.featureFlags,
    patientMarketingConsent: overlay.patientMarketingConsent,
    setPatientMarketingConsent: (val) => setOverlay((prev) => ({ ...prev, patientMarketingConsent: val })),
    dataExportRequestedAt: overlay.dataExportRequestedAt,
    requestDataExport,
    resetDemoData,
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
