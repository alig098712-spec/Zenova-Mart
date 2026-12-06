import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  FolderTree,
  Image as ImageIcon,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Menu,
  MessageSquareText,
  Moon,
  Package,
  RefreshCw,
  Settings,
  Shield,
  ShieldCheck,
  ShoppingCart,
  Sun,
  Tag,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import firebaseConfig from '../../firebase-applet-config.json';
import { BrandLogo } from '../components/BrandLogo';
import { ProductVisual } from '../components/ProductVisual';
import {
  AnimatedCounter,
  OrdersDonutChart,
  SalesLineChart,
  TopProductsBarChart,
} from '../components/admin/AdminCharts';
import { AdminProductsTab } from '../components/admin/AdminProductsTab';
import { AdminOrdersTab } from '../components/admin/AdminOrdersTab';
import {
  AdminAdminsTab,
  AdminCmsTab,
  AdminCouponsTab,
  AdminCustomersTab,
  AdminReviewsTab,
  AdminSettingsTab,
  AdminTaxonomyTab,
} from '../components/admin/AdminSecondaryTabs';
import { formatShortDate } from '../utils/format';

type AdminTab =
  | 'dashboard'
  | 'products'
  | 'taxonomy'
  | 'orders'
  | 'customers'
  | 'coupons'
  | 'cms'
  | 'reviews'
  | 'admins'
  | 'settings';

type AdminAuthMode = 'signin' | 'register' | 'reset';

