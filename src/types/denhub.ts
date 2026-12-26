export type Locale = 'vi' | 'en' | 'zh-CN' | 'ja' | 'ko' | 'es';

export type EnvironmentMode = 'DEMO' | 'PRODUCTION';

export type RoleId =
  | 'guest'
  | 'patient'
  | 'family_manager'
  | 'dentist'
  | 'dental_assistant'
  | 'receptionist'
  | 'treatment_coordinator'
  | 'cashier'
  | 'clinic_manager'
  | 'clinic_owner'
  | 'branch_manager'
  | 'chain_admin'
  | 'inventory_manager'
  | 'procurement_manager'
  | 'accountant'
  | 'lab_technician'
  | 'lab_manager'
  | 'supplier'
  | 'marketplace_seller'
  | 'instructor'
  | 'student'
  | 'insurance_partner'
  | 'customer_support'
  | 'platform_admin'
  | 'super_admin';

export interface RoleDefinition {
  id: RoleId;
  workspaceGroup: 'consumer' | 'clinic' | 'finance' | 'inventory' | 'lab' | 'marketplace' | 'academy' | 'insurance' | 'admin';
  permissions: string[];
}

export interface DemoAccount {
  id: string;
  userId: string;
  name: string;
  email: string;
  roles: RoleId[];
  activeRole: RoleId;
  organizationId: string | null;
  branchId: string | null;
  patientId?: string;
  labId?: string;
  supplierId?: string;
  isDemo: true;
  titleKey: string;
}

export interface Organization {
  id: string;
  slug: string;
  name: string;
  type: 'chain' | 'clinic' | 'hospital' | 'laboratory' | 'supplier' | 'academy';
  verified: boolean;
  sponsored: boolean;
  isDemo: true;
  city: string;
  branchCount: number;
  subscriptionTier: 'free' | 'clinic' | 'professional' | 'enterprise';
  monthlyFeeVnd: number;
  status: 'active' | 'pending' | 'suspended';
  createdAt: string;
}

export interface Branch {
  id: string;
  organizationId: string;
  slug: string;
  name: string;
  entityKind: 'clinic' | 'hospital' | 'specialist' | 'lab' | 'supplier' | 'training' | 'emergency';
  city: string;
  district: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  openingHours: string;
  open24h: boolean;
  specialties: string[];
  priceBand: '$' | '$$' | '$$$';
  rating: number;
  reviewCount: number;
  chairCount: number;
  roomCount: number;
  verified: boolean;
  sponsored: boolean;
  image: string;
  isDemo: true;
  insuranceAccepted: string[];
  dentalTourismReady: boolean;
}

export interface Practitioner {
  id: string;
  organizationId: string;
  branchId: string;
  slug: string;
  name: string;
  title: string;
  specialty: string;
  secondarySpecialties: string[];
  yearsExperience: number;
  languages: Locale[];
  licenseCode: string; // Clearly fictional demo license
  licenseExpiresAt: string;
  consultationFeeVnd: number;
  rating: number;
  reviewCount: number;
  image: string;
  scheduleDays: string[];
  isDemo: true;
}

export interface DentalService {
  id: string;
  slug: string;
  code: string;
  category: string;
  specialty: string;
  nameVi: string;
  nameEn: string;
  durationMin: number;
  priceMinVnd: number;
  priceMaxVnd: number;
  warrantyMonths: number;
  stepsVi: string[];
  stepsEn: string[];
  descriptionVi?: string;
  descriptionEn?: string;
  preparationVi?: string;
  preparationEn?: string;
  followUpVi?: string;
  followUpEn?: string;
  requirementsVi?: string;
  requirementsEn?: string;
  faqVi?: { q: string; a: string }[];
  isFeatured: boolean;
}

export interface PatientRelationship {
  id: string;
  patientId: string;
  relatedName: string;
  relation: 'child' | 'spouse' | 'parent' | 'sibling';
  accessGranted: boolean;
  grantedAt: string;
}

