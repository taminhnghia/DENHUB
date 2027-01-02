import React, { Suspense, lazy } from 'react';
import { DenhubProvider, useDenhub } from './services/store';
import { TopNav } from './components/layout/TopNav';
import { Footer } from './components/layout/Footer';
import { CommandPalette } from './components/layout/CommandPalette';
import { WorkspaceShell } from './components/layout/WorkspaceShell';
import { ToastList } from './components/ui/Primitives';
import { OfflineIndicator } from './components/ui/OfflineIndicator';
import { PWAUpdatePrompt } from './components/ui/PWAUpdatePrompt';

// HomePage loads eagerly for fastest first paint; heavy routes & map/chart workspaces are code-split
import { HomePage } from './pages/public/HomePage';

// Lazy-loaded public consumer portal pages
const ClinicsPage = lazy(() => import('./pages/public/ClinicsPage').then((m) => ({ default: m.ClinicsPage })));
const ClinicDetailPage = lazy(() => import('./pages/public/ClinicsPage').then((m) => ({ default: m.ClinicDetailPage })));
const DentistsPage = lazy(() => import('./pages/public/DentistsServicesPages').then((m) => ({ default: m.DentistsPage })));
const DentistDetailPage = lazy(() => import('./pages/public/DentistsServicesPages').then((m) => ({ default: m.DentistDetailPage })));
const ServicesPage = lazy(() => import('./pages/public/DentistsServicesPages').then((m) => ({ default: m.ServicesPage })));
const ServiceDetailPage = lazy(() => import('./pages/public/DentistsServicesPages').then((m) => ({ default: m.ServiceDetailPage })));
const SmartMapPage = lazy(() => import('./pages/public/SmartMapPage').then((m) => ({ default: m.SmartMapPage })));
const BookingPage = lazy(() => import('./pages/public/BookingPage').then((m) => ({ default: m.BookingPage })));
const MarketplacePage = lazy(() => import('./pages/public/MarketplacePage').then((m) => ({ default: m.MarketplacePage })));
const AcademyPage = lazy(() => import('./pages/public/AcademyCareersPages').then((m) => ({ default: m.AcademyPage })));
const CareersPage = lazy(() => import('./pages/public/AcademyCareersPages').then((m) => ({ default: m.CareersPage })));
const JournalPage = lazy(() => import('./pages/public/CommunityPages').then((m) => ({ default: m.JournalPage })));
const PromotionsPage = lazy(() => import('./pages/public/CommunityPages').then((m) => ({ default: m.PromotionsPage })));
const MembershipPage = lazy(() => import('./pages/public/CommunityPages').then((m) => ({ default: m.MembershipPage })));
const PatientAccountPage = lazy(() => import('./pages/public/PatientAccountPage').then((m) => ({ default: m.PatientAccountPage })));
const SmartToolsPage = lazy(() => import('./pages/public/SmartToolsPage').then((m) => ({ default: m.SmartToolsPage })));
const OnboardingPage = lazy(() => import('./pages/public/OnboardingPage').then((m) => ({ default: m.OnboardingPage })));

