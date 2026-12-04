import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  Boxes,
  ExternalLink,
  FileText,
  FolderTree,
  Globe,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  Moon,
  Package,
  Settings,
  ShoppingCart,
  Sun,
  Tag,
  Truck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { TranslationKey } from '../i18n';
import { canAccessModule, useAdminApi, type AdminModuleKey } from './adminApi';
import { AdminOverview } from './AdminOverview';
import { AdminProducts } from './AdminProducts';
import { AdminCategories } from './AdminCategories';
import { AdminOrders } from './AdminOrders';
import { AdminTracking } from './AdminTracking';
import { AdminCustomers } from './AdminCustomers';
import { AdminInventory } from './AdminInventory';
import { AdminHomepageBuilder } from './AdminHomepageBuilder';
import { AdminCmsPages } from './AdminCmsPages';
import { AdminCoupons } from './AdminCoupons';
import { AdminSettings } from './AdminSettings';
import { AdminUsers } from './AdminUsers';
import { AdminReports } from './AdminReports';
import type { NotificationItem } from '../types';

const NAV_ITEMS: Array<{ key: AdminModuleKey; labelKey: TranslationKey; icon: React.ComponentType<{ className?: string }> }> = [
  { key: 'overview', labelKey: 'adminOverview', icon: LayoutDashboard },
  { key: 'orders', labelKey: 'adminOrders', icon: ShoppingCart },
  { key: 'tracking', labelKey: 'adminTracking', icon: Truck },
  { key: 'products', labelKey: 'adminProducts', icon: Package },
  { key: 'categories', labelKey: 'adminCategories', icon: FolderTree },
  { key: 'inventory', labelKey: 'adminInventory', icon: Boxes },
  { key: 'customers', labelKey: 'adminCustomers', icon: Users },
  { key: 'coupons', labelKey: 'adminCoupons', icon: Tag },
  { key: 'homepage', labelKey: 'adminHomepage', icon: LayoutTemplate },
  { key: 'cms', labelKey: 'adminCms', icon: FileText },
  { key: 'reports', labelKey: 'adminReports', icon: BarChart3 },
  { key: 'settings', labelKey: 'adminSettings', icon: Settings },
  { key: 'users', labelKey: 'adminUsers', icon: UserCog },
];

