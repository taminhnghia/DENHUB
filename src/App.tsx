import React from 'react';
import { DenhubProvider, useDenhub } from './services/store';
import { TopNav } from './components/layout/TopNav';
import { Footer } from './components/layout/Footer';
import { CommandPalette } from './components/layout/CommandPalette';
import { WorkspaceShell } from './components/layout/WorkspaceShell';
import { ToastList } from './components/ui/Primitives';

// Public consumer portal pages
import { HomePage } from './pages/public/HomePage';
import { ClinicsPage, ClinicDetailPage } from './pages/public/ClinicsPage';
import { DentistsPage, DentistDetailPage, ServicesPage, ServiceDetailPage } from './pages/public/DentistsServicesPages';
import { SmartMapPage } from './pages/public/SmartMapPage';
import { BookingPage } from './pages/public/BookingPage';
import { MarketplacePage } from './pages/public/MarketplacePage';
import { AcademyPage, CareersPage } from './pages/public/AcademyCareersPages';
import { JournalPage, PromotionsPage, MembershipPage } from './pages/public/CommunityPages';
import { PatientAccountPage } from './pages/public/PatientAccountPage';
import { SmartToolsPage } from './pages/public/SmartToolsPage';

// Workspace business pages
import { ClinicOSPage } from './pages/workspace/ClinicOSPage';
import { OdontogramPage } from './pages/workspace/OdontogramPage';
import { ImagingPage, SpecialtiesPage, TreatmentPlansPage } from './pages/workspace/ClinicalModulesPage';
import { FinancePage } from './pages/workspace/FinancePage';
import { InventoryPage, EquipmentPage } from './pages/workspace/InventoryEquipmentPage';
import { LabWorkspacePage } from './pages/workspace/LabWorkspacePage';
import { CrmPage, HrPage, InsurancePage, AiAssistantPage } from './pages/workspace/EnterpriseModulesPage';
import { BiDashboardPage, MasterDataPage, AdminPlatformPage } from './pages/workspace/AdminPlatformPage';
import { GeoAdminPage } from './pages/workspace/GeoAdminPage';
import { Chain360Page } from './pages/workspace/Chain360Page';
import { CommunicationsPage } from './pages/workspace/CommunicationsPage';
import { ClinicalCommandPage } from './pages/workspace/ClinicalCommandPage';
import { CustomerZeroPage } from './pages/workspace/CustomerZeroPage';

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

  // Strip trailing slash except root
  const path = route.length > 1 && route.endsWith('/') ? route.slice(0, -1) : route;
  const cleanPath = path.split('?')[0];

  const isWorkspace = cleanPath === '/workspace' || cleanPath.startsWith('/workspace/');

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
        <WorkspaceShell>{renderWorkspace()}</WorkspaceShell>
      ) : (
        <div className="min-h-screen flex flex-col bg-[#F7FAFA]">
          <TopNav />
          <main className="flex-1">{renderPublic()}</main>
          <Footer />
        </div>
      )}
      <CommandPalette />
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