// Lazy-loaded workspace business pages
const ClinicOSPage = lazy(() => import('./pages/workspace/ClinicOSPage').then((m) => ({ default: m.ClinicOSPage })));
const OdontogramPage = lazy(() => import('./pages/workspace/OdontogramPage').then((m) => ({ default: m.OdontogramPage })));
const ImagingPage = lazy(() => import('./pages/workspace/ClinicalModulesPage').then((m) => ({ default: m.ImagingPage })));
const SpecialtiesPage = lazy(() => import('./pages/workspace/ClinicalModulesPage').then((m) => ({ default: m.SpecialtiesPage })));
const TreatmentPlansPage = lazy(() => import('./pages/workspace/ClinicalModulesPage').then((m) => ({ default: m.TreatmentPlansPage })));
const FinancePage = lazy(() => import('./pages/workspace/FinancePage').then((m) => ({ default: m.FinancePage })));
const InventoryPage = lazy(() => import('./pages/workspace/InventoryEquipmentPage').then((m) => ({ default: m.InventoryPage })));
const EquipmentPage = lazy(() => import('./pages/workspace/InventoryEquipmentPage').then((m) => ({ default: m.EquipmentPage })));
const LabWorkspacePage = lazy(() => import('./pages/workspace/LabWorkspacePage').then((m) => ({ default: m.LabWorkspacePage })));
const CrmPage = lazy(() => import('./pages/workspace/EnterpriseModulesPage').then((m) => ({ default: m.CrmPage })));
const HrPage = lazy(() => import('./pages/workspace/EnterpriseModulesPage').then((m) => ({ default: m.HrPage })));
const InsurancePage = lazy(() => import('./pages/workspace/EnterpriseModulesPage').then((m) => ({ default: m.InsurancePage })));
const AiAssistantPage = lazy(() => import('./pages/workspace/EnterpriseModulesPage').then((m) => ({ default: m.AiAssistantPage })));
const BiDashboardPage = lazy(() => import('./pages/workspace/AdminPlatformPage').then((m) => ({ default: m.BiDashboardPage })));
const MasterDataPage = lazy(() => import('./pages/workspace/AdminPlatformPage').then((m) => ({ default: m.MasterDataPage })));
const AdminPlatformPage = lazy(() => import('./pages/workspace/AdminPlatformPage').then((m) => ({ default: m.AdminPlatformPage })));
const GeoAdminPage = lazy(() => import('./pages/workspace/GeoAdminPage').then((m) => ({ default: m.GeoAdminPage })));
const Chain360Page = lazy(() => import('./pages/workspace/Chain360Page').then((m) => ({ default: m.Chain360Page })));
const CommunicationsPage = lazy(() => import('./pages/workspace/CommunicationsPage').then((m) => ({ default: m.CommunicationsPage })));
const ClinicalCommandPage = lazy(() => import('./pages/workspace/ClinicalCommandPage').then((m) => ({ default: m.ClinicalCommandPage })));
const CustomerZeroPage = lazy(() => import('./pages/workspace/CustomerZeroPage').then((m) => ({ default: m.CustomerZeroPage })));
const SystemSetupPage = lazy(() => import('./pages/workspace/SystemSetupPage').then((m) => ({ default: m.SystemSetupPage })));
const CmsAdminPage = lazy(() => import('./pages/workspace/CmsAdminPage').then((m) => ({ default: m.CmsAdminPage })));
const OwnerControlCenterPage = lazy(() => import('./pages/workspace/OwnerControlCenterPage').then((m) => ({ default: m.OwnerControlCenterPage })));

const RouteFallback: React.FC = () => (
  <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-10 space-y-4" aria-busy="true" aria-label="Đang tải phân hệ">
    <div className="h-6 w-56 bg-[#DCECE9] rounded animate-pulse" />
    <div className="h-4 w-80 bg-[#EFF7F6] rounded animate-pulse" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
      <div className="h-28 bg-white border border-[#D6E2E4] rounded-md animate-pulse" />
      <div className="h-28 bg-white border border-[#D6E2E4] rounded-md animate-pulse" />
      <div className="h-28 bg-white border border-[#D6E2E4] rounded-md animate-pulse" />
    </div>
  </div>
);