export function AdminLayout() {
  const { adminUser, logoutAdmin, navigate, route, settings, toggleLang, t } = useStore();
  const { adminFetch } = useAdminApi();

  const [activeMod, setActiveMod] = useState<AdminModuleKey>(() => {
    const clean = route.split('?')[0];
    if (clean.startsWith('/admin/')) {
      const seg = clean.slice('/admin/'.length) as AdminModuleKey;
      if (NAV_ITEMS.some((i) => i.key === seg)) return seg;
    }
    return 'overview';
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => document.documentElement.classList.contains('dark'));
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    return () => {
      document.documentElement.classList.remove('dark');
    };
  }, [darkMode]);

  const loadNotifications = async () => {
    try {
      const res = await adminFetch<{ notifications: NotificationItem[] }>('/api/admin/overview');
      setNotifications(res.notifications || []);
    } catch {
      // ignore if user lacks overview permission
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const markNotificationsRead = async () => {
    try {
      await adminFetch('/api/admin/notifications/read', { method: 'POST' });
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
    } catch {
      // ignore transient network failure
    }
  };

  const role = adminUser?.role || 'admin';
  const permittedNav = NAV_ITEMS.filter((item) => canAccessModule(role, item.key));
  const currentLabelKey = NAV_ITEMS.find((i) => i.key === activeMod)?.labelKey || 'adminOverview';

  const renderModule = () => {
    if (!canAccessModule(role, activeMod)) {
      return <AdminOverview onNavigateModule={setActiveMod} />;
    }
    switch (activeMod) {
      case 'overview':
        return <AdminOverview onNavigateModule={setActiveMod} />;
      case 'products':
        return <AdminProducts />;
      case 'categories':
        return <AdminCategories />;
      case 'orders':
        return <AdminOrders />;
      case 'tracking':
        return <AdminTracking />;
      case 'customers':
        return <AdminCustomers />;
      case 'inventory':
        return <AdminInventory />;
      case 'homepage':
        return <AdminHomepageBuilder />;
      case 'cms':
        return <AdminCmsPages />;
      case 'coupons':
        return <AdminCoupons />;
      case 'settings':
        return <AdminSettings />;
      case 'users':
        return <AdminUsers />;
      case 'reports':
        return <AdminReports />;
      default:
        return <AdminOverview onNavigateModule={setActiveMod} />;
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-950 border-e border-zinc-200 dark:border-zinc-800">
      <div className="h-16 px-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src={settings?.general.logoUrl || '/assets/aistudio/image_f3d125c1.png'}
            alt="13PlayX"
            className="w-8 h-8 rounded-lg bg-black object-cover"
          />
          <div>
            <span className="font-display font-extrabold text-base text-zinc-950 dark:text-white block leading-none">
              13PlayX
            </span>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">{t('adminSub')}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close menu"
          className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {permittedNav.map((item) => {
          const Icon = item.icon;
          const isActive = activeMod === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setActiveMod(item.key);
                setSidebarOpen(false);
              }}
              className={`w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-zinc-950 dark:bg-white text-white dark:text-zinc-950'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-950 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{t(item.labelKey)}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-zinc-200 dark:border-zinc-800 space-y-1">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="w-full min-h-[42px] flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
        >
          <ExternalLink className="w-4 h-4" />
          <span>{t('adminViewStore')}</span>
        </button>
        <button
          type="button"
          onClick={logoutAdmin}
          className="w-full min-h-[42px] flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>{t('adminSignOut')}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-950 dark:text-zinc-100 flex overflow-x-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-[1px]" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-[82vw] max-w-[300px] h-full z-10 shadow-2xl">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-14 sm:h-16 bg-white/95 dark:bg-zinc-950/95 backdrop-blur border-b border-zinc-200 dark:border-zinc-800 px-3.5 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 no-print">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-zinc-500 dark:text-zinc-400 min-w-0">
              <span className="hidden sm:inline shrink-0">13PlayX</span>
              <span className="hidden sm:inline shrink-0">/</span>
              <span className="font-display font-bold text-sm sm:text-xs text-zinc-950 dark:text-white truncate">
                {t(currentLabelKey)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Language Toggle */}
            <button
              type="button"
              onClick={toggleLang}
              aria-label={t('langSwitchAria')}
              className="inline-flex items-center gap-1.5 px-2.5 h-9 sm:h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{t('langSwitchBtn')}</span>
            </button>

            {/* Theme Switch */}
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label="Toggle Dark Mode"
              className="w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label={t('adminNotifications')}
                className="relative w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -end-1 min-w-[16px] h-4 px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                  <div className="fixed sm:absolute top-15 sm:top-full sm:mt-2 inset-x-3 sm:inset-x-auto sm:end-0 sm:w-80 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xl p-3 z-50">
                    <div className="flex items-center justify-between pb-2 border-b border-zinc-100 dark:border-zinc-800">
                      <span className="text-xs font-bold text-zinc-950 dark:text-white">{t('adminNotifications')}</span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markNotificationsRead}
                          className="text-[11px] font-semibold text-zinc-500 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
                        >
                          {t('adminMarkAllRead')}
                        </button>
                      )}
                    </div>
                    <div className="max-h-64 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800">
                      {notifications.length === 0 ? (
                        <p className="py-6 text-center text-xs text-zinc-500">{t('adminNoNotifications')}</p>
                      ) : (
                        notifications.map((n) => (
                          <div key={n.id} className="py-2.5 text-xs">
                            <p className={`font-semibold ${n.is_read ? 'text-zinc-600 dark:text-zinc-400' : 'text-zinc-950 dark:text-white'}`}>
                              {n.title}
                            </p>
                            <p className="text-zinc-500 dark:text-zinc-400 mt-0.5">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Staff Badge */}
            <div className="hidden sm:flex items-center gap-2 ps-2 border-s border-zinc-200 dark:border-zinc-800">
              <div className="text-end">
                <p className="text-xs font-semibold text-zinc-950 dark:text-white leading-none">{adminUser?.name}</p>
                <p className="text-[11px] text-zinc-500 capitalize mt-0.5">{role.replace(/_/g, ' ')}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile 1-Tap Module Quick Strip */}
        <div className="lg:hidden bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 px-3 py-2 overflow-x-auto no-scrollbar no-print">
          <div className="flex items-center gap-1.5 w-max">
            {permittedNav.map((item) => {
              const Icon = item.icon;
              const isActive = activeMod === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveMod(item.key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 shadow-xs'
                      : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{t(item.labelKey)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Module Viewport */}
        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto min-w-0">
          {renderModule()}
        </main>
      </div>
    </div>
  );
}
