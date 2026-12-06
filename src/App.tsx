/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { ArrowUp, CheckCircle2, Info, XCircle } from 'lucide-react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { MiniCartDrawer } from './components/MiniCartDrawer';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AccountPage } from './pages/AccountPage';
import { OrdersPage } from './pages/OrdersPage';
import { WishlistPage } from './pages/WishlistPage';
import { AboutPage, ContactPage, FaqPage, NotFoundPage, PoliciesPage } from './pages/InfoPages';
import { AdminPage } from './pages/AdminPage';
import { FirebaseErrorBoundary } from './components/FirebaseErrorBoundary';

const AppShell: React.FC = () => {
  const { toasts, cookieAccepted, acceptCookies } = useStore();
  const [hash, setHash] = useState<string>(() => window.location.hash || '#/home');
  const [showTopBtn, setShowTopBtn] = useState(false);

  useEffect(() => {
    if (!window.location.hash) {
      window.location.hash = '#/home';
    }
    const onHashChange = () => {
      setHash(window.location.hash || '#/home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navigate = (nextHash: string) => {
    window.location.hash = nextHash;
  };

  const [rawPath, queryString = ''] = hash.replace(/^#/, '').split('?');
  const path = rawPath || '/home';

  const isAdminRoute = path === '/admin' || path.startsWith('/admin/');

  const renderPage = () => {
    if (path === '/' || path === '/home') return <HomePage />;
    if (path === '/shop') return <CatalogPage queryString={queryString} />;
    if (path.startsWith('/product/')) {
      const id = path.replace('/product/', '');
      return <ProductDetailPage productId={id} onNavigate={navigate} />;
    }
    if (path === '/cart') return <CartPage />;
    if (path === '/checkout') return <CheckoutPage />;
    if (path === '/account') return <AccountPage />;
    if (path === '/orders') return <OrdersPage />;
    if (path === '/wishlist') return <WishlistPage />;
    if (path === '/faq') return <FaqPage />;
    if (path === '/about') return <AboutPage />;
    if (path === '/contact') return <ContactPage />;
    if (path === '/policies') return <PoliciesPage />;
    if (isAdminRoute) return <AdminPage />;
    return <NotFoundPage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F8FA] dark:bg-[#0B0B10] text-slate-900 dark:text-slate-100">
      {!isAdminRoute && <Header currentRoute={hash} onNavigate={navigate} />}

      <main className="flex-1">{renderPage()}</main>

      {!isAdminRoute && <Footer />}
      <MiniCartDrawer />

      {/* Back to Top Button */}
      {showTopBtn && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="fixed bottom-16 sm:bottom-6 end-5 z-30 w-10 h-10 rounded-full bg-slate-900/85 dark:bg-white/15 text-white backdrop-blur-md shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      {/* Cookie Consent Banner */}
      {!cookieAccepted && !isAdminRoute && (
        <div className="fixed bottom-4 start-4 end-4 sm:end-auto sm:max-w-md z-40 p-4 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] shadow-xl flex items-center justify-between gap-4">
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Zenova Mart uses local browser storage and Firebase Cloud Firestore to preserve your cart, wishlist, and orders.
          </p>
          <button
            type="button"
            onClick={acceptCookies}
            className="px-3.5 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            Got it
          </button>
        </div>
      )}

      {/* Toast Stack */}
      <div
        aria-live="polite"
        className="fixed top-20 end-4 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900 dark:bg-[#1C1C28] text-white border border-white/10 shadow-lg text-xs font-medium animate-page-enter"
          >
            {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            {toast.type === 'error' && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
            {toast.type === 'info' && <Info className="w-4 h-4 text-violet-400 shrink-0" />}
            <span className="flex-1">{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <FirebaseErrorBoundary>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </FirebaseErrorBoundary>
  );
}