class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; message: string }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'Lỗi hiển thị không mong đợi.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F7FAFA] p-6">
          <div className="max-w-md w-full bg-white border border-[#D6E2E4] rounded-md p-6 text-center space-y-3">
            <p className="text-xs font-mono text-[#B42318]">DENHUB RECOVERY</p>
            <h1 className="text-lg font-bold text-[#0F2233]">Không thể hiển thị phân hệ này</h1>
            <p className="text-xs text-[#5D6F80]">{this.state.message}</p>
            <button
              onClick={() => window.location.assign('/')}
              className="px-4 py-2 text-xs font-medium bg-[#0B4F54] text-white rounded-md cursor-pointer"
            >
              Quay về trang chủ
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const RouterView: React.FC = () => {
  const { route, toasts, dismissToast, navigate } = useDenhub();

  const path = route.length > 1 && route.endsWith('/') ? route.slice(0, -1) : route;
  const cleanPath = path.split('?')[0];
  const isWorkspace =
    cleanPath === '/workspace' ||
    cleanPath.startsWith('/workspace/') ||
    cleanPath === '/admin/system/setup' ||
    cleanPath === '/admin/owner';

  const renderWorkspace = () => {
    switch (cleanPath) {
      case '/workspace':
      case '/workspace/clinic':
        return <ClinicOSPage />;
      case '/workspace/clinical-command':
        return <ClinicalCommandPage />;
      case '/workspace/odontogram':
        return <OdontogramPage />;
      case '/workspace/imaging':
        return <ImagingPage />;
      case '/workspace/specialties':
        return <SpecialtiesPage />;
      case '/workspace/treatment-plans':
        return <TreatmentPlansPage />;
      case '/workspace/finance':
        return <FinancePage />;
      case '/workspace/inventory':
        return <InventoryPage />;
      case '/workspace/equipment':
        return <EquipmentPage />;
      case '/workspace/lab':
        return <LabWorkspacePage />;
      case '/workspace/crm':
        return <CrmPage />;
      case '/workspace/hr':
        return <HrPage />;
      case '/workspace/insurance':
        return <InsurancePage />;
      case '/workspace/ai':
        return <AiAssistantPage />;
      case '/workspace/bi':
        return <BiDashboardPage />;
      case '/workspace/master-data':
        return <MasterDataPage />;
      case '/workspace/admin':
      case '/workspace/security':
        return <AdminPlatformPage />;
      case '/workspace/geo':
        return <GeoAdminPage />;
      case '/workspace/chain':
        return <Chain360Page />;
      case '/workspace/communications':
        return <CommunicationsPage />;
      case '/workspace/customer-zero':
        return <CustomerZeroPage />;
      case '/workspace/cms':
        return <CmsAdminPage />;
      case '/admin/system/setup':
        return <SystemSetupPage />;
      case '/admin/owner':
        return <OwnerControlCenterPage />;
      default:
        return <ClinicOSPage />;
    }
  };

  const renderPublic = () => {
    if (cleanPath === '/' || cleanPath === '') return <HomePage />;
    if (cleanPath === '/clinics') return <ClinicsPage />;
    if (cleanPath.startsWith('/clinics/')) return <ClinicDetailPage slug={cleanPath.replace('/clinics/', '')} />;
    if (cleanPath === '/dentists') return <DentistsPage />;
    if (cleanPath.startsWith('/dentists/')) return <DentistDetailPage slug={cleanPath.replace('/dentists/', '')} />;
    if (cleanPath === '/services') return <ServicesPage />;
    if (cleanPath.startsWith('/services/')) return <ServiceDetailPage slug={cleanPath.replace('/services/', '')} />;
    if (cleanPath === '/map') return <SmartMapPage />;
    if (cleanPath === '/booking') return <BookingPage />;
    if (cleanPath === '/marketplace') return <MarketplacePage />;
    if (cleanPath === '/academy') return <AcademyPage />;
    if (cleanPath === '/careers') return <CareersPage />;
    if (cleanPath === '/journal') return <JournalPage />;
    if (cleanPath === '/promotions') return <PromotionsPage />;
    if (cleanPath === '/membership') return <MembershipPage />;
    if (cleanPath === '/account') return <PatientAccountPage />;
    if (cleanPath === '/tools') return <SmartToolsPage />;
    if (cleanPath === '/onboarding' || cleanPath === '/register' || cleanPath === '/login') return <OnboardingPage />;

    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <p className="font-mono text-sm text-[#0B4F54]">404</p>
        <h1 className="text-xl font-bold text-[#0F2233] mt-1">Không tìm thấy trang yêu cầu</h1>
        <button
          onClick={() => navigate('/')}
          className="mt-5 px-4 py-2 text-sm font-medium bg-[#0B4F54] text-white rounded-md cursor-pointer"
        >
          Về trang chủ DENHUB
        </button>
      </div>
    );
  };

  return (
    <>
      {isWorkspace ? (
        <WorkspaceShell>
          <Suspense fallback={<RouteFallback />}>{renderWorkspace()}</Suspense>
        </WorkspaceShell>
      ) : (
        <div className="min-h-screen flex flex-col bg-[#F7FAFA]">
          <TopNav />
          <main className="flex-1">
            <Suspense fallback={<RouteFallback />}>{renderPublic()}</Suspense>
          </main>
          <Footer />
        </div>
      )}
      <CommandPalette />
      <OfflineIndicator />
      <PWAUpdatePrompt />
      <ToastList toasts={toasts} onDismiss={dismissToast} />
    </>
  );
};

export default function App() {
  return (
    <AppErrorBoundary>
      <DenhubProvider>
        <RouterView />
      </DenhubProvider>
    </AppErrorBoundary>
  );
}