export const AdminPage: React.FC = () => {
  const {
    authReady,
    firebaseUser,
    isAdminAuthed,
    hasPasswordSignIn,
    signInAdminWithEmailPassword,
    registerAdminWithEmailPassword,
    sendAdminPasswordReset,
    resendAdminVerification,
    refreshAuthUser,
    signOutFirebase,
    theme,
    toggleTheme,
    products,
    orders,
    users,
    settings,
    formatPrice,
  } = useStore();

  const [authMode, setAuthMode] = useState<AdminAuthMode>('signin');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [checkingVerify, setCheckingVerify] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  if (!authReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#F8F8FA] dark:bg-[#0B0B10] text-slate-500">
        <Loader2 className="w-7 h-7 animate-spin text-violet-600" />
        <p className="text-sm">Verifying Firebase Admin session...</p>
      </div>
    );
  }

  if (!isAdminAuthed) {
    const handleEmailAuthSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setAuthError('');
      setAuthSuccess('');
      setSigningIn(true);

      if (authMode === 'signin') {
        const res = await signInAdminWithEmailPassword(emailInput, passwordInput);
        setSigningIn(false);
        if (!res.ok) {
          setAuthError(res.error || 'Could not sign in.');
        }
        return;
      }

      if (authMode === 'register') {
        const res = await registerAdminWithEmailPassword(emailInput, passwordInput, nameInput);
        setSigningIn(false);
        if (!res.ok) {
          if (res.needsVerification) {
            setAuthSuccess(res.error || 'Verification email sent. Check your inbox.');
          } else {
            setAuthError(res.error || 'Could not create admin account.');
          }
        }
        return;
      }

      const res = await sendAdminPasswordReset(emailInput);
      setSigningIn(false);
      if (res.ok) {
        setAuthSuccess(`Password setup/reset email sent to ${emailInput.trim()}. Check your Gmail inbox.`);
      } else {
        setAuthError(res.error || 'Could not send reset email.');
      }
    };

    const handleVerifyCheck = async () => {
      setAuthError('');
      setAuthSuccess('');
      setCheckingVerify(true);
      const ok = await refreshAuthUser();
      setCheckingVerify(false);
      if (!ok) {
        setAuthError('Email is still not verified or not yet granted admin access. Open your Gmail verification link and try again.');
      }
    };

    const isStorefrontGoogleSession = Boolean(firebaseUser && !hasPasswordSignIn);

    return (
      <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-slate-100 dark:bg-[#09090D]">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] shadow-2xl">
          {/* Left Executive Brand Column */}
          <div className="lg:col-span-5 bg-slate-900 dark:bg-[#0E0E15] text-white p-7 sm:p-9 flex flex-col justify-between gap-8 border-b lg:border-b-0 lg:border-e border-slate-800">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2.5">
                {settings.customLogo ? (
                  <img
                    src={settings.customLogo}
                    alt={settings.storeName}
                    className="h-9 w-auto max-w-[140px] object-contain"
                  />
                ) : (
                  <BrandLogo size="sm" />
                )}
              </div>
              <div className="space-y-2.5">
                <p className="text-[11px] uppercase tracking-[0.18em] text-violet-400 font-semibold">
                  Restricted Console
                </p>
                <h1 className="font-display font-bold text-2xl sm:text-3xl leading-tight tracking-tight text-white">
                  {settings.storeName} Operations
                </h1>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  Manage catalog inventory, homepage banners, WhatsApp Cash-on-Delivery orders, and authorized admin accounts from one workspace.
                </p>
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-300 border-t border-slate-800 pt-5">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Protected by Email &amp; Password authentication</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Lock className="w-4 h-4 text-violet-400 shrink-0" />
                <span>Authorized administrator credentials required</span>
              </div>
              <a
                href="#/home"
                className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white font-medium pt-2 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Storefront</span>
              </a>
            </div>
          </div>

          {/* Right Authentication Panel */}
          <div className="lg:col-span-7 p-7 sm:p-9 flex flex-col justify-center space-y-6">
            <div className="space-y-1.5">
              <h2 className="font-display font-bold text-xl text-slate-900 dark:text-slate-100">
                {authMode === 'signin'
                  ? 'Administrator Sign In'
                  : authMode === 'register'
                  ? 'Activate Invited Admin'
                  : 'Set or Reset Admin Password'}
              </h2>
              <p className="text-xs text-slate-500">
                {authMode === 'signin'
                  ? 'Enter your authorized Gmail address and password to unlock the dashboard.'
                  : authMode === 'register'
                  ? 'Only Gmail addresses previously invited by an owner can activate access.'
                  : 'We will send a secure password setup link to your authorized Gmail.'}
              </p>
            </div>

            {isStorefrontGoogleSession && firebaseUser && (
              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-xs text-amber-900 dark:text-amber-200 space-y-2">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p>
                    Storefront Google session (<span className="font-mono-num font-semibold">{firebaseUser.email}</span>) cannot open the Admin Panel. Sign in with your Admin Gmail &amp; Password below.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void signOutFirebase()}
                  className="px-2.5 py-1 rounded-lg border border-amber-300 dark:border-amber-800 font-semibold hover:bg-amber-100/60 dark:hover:bg-amber-900/30"
                >
                  Sign Out Storefront Session
                </button>
              </div>
            )}

            {firebaseUser && hasPasswordSignIn && !firebaseUser.emailVerified && (
              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-xs text-amber-900 dark:text-amber-200 space-y-3">
                <p className="font-semibold">Email Verification Required</p>
                <p>
                  Signed in as <span className="font-mono-num font-semibold">{firebaseUser.email}</span>. Open the verification link sent to your Gmail inbox, then click below.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={checkingVerify}
                    onClick={() => void handleVerifyCheck()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-violet-700 hover:bg-violet-800 text-white font-semibold"
                  >
                    {checkingVerify ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                    <span>I&apos;ve Verified — Enter</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void resendAdminVerification()}
                    className="px-3 py-2 rounded-lg border border-amber-300 dark:border-amber-800 font-semibold"
                  >
                    Resend Link
                  </button>
                  <button
                    type="button"
                    onClick={() => void signOutFirebase()}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-[#262636] font-semibold"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            )}

            {firebaseUser && hasPasswordSignIn && firebaseUser.emailVerified && (
              <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-xs text-rose-900 dark:text-rose-200 space-y-2.5">
                <p className="font-semibold">Unauthorized Admin Account</p>
                <p>
                  <span className="font-mono-num font-semibold">{firebaseUser.email}</span> does not have administrator permissions for this store.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={checkingVerify}
                    onClick={() => void handleVerifyCheck()}
                    className="px-3 py-1.5 rounded-lg bg-violet-700 text-white font-semibold"
                  >
                    {checkingVerify ? 'Checking...' : 'Recheck Access'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void signOutFirebase()}
                    className="px-3 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 font-semibold"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleEmailAuthSubmit} className="space-y-4">
              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Administrator Name"
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-sm outline-none focus:border-violet-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">Admin Gmail *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute start-3.5 top-3" />
                  <input
                    type="email"
                    required
                    autoComplete="username"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="admin@gmail.com"
                    className="w-full h-10 ps-10 pe-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-sm outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              {authMode !== 'reset' && (
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">Password *</label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute start-3.5 top-3" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete={authMode === 'signin' ? 'current-password' : 'new-password'}
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full h-10 ps-10 pe-10 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-sm outline-none focus:border-violet-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute end-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              {authError && (
                <div className="text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 p-3 rounded-xl space-y-2">
                  <p>{authError}</p>
                  {authError.includes('Firebase Console') && (
                    <a
                      href={`https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/providers`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-violet-700 dark:text-violet-300 underline"
                    >
                      <span>Open Firebase Console ({firebaseConfig.projectId}) → Authentication → Sign-in method</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              )}

              {authSuccess && (
                <div className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40 p-3 rounded-xl flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authSuccess}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={signingIn}
                className="w-full h-11 rounded-xl bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                {signingIn ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : authMode === 'register' ? (
                  <UserPlus className="w-4 h-4" />
                ) : (
                  <LogIn className="w-4 h-4" />
                )}
                <span>
                  {signingIn
                    ? 'Verifying...'
                    : authMode === 'signin'
                    ? 'Sign In to Admin Panel'
                    : authMode === 'register'
                    ? 'Activate Invited Admin'
                    : 'Send Password Setup / Reset Link'}
                </span>
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-[#262636] text-xs">
              {authMode === 'signin' ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('reset');
                      setAuthError('');
                      setAuthSuccess('');
                    }}
                    className="text-slate-500 hover:text-violet-700 dark:hover:text-violet-400 font-medium"
                  >
                    Set / Reset Password
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('register');
                      setAuthError('');
                      setAuthSuccess('');
                    }}
                    className="text-slate-500 hover:text-violet-700 dark:hover:text-violet-400 font-medium"
                  >
                    Activate Invited Admin
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signin');
                    setAuthError('');
                    setAuthSuccess('');
                  }}
                  className="inline-flex items-center gap-1 text-violet-700 dark:text-violet-400 font-semibold hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Admin Sign In</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: 'Dashboard', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'products', label: 'Products', icon: <Package className="w-4 h-4" /> },
    { id: 'taxonomy', label: 'Categories & Brands', icon: <FolderTree className="w-4 h-4" /> },
    { id: 'orders', label: 'Orders', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'customers', label: 'Customers', icon: <Users className="w-4 h-4" /> },
    { id: 'coupons', label: 'Coupons', icon: <Tag className="w-4 h-4" /> },
    { id: 'cms', label: 'Banners & CMS', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'reviews', label: 'Reviews & Q&A', icon: <MessageSquareText className="w-4 h-4" /> },
    { id: 'admins', label: 'Admins & Team', icon: <Shield className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="min-h-screen flex bg-[#F8F8FA] dark:bg-[#0B0B10] text-slate-900 dark:text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Collapsible Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 start-0 z-50 shrink-0 bg-white dark:bg-[#14141D] border-e border-slate-200 dark:border-[#262636] flex flex-col transition-all duration-200 ${
          sidebarCollapsed ? 'lg:w-16' : 'lg:w-64'
        } w-64 ${mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-[#262636]">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2 min-w-0">
              <BrandLogo size="sm" />
            </div>
          )}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label="Toggle sidebar"
            className="hidden lg:inline-flex p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 text-slate-500 mx-auto"
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileNavOpen(false);
              }}
              title={item.label}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === item.id
                  ? 'bg-violet-700 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
              }`}
            >
              <span className="shrink-0">{item.icon}</span>
              {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-200 dark:border-[#262636] space-y-1">
          <a
            href="#/home"
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 whitespace-nowrap"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>Storefront</span>}
          </a>
          <button
            type="button"
            onClick={() => void signOutFirebase()}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 whitespace-nowrap"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 px-4 sm:px-6 bg-white dark:bg-[#14141D] border-b border-slate-200 dark:border-[#262636] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-sm min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-slate-400 hidden sm:inline">Admin Console</span>
            <span className="text-slate-400 hidden sm:inline">/</span>
            <h1 className="font-display font-semibold truncate">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden md:inline text-xs text-slate-500 font-mono-num">
              {firebaseUser?.email}
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            <a
              href="#/home"
              className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-[#262636] text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5 whitespace-nowrap shrink-0"
            >
              View Store
            </a>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-7 max-w-7xl w-full mx-auto animate-page-enter">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Quick Actions Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636]">
                <div className="text-xs">
                  <p className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
                    Store Overview
                  </p>
                  <p className="text-slate-500 mt-0.5">
                    Manage Cash-on-Delivery WhatsApp orders, banners, logo, and products.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setActiveTab('cms')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#262636] hover:bg-slate-50 dark:hover:bg-white/5 whitespace-nowrap"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-violet-600" />
                    <span>Edit Banners &amp; Top Image</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('settings')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#262636] hover:bg-slate-50 dark:hover:bg-white/5 whitespace-nowrap"
                  >
                    <Settings className="w-3.5 h-3.5 text-slate-500" />
                    <span>Logo &amp; Settings</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('products')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 text-white whitespace-nowrap"
                  >
                    <Package className="w-3.5 h-3.5" />
                    <span>Manage Products</span>
                  </button>
                </div>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636]">
                  <p className="text-xs text-slate-500">Gross Revenue (USD)</p>
                  <p className="font-display font-mono-num font-bold text-2xl mt-1.5">
                    <AnimatedCounter value={totalRevenue} prefix="$" decimals={2} />
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636]">
                  <p className="text-xs text-slate-500">Total Orders</p>
                  <p className="font-display font-mono-num font-bold text-2xl mt-1.5">
                    <AnimatedCounter value={orders.length} />
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636]">
                  <p className="text-xs text-slate-500">Registered Customers</p>
                  <p className="font-display font-mono-num font-bold text-2xl mt-1.5">
                    <AnimatedCounter value={users.length} />
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636]">
                  <p className="text-xs text-slate-500">Active Products</p>
                  <p className="font-display font-mono-num font-bold text-2xl mt-1.5">
                    <AnimatedCounter value={products.length} />
                  </p>
                </div>
              </div>

              {/* Charts Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 p-5 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636]">
                  <h2 className="font-display font-semibold text-sm mb-3">7-Day Revenue Trend</h2>
                  <SalesLineChart orders={orders} />
                </div>
                <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636]">
                  <h2 className="font-display font-semibold text-sm mb-4">Orders by Status</h2>
                  <OrdersDonutChart orders={orders} />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636]">
                  <h2 className="font-display font-semibold text-sm mb-4">Top Performing Products</h2>
                  <TopProductsBarChart products={products} />
                </div>
                <div className="lg:col-span-7 p-5 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] overflow-x-auto">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-display font-semibold text-sm">Recent Orders</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-xs text-violet-600 dark:text-violet-400 hover:underline"
                    >
                      Manage all
                    </button>
                  </div>
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-100 dark:border-[#262636] text-slate-400">
                      <tr>
                        <th className="py-2">Product</th>
                        <th className="py-2">Order &amp; Customer</th>
                        <th className="py-2">Date</th>
                        <th className="py-2 text-right">Total</th>
                        <th className="py-2 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-[#262636]">
                      {orders.slice(0, 5).map((o) => {
                        const first = o.items[0];
                        const prod = first ? products.find((p) => p.id === first.productId) : undefined;
                        return (
                          <tr key={o.id}>
                            <td className="py-2.5 pe-2">
                              <div className="w-9 h-9 rounded-lg overflow-hidden bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-[#262636] shrink-0">
                                <ProductVisual
                                  src={first?.image || prod?.images[0]}
                                  alt={first?.title || o.id}
                                  artworkKind={first?.artworkKind ?? prod?.artworkKind ?? 'laptop'}
                                  accent={first?.artworkAccent ?? prod?.artworkAccent ?? '#6D28D9'}
                                />
                              </div>
                            </td>
                            <td className="py-2.5">
                              <p className="font-mono-num font-semibold">{o.id}</p>
                              <p className="text-slate-600 dark:text-slate-300">
                                {o.customerName} · <span className="font-mono-num text-[11px]">{o.customerPhone}</span>
                              </p>
                            </td>
                            <td className="py-2.5 text-slate-500">{formatShortDate(o.createdAt)}</td>
                            <td className="py-2.5 text-right font-mono-num font-semibold">{formatPrice(o.total)}</td>
                            <td className="py-2.5 text-right font-medium text-violet-600 dark:text-violet-400">{o.status}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'products' && <AdminProductsTab />}
          {activeTab === 'taxonomy' && <AdminTaxonomyTab />}
          {activeTab === 'orders' && <AdminOrdersTab />}
          {activeTab === 'customers' && <AdminCustomersTab />}
          {activeTab === 'coupons' && <AdminCouponsTab />}
          {activeTab === 'cms' && <AdminCmsTab />}
          {activeTab === 'reviews' && <AdminReviewsTab />}
          {activeTab === 'admins' && <AdminAdminsTab />}
          {activeTab === 'settings' && <AdminSettingsTab />}
        </main>
      </div>
    </div>
  );
};