export interface Patient {
  id: string;
  organizationId: string;
  branchId: string;
  code: string;
  fullName: string;
  dob: string;
  gender: 'M' | 'F' | 'O';
  phone: string;
  email: string;
  city: string;
  allergies: string[];
  medicalHistory: string[];
  membershipTier: 'standard' | 'silver' | 'gold' | 'family';
  rewardPoints: number;
  marketingConsent: boolean;
  photoPublicConsent: boolean;
  outstandingBalanceVnd: number;
  relationships: PatientRelationship[];
  isDemo: true;
  lastVisit: string;
}

export interface Chair {
  id: string;
  branchId: string;
  roomCode: string;
  name: string;
  status: 'available' | 'occupied' | 'sterilizing' | 'maintenance';
}

export type AppointmentStatus =
  | 'pending'
  | 'scheduled'
  | 'confirmed'
  | 'checked_in'
  | 'waiting'
  | 'in_consultation'
  | 'in_chair'
  | 'completed'
  | 'cancelled'
  | 'rescheduled'
  | 'no_show';

export interface Appointment {
  id: string;
  organizationId: string;
  branchId: string;
  patientId: string;
  practitionerId: string;
  chairId: string;
  serviceId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  durationMin: number;
  status: AppointmentStatus;
  source: 'consumer_portal' | 'reception' | 'phone' | 'followup';
  notes: string;
  createdAt: string;
}

export type ToothSurface = 'M' | 'D' | 'O' | 'B' | 'L' | 'whole';

export type ToothCondition =
  | 'healthy'
  | 'caries'
  | 'filling'
  | 'crown'
  | 'bridge'
  | 'implant'
  | 'root_canal'
  | 'missing'
  | 'extraction'
  | 'planned'
  | 'completed';

export type ToothRecordKind = 'observation' | 'existing' | 'proposed' | 'completed';

export interface ToothObservation {
  id: string;
  patientId: string;
  toothNumber: number; // FDI 11-48 or 51-85
  surface: ToothSurface;
  condition: ToothCondition;
  recordKind: ToothRecordKind;
  note: string;
  recordedBy: string;
  recordedAt: string;
  chartVersion: number;
}

export interface ClinicalRecordAmendment {
  id: string;
  amendedBy: string;
  amendedAt: string;
  reason: string;
  note: string;
}

export interface MedicalRecord {
  id: string;
  organizationId: string;
  patientId: string;
  practitionerId: string;
  encounterDate: string;
  diagnosisCode: string;
  diagnosisText: string;
  chiefComplaint: string;
  clinicalNotes: string;
  prescriptionSummary: string;
  signed: boolean;
  signedBy?: string;
  signedAt?: string;
  version: number;
  amendments: ClinicalRecordAmendment[];
}

export interface TreatmentItem {
  id: string;
  toothNumber?: number;
  serviceId: string;
  title: string;
  stage: number;
  optionGroup: 'standard' | 'premium';
  unitPriceVnd: number;
  discountVnd: number;
  status: 'proposed' | 'approved' | 'in_progress' | 'completed';
}

export interface TreatmentPlan {
  id: string;
  organizationId: string;
  branchId: string;
  patientId: string;
  practitionerId: string;
  title: string;
  version: number;
  status: 'draft' | 'presented' | 'approved' | 'in_progress' | 'completed' | 'declined';
  consentSigned: boolean;
  consentSignedAt?: string;
  depositRequiredVnd: number;
  installmentMonths: number;
  items: TreatmentItem[];
  createdAt: string;
}

export interface MedicalImageAsset {
  id: string;
  patientId: string;
  kind: 'panoramic' | 'periapical' | 'intraoral' | 'before' | 'after' | 'cbct_meta';
  title: string;
  capturedAt: string;
  modality: string;
  dicomStudyUid?: string;
  consentForSharing: boolean;
  annotations: string[];
  imageRef: string;
}

export interface Invoice {
  id: string;
  code: string;
  organizationId: string;
  branchId: string;
  patientId: string;
  practitionerId: string;
  serviceId: string;
  treatmentPlanId?: string;
  issueDate: string;
  subtotalVnd: number;
  discountVnd: number;
  taxVnd: number;
  totalVnd: number;
  paidVnd: number;
  status: 'unpaid' | 'partial' | 'paid' | 'refunded';
  paymentMethod: 'cash' | 'bank_transfer' | 'card' | 'payos_sim' | 'installment';
  immutableRef: string;
}

