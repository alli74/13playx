import { useCallback } from 'react';
import { useStore } from '../context/StoreContext';
import { apiFetch } from '../lib/localApi';
import type { AdminRole } from '../types';

export function useAdminApi() {
  const { adminToken, logoutAdmin } = useStore();

  const adminFetch = useCallback(
    async <T = unknown>(url: string, options: RequestInit = {}): Promise<T> => {
      const headers = new Headers(options.headers || {});
      if (adminToken) {
        headers.set('Authorization', `Bearer ${adminToken}`);
      }
      if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const res = await apiFetch(url, { ...options, headers });
      if (res.status === 401) {
        logoutAdmin();
        throw new Error('Session expired. Please sign in again.');
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error((data as { error?: string }).error || 'Request failed.');
      }
      return data as T;
    },
    [adminToken, logoutAdmin]
  );

  return { adminFetch };
}

export type AdminModuleKey =
  | 'overview'
  | 'products'
  | 'categories'
  | 'orders'
  | 'tracking'
  | 'customers'
  | 'inventory'
  | 'homepage'
  | 'cms'
  | 'coupons'
  | 'settings'
  | 'users'
  | 'reports';

export function canAccessModule(role: AdminRole, mod: AdminModuleKey): boolean {
  switch (role) {
    case 'super_admin':
      return true;
    case 'admin':
      return mod !== 'users';
    case 'order_manager':
      return ['overview', 'orders', 'tracking', 'customers', 'reports'].includes(mod);
    case 'product_manager':
      return ['overview', 'products', 'categories', 'inventory', 'homepage'].includes(mod);
    default:
      return false;
  }
}
