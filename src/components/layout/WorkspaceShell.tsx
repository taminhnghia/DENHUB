import React, { useState } from 'react';
import {
  LayoutDashboard,
  Stethoscope,
  ScanLine,
  Layers,
  ClipboardList,
  Wallet,
  Package,
  Wrench,
  FlaskConical,
  Users,
  UserCheck,
  Shield,
  MessageSquare,
  BarChart3,
  Database,
  Lock,
  Menu,
  X,
  Command,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  LayoutGrid,
  Bell,
  GitBranch,
  MapPin,
  ClipboardCheck,
  Calculator,
  CheckSquare,
  Star,
  History,
  LogOut,
  Sun,
  Moon,
} from 'lucide-react';
import { ROLE_LABELS } from '../../services/authz';
import { useDenhub } from '../../services/store';
import { useTheme } from '../../hooks/useTheme';
import { LOCALES } from '../../i18n/translations';
import { WorkspaceLauncher } from './WorkspaceLauncher';

interface NavGroup {
  title: string;
  items: { path: string; label: string; icon: React.ComponentType<{ className?: string }> }[];
}

export const WorkspaceShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    route,
    navigate,
    tr,
    locale,
    setLocale,
    dataset,
    activeAccount,
    switchAccount,
    switchActiveRole,
    envMode,
    setEnvMode,
    resetDemoData,
    setCommandOpen,
    activeBranchId,
    setActiveBranchId,
    notifications,
    pinnedRoutes,
    togglePinnedRoute,
    recentActivities,
    sessionLocked,
    lockSession,
    unlockSession,
  } = useDenhub();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [recentOpen, setRecentOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const unreadCount = notifications.filter((n) => !n.read).length;
  const isPinned = pinnedRoutes.includes(route);
  const orgBranches = dataset.branches.filter(
    (b) => !activeAccount.organizationId || b.organizationId === activeAccount.organizationId,
  );

  const groups: NavGroup[] = [
    {
      title: 'DENHUB Clinic',
      items: [
        { path: '/workspace/clinic', label: tr('wsClinic'), icon: LayoutDashboard },
        { path: '/workspace/clinical-command', label: locale === 'vi' ? 'Trung tâm lâm sàng' : 'Clinical Command', icon: ClipboardCheck },
        { path: '/workspace/odontogram', label: tr('wsOdontogram'), icon: Stethoscope },
        { path: '/workspace/imaging', label: tr('wsImaging'), icon: ScanLine },
        { path: '/workspace/specialties', label: tr('wsSpecialties'), icon: Layers },
        { path: '/workspace/treatment-plans', label: tr('wsPlans'), icon: ClipboardList },
        { path: '/workspace/finance', label: tr('wsFinance'), icon: Wallet },
        { path: '/workspace/chain', label: locale === 'vi' ? 'Chuỗi đa chi nhánh' : 'Multi-Branch Chain', icon: GitBranch },
      ],
    },
    {
      title: 'DENHUB Trade',
      items: [
        { path: '/marketplace', label: tr('navMarketplace'), icon: Package },
        { path: '/workspace/inventory', label: tr('wsInventory'), icon: Package },
        { path: '/workspace/equipment', label: tr('wsEquipment'), icon: Wrench },
        { path: '/workspace/lab', label: tr('wsLab'), icon: FlaskConical },
        { path: '/workspace/insurance', label: tr('wsInsurance'), icon: Shield },
      ],
    },
    {
      title: 'DENHUB Life',
      items: [
        { path: '/workspace/crm', label: tr('wsCrm'), icon: Users },
        { path: '/workspace/hr', label: tr('wsHr'), icon: UserCheck },
        { path: '/workspace/communications', label: locale === 'vi' ? 'Thông báo & Đẩy' : 'Notifications & Push', icon: Bell },
        { path: '/workspace/geo', label: 'GEO & Connect Map', icon: MapPin },
        { path: '/tools', label: locale === 'vi' ? 'Công cụ DT01–DT20' : 'Smart Tools DT01–DT20', icon: Calculator },
      ],
    },
    {
      title: 'DENHUB Control',
      items: [
        { path: '/admin/owner', label: locale === 'vi' ? 'Owner Center (TIM)' : 'Owner Center (TIM)', icon: Shield },
        { path: '/workspace/cms', label: locale === 'vi' ? 'CMS & Ưu đãi' : 'CMS & Offers', icon: ClipboardList },
        { path: '/workspace/bi', label: tr('wsBi'), icon: BarChart3 },
        { path: '/workspace/ai', label: tr('wsAi'), icon: MessageSquare },
        { path: '/workspace/customer-zero', label: 'Customer Zero', icon: CheckSquare },
        { path: '/workspace/master-data', label: tr('wsMasterData'), icon: Database },
        { path: '/workspace/admin', label: tr('wsAdmin'), icon: Lock },
        { path: '/admin/system/setup', label: locale === 'vi' ? 'Thiết lập hệ thống' : 'System Setup', icon: Wrench },
      ],
    },
  ];

  const renderSidebarBody = (compact: boolean) => (
    <div className="flex flex-col h-full">
      <div className="h-14 px-3.5 flex items-center justify-between border-b border-[#D6E2E4] shrink-0">
        {!compact ? (
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-[#0B4F54] cursor-pointer"
          >
            <img
              src="/favicon.svg"
              alt="DENHUB logo"
              className="w-7 h-7 rounded-md shrink-0"
              referrerPolicy="no-referrer"
            />
            <span>DENHUB</span>
          </button>
        ) : (
          <button onClick={() => navigate('/')} title="DENHUB" className="cursor-pointer mx-auto">
            <img
              src="/favicon.svg"
              alt="DENHUB logo"
              className="w-7 h-7 rounded-md shrink-0"
              referrerPolicy="no-referrer"
            />
          </button>
        )}
        <button
          onClick={() => (mobileOpen ? setMobileOpen(false) : setCollapsed((c) => !c))}
          className="p-1.5 rounded hover:bg-[#EFF7F6] text-[#3E5163] cursor-pointer"
          aria-label="Thu gọn thanh bên"
        >
          {mobileOpen ? <X className="w-4 h-4" /> : compact ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-3 px-2 space-y-5">
        {!compact && pinnedRoutes.length > 0 && (
          <div>
            <p className="px-2.5 mb-1.5 text-[11px] font-medium text-[#5D6F80]">Lối tắt đã ghim</p>
            <div className="space-y-0.5">
              {pinnedRoutes.map((p) => {
                const match = groups.flatMap((g) => g.items).find((it) => it.path === p);
                return (
                  <button
                    key={p}
                    onClick={() => {
                      navigate(p);
                      setMobileOpen(false);
                    }}
                    className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs cursor-pointer ${
                      route === p ? 'bg-[#EFF7F6] text-[#0B4F54] font-semibold' : 'text-[#3E5163] hover:bg-[#EFF7F6]'
                    }`}
                  >
                    <Star className="w-3.5 h-3.5 shrink-0 text-[#A65C08] fill-[#A65C08]" />
                    <span className="truncate">{match?.label || p}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {groups.map((grp) => (
          <div key={grp.title}>
            {!compact && <p className="px-2.5 mb-1.5 text-[11px] font-medium text-[#5D6F80]">{grp.title}</p>}
            <div className="space-y-0.5">
              {grp.items.map((item) => {
                const Icon = item.icon;
                const active = route === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => {
                      navigate(item.path);
                      setMobileOpen(false);
                    }}
                    title={item.label}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-medium cursor-pointer ${
                      active ? 'bg-[#0B4F54] text-white' : 'text-[#3E5163] hover:bg-[#EFF7F6] hover:text-[#0F2233]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {!compact && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 border-t border-[#D6E2E4] space-y-2 shrink-0">
        <button
          onClick={() => navigate('/')}
          className="w-full flex items-center justify-center gap-2 px-2.5 py-2 text-xs font-medium text-[#0B4F54] bg-[#EFF7F6] rounded-md hover:bg-[#DCECE9] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
          {!compact && <span>{tr('consumerPortal')}</span>}
        </button>
        {!compact && envMode === 'DEMO' && (
          <button
            onClick={resetDemoData}
            className="w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[11px] text-[#5D6F80] hover:text-[#0F2233] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> {tr('resetDemo')}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7FAFA]">
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:block bg-white border-r border-[#D6E2E4] shrink-0 transition-[width] ${collapsed ? 'w-[60px]' : 'w-[248px]'}`}>
        <div className="sticky top-0 h-screen">{renderSidebarBody(collapsed)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[260px] bg-white border-r border-[#D6E2E4] h-full">{renderSidebarBody(false)}</div>
          <button className="flex-1 bg-[#0F2233]/40" onClick={() => setMobileOpen(false)} aria-label="Đóng menu" />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-[#D6E2E4] px-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setMobileOpen(true)} className="lg:hidden p-1.5 rounded border border-[#D6E2E4] cursor-pointer" aria-label="Mở menu">
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-sm font-semibold text-[#0F2233] truncate">{tr('workspaceTitle')}</span>
            <span className="hidden sm:inline text-xs text-[#5D6F80]">/</span>
            <span className="hidden sm:inline text-xs text-[#0B4F54] font-medium truncate">
              {ROLE_LABELS[activeAccount.activeRole]?.[locale === 'vi' ? 'vi' : 'en'] || activeAccount.activeRole}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setLauncherOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs bg-[#EFF7F6] text-[#0B4F54] border border-[#D6E2E4] rounded hover:border-[#0B4F54] cursor-pointer"
              title="Chuyển không gian làm việc"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Ứng dụng</span>
            </button>

            <button
              onClick={() => navigate('/workspace/communications')}
              className="relative p-1.5 rounded border border-[#D6E2E4] bg-white hover:border-[#0B4F54] cursor-pointer"
              aria-label="Thông báo"
            >
              <Bell className="w-3.5 h-3.5 text-[#3E5163]" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#B42318] text-white text-[10px] font-mono flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              onClick={() => togglePinnedRoute(route)}
              className={`p-1.5 rounded border cursor-pointer ${
                isPinned ? 'border-[#A65C08] bg-[#FFF8EB] text-[#A65C08]' : 'border-[#D6E2E4] bg-white text-[#5D6F80] hover:border-[#0B4F54]'
              }`}
              title={isPinned ? 'Bỏ ghim trang hiện tại' : 'Ghim trang hiện tại'}
              aria-label="Ghim lối tắt"
            >
              <Star className={`w-3.5 h-3.5 ${isPinned ? 'fill-[#A65C08]' : ''}`} />
            </button>

            <div className="relative">
              <button
                onClick={() => setRecentOpen((v) => !v)}
                className="p-1.5 rounded border border-[#D6E2E4] bg-white hover:border-[#0B4F54] cursor-pointer"
                title="Hoạt động gần đây"
                aria-label="Hoạt động gần đây"
              >
                <History className="w-3.5 h-3.5 text-[#3E5163]" />
              </button>
              {recentOpen && (
                <div className="absolute right-0 mt-1.5 w-60 bg-white border border-[#D6E2E4] rounded-md shadow-sm z-40 py-1.5">
                  <p className="px-3 py-1 text-[11px] font-medium text-[#5D6F80] border-b border-[#EFF7F6]">Truy cập gần đây</p>
                  {recentActivities.map((act) => (
                    <button
                      key={`${act.path}-${act.timestamp}`}
                      onClick={() => {
                        navigate(act.path);
                        setRecentOpen(false);
                      }}
                      className="w-full px-3 py-1.5 text-left text-xs hover:bg-[#EFF7F6] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="truncate text-[#0F2233]">{act.path}</span>
                      <span className="text-[10px] font-mono text-[#5D6F80] shrink-0">{act.timestamp}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setCommandOpen(true)}
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs bg-[#F7FAFA] border border-[#D6E2E4] rounded hover:border-[#0B4F54] cursor-pointer"
            >
              <Command className="w-3.5 h-3.5" /> Ctrl+K
            </button>

            <button
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="p-1.5 rounded border border-[#D6E2E4] bg-white text-[#3E5163] hover:border-[#0B4F54] cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            <select
              value={locale}
              onChange={(e) => setLocale(e.target.value as typeof locale)}
              aria-label="Language"
              className="h-8 px-1.5 text-xs bg-[#F7FAFA] border border-[#D6E2E4] rounded cursor-pointer"
            >
              {LOCALES.map((l) => <option key={l.code} value={l.code}>{l.short}</option>)}
            </select>

            {envMode === 'DEMO' && (
              <>
                {orgBranches.length > 1 && (
                  <select
                    value={activeBranchId || ''}
                    onChange={(e) => setActiveBranchId(e.target.value || null)}
                    aria-label="Chi nhánh"
                    className="hidden 2xl:block h-8 px-2 text-xs bg-white border border-[#D6E2E4] rounded max-w-[165px] cursor-pointer"
                  >
                    <option value="">Tất cả chi nhánh</option>
                    {orgBranches.map((br) => (
                      <option key={br.id} value={br.id}>{br.district}, {br.city}</option>
                    ))}
                  </select>
                )}
                <select
                  value={activeAccount.id}
                  onChange={(e) => switchAccount(e.target.value)}
                  aria-label="Account"
                  className="hidden sm:block h-8 px-2 text-xs bg-[#F7FAFA] border border-[#D6E2E4] rounded max-w-[150px] cursor-pointer"
                >
                  {dataset.demoAccounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>{acc.name}</option>
                  ))}
                </select>
                {activeAccount.roles.length > 1 && (
                  <select
                    value={activeAccount.activeRole}
                    onChange={(e) => switchActiveRole(e.target.value as typeof activeAccount.activeRole)}
                    aria-label="Role"
                    className="hidden xl:block h-8 px-2 text-xs bg-[#EFF7F6] border border-[#D6E2E4] rounded cursor-pointer"
                  >
                    {activeAccount.roles.map((r) => (
                      <option key={r} value={r}>{ROLE_LABELS[r]?.vi || r}</option>
                    ))}
                  </select>
                )}
              </>
            )}

            <button
              onClick={() => setEnvMode(envMode === 'DEMO' ? 'PRODUCTION' : 'DEMO')}
              className={`h-8 px-2.5 text-xs font-medium rounded border cursor-pointer whitespace-nowrap ${
                envMode === 'PRODUCTION' ? 'bg-[#A65C08] text-white border-[#A65C08]' : 'bg-white text-[#0F2233] border-[#D6E2E4]'
              }`}
            >
              {envMode === 'DEMO' ? 'DEMO' : 'BẢO VỆ PROD'}
            </button>

            <button
              onClick={lockSession}
              className="p-1.5 rounded border border-[#D6E2E4] bg-white text-[#5D6F80] hover:border-[#B42318] hover:text-[#B42318] cursor-pointer"
              title="Đăng xuất / Khóa phiên"
              aria-label="Khóa phiên"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {envMode === 'PRODUCTION' && (
          <div className="bg-[#FEF3F2] border-b border-[#FECDCA] px-4 py-2 text-xs text-[#B42318]">
            {tr('prodGuardMsg')}
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {sessionLocked ? (
            <div className="max-w-md mx-auto my-20 bg-white border border-[#D6E2E4] rounded-md p-6 text-center space-y-3">
              <Lock className="w-8 h-8 text-[#0B4F54] mx-auto" />
              <h2 className="text-base font-bold text-[#0F2233]">Phiên làm việc đã khóa an toàn</h2>
              <p className="text-xs text-[#5D6F80]">
                Trong môi trường PRODUCTION thật, hết hạn phiên sẽ yêu cầu xác thực lại qua Supabase Auth & MFA. Ở bản DEMO, bạn có thể khôi phục phiên để tiếp tục kiểm thử.
              </p>
              <div className="flex justify-center gap-2 pt-2">
                <button
                  onClick={unlockSession}
                  className="px-4 py-2 text-xs font-medium bg-[#0B4F54] text-white rounded-md cursor-pointer"
                >
                  Khôi phục phiên DEMO
                </button>
                <button
                  onClick={() => navigate('/')}
                  className="px-4 py-2 text-xs font-medium border border-[#D6E2E4] text-[#0F2233] rounded-md cursor-pointer"
                >
                  Về cổng công khai
                </button>
              </div>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
      <WorkspaceLauncher open={launcherOpen} onClose={() => setLauncherOpen(false)} />
    </div>
  );
};