export interface MonthlyFinancialPoint {
  month: string; // YYYY-MM
  revenueVnd: number;
  expenseVnd: number;
  profitVnd: number;
  appointmentsCount: number;
  newPatients: number;
}

export interface InventoryLot {
  id: string;
  organizationId: string;
  branchId: string;
  sku: string;
  name: string;
  category: 'material' | 'consumable' | 'implant' | 'instrument' | 'medicine';
  warehouse: string;
  lotNumber: string;
  expiryDate: string;
  quantity: number;
  minLevel: number;
  unit: string;
  unitCostVnd: number;
  supplierId: string;
  recalled: boolean;
}

export interface StockMovement {
  id: string;
  lotId: string;
  type: 'receipt' | 'issue_treatment' | 'transfer' | 'adjustment';
  qtyDelta: number;
  reason: string;
  performedBy: string;
  createdAt: string;
}

export interface EquipmentItem {
  id: string;
  branchId: string;
  name: string;
  category: string;
  serialNumber: string;
  warrantyUntil: string;
  lastMaintenance: string;
  nextMaintenance: string;
  status: 'operational' | 'due_service' | 'repair' | 'sterilization_hold';
  sterilizationVerifiedAt?: string;
  downtimeHours: number;
}

export interface LabOrder {
  id: string;
  code: string;
  organizationId: string;
  branchId: string;
  labId: string;
  patientCode: string; // Minimum necessary info only (no full PII shared with lab!)
  dentistName: string;
  teeth: number[];
  restorationType: string;
  material: string;
  shade: string;
  stlFileName?: string;
  stage:
    | 'draft'
    | 'submitted'
    | 'accepted'
    | 'received'
    | 'cad_design'
    | 'milling'
    | 'in_production'
    | 'qc_glaze'
    | 'quality_review'
    | 'ready_for_delivery'
    | 'in_delivery'
    | 'delivered'
    | 'accepted_by_clinic'
    | 'remake'
    | 'remake_requested'
    | 'completed';
  technician: string;
  dueDate: string;
  priceVnd: number;
  warrantyMonths: number;
  notes: string;
}

export interface MarketplaceProduct {
  id: string;
  supplierId: string;
  supplierName: string;
  sku: string;
  name: string;
  category: 'equipment' | 'materials' | 'instruments' | 'consumables' | 'lab_service' | 'oral_care' | 'furniture' | 'tech' | 'training';
  retailPriceVnd: number;
  b2bPriceVnd: number;
  wholesaleMinQty: number;
  wholesalePriceVnd: number;
  stock: number;
  regulated: boolean;
  verifiedSupplier: boolean;
  rating: number;
  unit: string;
}

export interface CartItem {
  productId: string;
  qty: number;
  pricingTier: 'retail' | 'b2b' | 'wholesale';
}

export interface MarketplaceOrder {
  id: string;
  code: string;
  buyerName: string;
  items: { productId: string; name: string; qty: number; unitPriceVnd: number }[];
  totalVnd: number;
  commissionVnd: number;
  status: 'pending_payment' | 'paid_sim' | 'shipped' | 'delivered';
  idempotencyKey: string;
  createdAt: string;
}

export interface CourseItem {
  id: string;
  slug: string;
  title: string;
  instructor: string;
  provider: string;
  format: 'online' | 'workshop' | 'hybrid';
  hours: number;
  feeVnd: number;
  level: 'foundation' | 'intermediate' | 'advanced';
  enrolledCount: number;
  progressPct: number;
  enrolled: boolean;
  completed: boolean;
  quizQuestion: { q: string; options: string[]; answerIndex: number };
  accredited: false; // Platform completion certificate, distinct from official accreditation
  image: string;
}

export interface JobListing {
  id: string;
  organizationId: string;
  organizationName: string;
  title: string;
  roleType: 'dentist' | 'assistant' | 'lab_tech' | 'admin' | 'sales';
  city: string;
  salaryRange: string;
  employmentType: 'full_time' | 'part_time' | 'locum';
  postedAt: string;
  applied?: boolean;
}

