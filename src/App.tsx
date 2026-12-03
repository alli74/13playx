import React, { useState } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Header } from './components/Header';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { CmsPageView, TrackOrderPage, WishlistPage } from './pages/SecondaryPages';
import { AdminAuthGate } from './admin/AdminAuthGate';
import { AdminLayout } from './admin/AdminLayout';
import type { Order } from './types';

function AppRouter() {
  const { route, loading, error, refreshStore, t } = useStore();
  const [lastOrder, setLastOrder] = useState<{ order: Order; whatsappUrl?: string } | null>(null);

  const pathname = route.split('?')[0] || '/';

  // Admin Portal Route (/admin)
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return (
      <AdminAuthGate>
        <AdminLayout />
      </AdminAuthGate>
    );
  }

  const renderStorefrontPage = () => {
    if (loading) {
      return (
        <div className="max-w-7xl mx-auto px-4 py-16 animate-pulse space-y-8">
          <div className="h-80 bg-zinc-100 rounded-2xl" />
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-64 bg-zinc-100 rounded-xl" />
            ))}
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-zinc-950">{t('unableToLoadStore')}</h1>
          <p className="text-sm text-zinc-500">{error}</p>
          <button
            type="button"
            onClick={refreshStore}
            className="px-5 py-2.5 rounded-lg bg-zinc-950 text-white text-sm font-semibold cursor-pointer"
          >
            {t('retry')}
          </button>
        </div>
      );
    }

    if (pathname === '/' || pathname === '') {
      return <HomePage />;
    }
    if (pathname === '/shop') {
      return <ShopPage />;
    }
    if (pathname.startsWith('/product/')) {
      const slug = decodeURIComponent(pathname.slice('/product/'.length));
      return <ProductDetailPage slug={slug} />;
    }
    if (pathname === '/checkout') {
      return (
        <CheckoutPage
          onOrderCreated={(order, whatsappUrl) => {
            setLastOrder({ order, whatsappUrl });
          }}
        />
      );
    }
    if (pathname.startsWith('/order-confirmation/')) {
      const orderNumber = decodeURIComponent(pathname.slice('/order-confirmation/'.length));
      return (
        <OrderConfirmationPage
          order={lastOrder?.order?.order_number === orderNumber ? lastOrder.order : null}
          whatsappUrl={lastOrder?.whatsappUrl}
          orderNumber={orderNumber}
        />
      );
    }
    if (pathname === '/track-order') {
      return <TrackOrderPage />;
    }
    if (pathname === '/wishlist') {
      return <WishlistPage />;
    }
    if (pathname.startsWith('/page/')) {
      const slug = decodeURIComponent(pathname.slice('/page/'.length));
      return <CmsPageView slug={slug} />;
    }

    return <HomePage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-950">
      <Header />
      <main className="flex-1">{renderStorefrontPage()}</main>
      <Footer />
      <CartDrawer />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppRouter />
    </StoreProvider>
  );
}