export interface JournalArticle {
  id: string;
  slug: string;
  titleVi: string;
  titleEn: string;
  category: string;
  readMin: number;
  publishedAt: string;
  author: string;
  summaryVi: string;
  summaryEn: string;
  image: string;
}

export interface InsuranceClaim {
  id: string;
  patientName: string;
  providerName: string;
  policyCode: string;
  amountVnd: number;
  status: 'draft' | 'submitted' | 'under_review' | 'approved_manual' | 'rejected';
  submittedAt: string;
  reviewerNote: string;
}

export interface CrmLead {
  id: string;
  name: string;
  phone: string;
  interest: string;
  source: string;
  stage: 'new' | 'contacted' | 'booked' | 'converted' | 'lost';
  consentMarketing: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actor: string;
  role: RoleId;
  tenantId: string;
  action: string;
  entity: string;
  entityId: string;
  summary: string;
  timestamp: string;
}

export interface OrthoCase {
  id: string;
  patientName: string;
  modality: 'clear_aligner' | 'metal_bracket' | 'ceramic_bracket';
  currentTray: number;
  totalTrays: number;
  nextAdjustment: string;
  durationMonths: number;
  milestone: string;
}

export interface ImplantCase {
  id: string;
  patientName: string;
  toothNumber: number;
  brand: string;
  lotNumber: string;
  stage: 'planned' | 'surgical_placed' | 'osseointegration' | 'abutment' | 'crown_loaded';
  surgeryDate: string;
  warrantyYears: number;
}

export type DomainEventName =
  | 'AppointmentCreated'
  | 'AppointmentConfirmed'
  | 'PatientCheckedIn'
  | 'EncounterStarted'
  | 'TreatmentPlanApproved'
  | 'ProcedureCompleted'
  | 'InventoryConsumed'
  | 'LabOrderCreated'
  | 'LabOrderDelivered'
  | 'InvoiceIssued'
  | 'PaymentConfirmed'
  | 'TreatmentCompleted'
  | 'FollowUpScheduled';

export interface DomainEvent {
  id: string;
  name: DomainEventName;
  idempotencyKey: string;
  entityType: string;
  entityId: string;
  summary: string;
  status: 'processed' | 'retrying' | 'failed';
  attempts: number;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  channel: 'in_app' | 'email_sim' | 'sms_sim';
  category: 'appointment' | 'treatment' | 'payment' | 'lab' | 'marketplace' | 'system';
  title: string;
  body: string;
  recipient: string;
  read: boolean;
  privacySanitized: true;
  createdAt: string;
}

export interface ReviewItem {
  id: string;
  targetType: 'branch' | 'practitioner';
  targetId: string;
  authorLabel: string;
  rating: number;
  comment: string;
  verifiedVisit: boolean;
  status: 'approved' | 'pending' | 'hidden';
  createdAt: string;
}

export interface BranchTransfer {
  id: string;
  code: string;
  fromBranchId: string;
  toBranchId: string;
  sku: string;
  itemName: string;
  quantity: number;
  unit: string;
  status: 'requested' | 'in_transit' | 'received';
  createdAt: string;
}

export interface SupplierRfq {
  id: string;
  code: string;
  productId: string;
  productName: string;
  supplierId: string;
  supplierName: string;
  quantity: number;
  unit: string;
  quotedUnitPriceVnd: number;
  status: 'requested' | 'quoted' | 'converted_to_po';
  requester: string;
  createdAt: string;
}

export interface PurchaseOrder {
  id: string;
  code: string;
  rfqId?: string;
  supplierId: string;
  supplierName: string;
  itemName: string;
  quantity: number;
  unit: string;
  totalVnd: number;
  paidVnd: number;
  status: 'ordered' | 'in_transit' | 'received' | 'paid';
  branchId: string;
  createdAt: string;
}

export interface LoyaltyTransaction {
  id: string;
  patientId: string;
  type: 'earn_preventive' | 'earn_referral' | 'redeem_voucher' | 'gift_card_issue';
  pointsDelta: number; // Positive for earn, negative for redeem; append-only (no arbitrary balance edits)
  referenceCode: string;
  description: string;
  createdAt: string;
}
