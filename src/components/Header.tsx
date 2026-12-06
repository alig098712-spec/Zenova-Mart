import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  Clock,
  Globe,
  Heart,
  Menu,
  Moon,
  Search,
  ShoppingBag,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from './BrandLogo';
import { ArtworkIcon, ProductVisual } from './ProductVisual';
import { Currency } from '../types';
import { useTranslator } from '../i18n';

interface HeaderProps {
  currentRoute: string;
  onNavigate: (hash: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentRoute, onNavigate }) => {
  const {
    theme,
    toggleTheme,
    language,
    setLanguage,
    currency,
    setCurrency,
    categories,
    products,
    cart,
    wishlist,
    cartBounceKey,
    setMiniCartOpen,
    currentUser,
    logoutCustomer,
    recentSearches,
    recordSearch,
    clearSearchHistory,
    notifications,
    markAllNotificationsRead,
    settings,
    formatPrice,
  } = useStore();

  const t = useTranslator(language);
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [megaOpen, setMegaOpen] = useState(false);
  const [activeMegaCatId, setActiveMegaCatId] = useState<string>('');
  const [accountOpen, setAccountOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeMegaCat = useMemo(
    () => categories.find((c) => c.id === activeMegaCatId) ?? categories[0],
    [categories, activeMegaCatId]
  );

  const megaCatProducts = useMemo(
    () => (activeMegaCat ? products.filter((p) => p.categoryId === activeMegaCat.id).slice(0, 4) : []),
    [products, activeMegaCat]
  );

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const megaRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput.trim()), 180);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) setSearchFocused(false);
      if (megaRef.current && !megaRef.current.contains(target)) setMegaOpen(false);
      if (accountRef.current && !accountRef.current.contains(target)) setAccountOpen(false);
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const suggestions = useMemo(() => {
    if (!debouncedSearch) return [];
    const q = debouncedSearch.toLowerCase();
    return products
      .filter((p) => p.title.toLowerCase().includes(q) || p.tags.some((tg) => tg.includes(q)))
      .slice(0, 6);
  }, [debouncedSearch, products]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = searchInput.trim();
    if (clean) recordSearch(clean);
    setSearchFocused(false);
    onNavigate(clean ? `#/shop?q=${encodeURIComponent(clean)}` : '#/shop');
  };

  return (
    <div className="sticky top-0 z-40">
      {settings.showAnnouncement && showAnnouncement && (
        <div
          className="relative bg-gradient-to-r from-violet-900 via-violet-800 to-orange-700 text-white text-xs py-1.5 px-4 flex items-center justify-center overflow-hidden"
          style={
            settings.topBannerImage
              ? {
                  backgroundImage: `linear-gradient(to right, rgba(15, 23, 42, 0.78), rgba(15, 23, 42, 0.65)), url(${settings.topBannerImage})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }
              : undefined
          }
        >
          <a
            href={settings.topBannerHash || '#/shop'}
            className="truncate max-w-3xl text-center font-medium pr-6 hover:underline"
          >
            {settings.announcementText}
          </a>
          <button
            type="button"
            onClick={() => setShowAnnouncement(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 p-0.5 rounded hover:bg-white/15 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header className="bg-white/95 dark:bg-[#14141D]/95 backdrop-blur-md border-b border-slate-200 dark:border-[#262636] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 lg:gap-6">
          {/* Left: Mobile Trigger + Brand + Mega-Menu */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
            >
              <Menu className="w-5 h-5" />
            </button>

            <a href="#/home" aria-label="Zenova Mart Home" className="shrink-0">
              <BrandLogo />
            </a>

            {/* Categories Mega Menu (Temu-style 2-pane browser) */}
            <div
              className="relative hidden lg:block ms-2"
              ref={megaRef}
              onMouseEnter={() => {
                if (!activeMegaCatId && categories[0]) setActiveMegaCatId(categories[0].id);
                setMegaOpen(true);
              }}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <button
                type="button"
                onClick={() => {
                  if (!activeMegaCatId && categories[0]) setActiveMegaCatId(categories[0].id);
                  setMegaOpen((o) => !o);
                }}
                aria-expanded={megaOpen}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t('categories')}</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${megaOpen ? 'rotate-180' : ''}`} />
              </button>

              {megaOpen && activeMegaCat && (
                <div className="absolute start-0 top-full pt-2 z-50">
                  <div className="w-[780px] max-w-[92vw] rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] shadow-2xl overflow-hidden grid grid-cols-12 animate-page-enter">
                    {/* Left Pane: All 31 Departments */}
                    <div className="col-span-4 border-e border-slate-100 dark:border-[#262636] bg-slate-50/70 dark:bg-[#101017] max-h-[470px] overflow-y-auto py-2">
                      {categories.map((cat) => {
                        const isActive = cat.id === activeMegaCat.id;
                        return (
                          <a
                            key={cat.id}
                            href={`#/shop?category=${cat.id}`}
                            onMouseEnter={() => setActiveMegaCatId(cat.id)}
                            onFocus={() => setActiveMegaCatId(cat.id)}
                            onClick={() => setMegaOpen(false)}
                            className={`flex items-center justify-between gap-2 px-3.5 py-2 text-xs font-medium transition-colors ${
                              isActive
                                ? 'bg-white dark:bg-[#1C1C28] text-violet-700 dark:text-violet-300 font-semibold'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-white/5'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <span
                                className="w-6 h-6 rounded-md flex items-center justify-center shrink-0"
                                style={{ backgroundColor: `${cat.accent}18` }}
                              >
                                <ArtworkIcon kind={cat.icon} accent={cat.accent} className="w-4 h-4" />
                              </span>
                              <span className="truncate">{language === 'ur' ? cat.nameUr : cat.name}</span>
                            </span>
                            <ChevronRight className="w-3.5 h-3.5 opacity-50 shrink-0" />
                          </a>
                        );
                      })}
                    </div>

                    {/* Right Pane: Subcategories + Featured Category Items */}
                    <div className="col-span-8 p-5 max-h-[470px] overflow-y-auto flex flex-col justify-between gap-5">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-[#262636]">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                              style={{ backgroundColor: `${activeMegaCat.accent}18` }}
                            >
                              <ArtworkIcon kind={activeMegaCat.icon} accent={activeMegaCat.accent} className="w-5 h-5" />
                            </span>
                            <div>
                              <h3 className="font-display font-bold text-sm text-slate-900 dark:text-slate-100">
                                {language === 'ur' ? activeMegaCat.nameUr : activeMegaCat.name}
                              </h3>
                              <p className="text-[11px] text-slate-500">
                                {products.filter((p) => p.categoryId === activeMegaCat.id).length} items available
                              </p>
                            </div>
                          </div>
                          <a
                            href={`#/shop?category=${activeMegaCat.id}`}
                            onClick={() => setMegaOpen(false)}
                            className="text-xs font-semibold text-violet-700 dark:text-violet-400 hover:underline whitespace-nowrap"
                          >
                            Shop all →
                          </a>
                        </div>

                        {activeMegaCat.subcategories && activeMegaCat.subcategories.length > 0 && (
                          <div>
                            <p className="text-[11px] font-semibold text-slate-400 mb-2">Subcategories</p>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                              {activeMegaCat.subcategories.map((sub) => (
                                <a
                                  key={sub}
                                  href={`#/shop?category=${activeMegaCat.id}&sub=${encodeURIComponent(sub)}`}
                                  onClick={() => setMegaOpen(false)}
                                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#1C1C28] hover:bg-violet-50 dark:hover:bg-violet-950/30 border border-slate-100 dark:border-[#262636] text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-violet-700 dark:hover:text-violet-300 transition-colors truncate"
                                >
                                  {sub}
                                </a>
                              ))}
                            </div>
                          </div>
                        )}

                        {megaCatProducts.length > 0 && (
                          <div>
                            <p className="text-[11px] font-semibold text-slate-400 mb-2">Popular in {activeMegaCat.name}</p>
                            <div className="grid grid-cols-2 gap-2.5">
                              {megaCatProducts.map((item) => (
                                <a
                                  key={item.id}
                                  href={`#/product/${item.id}`}
                                  onClick={() => setMegaOpen(false)}
                                  className="flex items-center gap-2.5 p-2 rounded-xl border border-slate-100 dark:border-[#262636] hover:border-violet-300 dark:hover:border-violet-700 transition-colors"
                                >
                                  <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0 bg-slate-100 dark:bg-zinc-900">
                                    <ProductVisual
                                      src={item.images[0]}
                                      alt={item.title}
                                      artworkKind={item.artworkKind}
                                      accent={item.artworkAccent}
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-xs font-medium text-slate-900 dark:text-slate-100 line-clamp-1">
                                      {item.title}
                                    </p>
                                    <p className="text-xs font-semibold text-violet-700 dark:text-violet-400 tabular-nums mt-0.5">
                                      {formatPrice(item.price)}
                                    </p>
                                  </div>
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-100 dark:border-[#262636] flex items-center justify-between text-xs">
                        <a
                          href="#/shop"
                          onClick={() => setMegaOpen(false)}
                          className="font-semibold text-violet-700 dark:text-violet-400 hover:underline"
                        >
                          {t('allProducts')} ({products.length})
                        </a>
                        <a
                          href="#/shop?filter=flash"
                          onClick={() => setMegaOpen(false)}
                          className="font-semibold text-orange-600 dark:text-orange-400 hover:underline"
                        >
                          {t('deals')}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <nav className="hidden xl:flex items-center gap-4 text-sm font-medium text-slate-600 dark:text-slate-300">
              <a
                href="#/shop"
                className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                  currentRoute.startsWith('#/shop') ? 'text-violet-700 dark:text-violet-400 font-semibold' : ''
                }`}
              >
                {t('allProducts')}
              </a>
              <a
                href="#/shop?filter=flash"
                className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors whitespace-nowrap shrink-0"
              >
                {t('deals')}
              </a>
            </nav>
          </div>

          {/* Center: Live Search Bar */}
          <div ref={searchRef} className="relative flex-1 max-w-xl hidden md:block">
            <form onSubmit={submitSearch} className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute start-3.5 pointer-events-none" />
              <input
                type="search"
                value={searchInput}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={t('searchPlaceholder')}
                aria-label="Search marketplace"
                className="w-full h-10 ps-10 pe-10 rounded-xl bg-slate-100 dark:bg-[#1C1C28] border border-transparent focus:border-violet-500 focus:bg-white dark:focus:bg-[#14141D] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 outline-none transition-all"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  aria-label="Clear search"
                  className="absolute end-3 p-1 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </form>

            {searchFocused && (debouncedSearch.length > 0 || recentSearches.length > 0) && (
              <div className="absolute inset-x-0 top-full mt-2 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] shadow-xl p-3 z-50">
                {debouncedSearch.length > 0 ? (
                  suggestions.length > 0 ? (
                    <div className="space-y-1">
                      <p className="px-2 py-1 text-[11px] font-semibold text-slate-400">
                        Matching Products
                      </p>
                      {suggestions.map((item) => (
                        <a
                          key={item.id}
                          href={`#/product/${item.id}`}
                          onClick={() => {
                            recordSearch(item.title);
                            setSearchFocused(false);
                          }}
                          className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-[#1C1C28] transition-colors"
                        >
                          <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-slate-100 dark:bg-zinc-900">
                            <ProductVisual
                              src={item.images[0]}
                              alt={item.title}
                              artworkKind={item.artworkKind}
                              accent={item.artworkAccent}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                              {item.title}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                              {formatPrice(item.price)}
                            </p>
                          </div>
                        </a>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500 p-3 text-center">
                      No instant matches for &ldquo;{debouncedSearch}&rdquo;. Press Enter to browse catalog.
                    </p>
                  )
                ) : (
                  <div>
                    <div className="flex items-center justify-between px-2 py-1">
                      <span className="text-[11px] font-semibold text-slate-400">Recent Searches</span>
                      <button
                        type="button"
                        onClick={clearSearchHistory}
                        className="text-[11px] text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      >
                        Clear
                      </button>
                    </div>
                    <div className="space-y-0.5 mt-1">
                      {recentSearches.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => {
                            setSearchInput(term);
                            setSearchFocused(false);
                            onNavigate(`#/shop?q=${encodeURIComponent(term)}`);
                          }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1C1C28] text-start"
                        >
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{term}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Utilities & Actions */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Language toggle */}
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'ur' : 'en')}
              title="Switch Language (English / Urdu)"
              aria-label="Toggle language"
              className="hidden sm:inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors whitespace-nowrap shrink-0"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{language === 'en' ? 'EN' : 'اردو'}</span>
            </button>

            {/* Currency selector */}
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as Currency)}
              aria-label="Currency selector"
              className="hidden sm:block h-8 px-1.5 rounded-lg bg-transparent text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 outline-none cursor-pointer"
            >
              <option value="USD" className="dark:bg-[#14141D]">USD $</option>
              <option value="PKR" className="dark:bg-[#14141D]">PKR Rs</option>
              <option value="EUR" className="dark:bg-[#14141D]">EUR €</option>
            </select>

            {/* Theme toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notifications Center */}
            <div className="relative hidden sm:block" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="relative p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifs > 0 && (
                  <span className="absolute top-1.5 end-1.5 w-2 h-2 rounded-full bg-orange-500" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute end-0 top-full mt-2 w-80 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] shadow-xl p-4 z-50 animate-page-enter">
                  <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-[#262636]">
                    <span className="font-display font-semibold text-sm">Notifications</span>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs text-violet-600 dark:text-violet-400 hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-[#262636] mt-1">
                    {notifications.map((n) => (
                      <a
                        key={n.id}
                        href={n.href || '#/home'}
                        onClick={() => setNotifOpen(false)}
                        className="block py-2.5 hover:bg-slate-50 dark:hover:bg-white/5 rounded-lg px-2 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {n.title}
                          </span>
                          <span className="text-[11px] text-slate-400 shrink-0">{n.time}</span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{n.message}</p>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Wishlist */}
            <a
              href="#/wishlist"
              aria-label="Wishlist"
              className="relative p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            >
              <Heart className="w-4 h-4" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -end-0.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </a>

            {/* Cart Button */}
            <button
              type="button"
              onClick={() => setMiniCartOpen(true)}
              aria-label="Open shopping cart"
              className="relative inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag key={cartBounceKey} className={`w-4 h-4 ${cartBounceKey > 0 ? 'animate-cart-bounce' : ''}`} />
              <span className="tabular-nums">{cartCount}</span>
            </button>

            {/* Account Menu */}
            <div className="relative" ref={accountRef}>
              <button
                type="button"
                onClick={() => setAccountOpen((o) => !o)}
                aria-label="Account menu"
                className="inline-flex items-center gap-1.5 p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
              >
                <UserIcon className="w-4 h-4" />
                <span className="hidden lg:inline text-xs font-medium max-w-[90px] truncate">
                  {currentUser ? currentUser.name.split(' ')[0] : t('account')}
                </span>
              </button>

              {accountOpen && (
                <div className="absolute end-0 top-full mt-2 w-56 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] shadow-xl py-2 z-50 animate-page-enter">
                  {currentUser && (
                    <div className="px-4 py-2 border-b border-slate-100 dark:border-[#262636]">
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {currentUser.name}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
                    </div>
                  )}
                  <a
                    href="#/account"
                    onClick={() => setAccountOpen(false)}
                    className="block px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5"
                  >
                    {currentUser ? 'Profile & Addresses' : t('signIn')}
                  </a>
                  <a
                    href="#/orders"
                    onClick={() => setAccountOpen(false)}
                    className="block px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5"
                  >
                    {t('orders')}
                  </a>
                  <a
                    href="#/wishlist"
                    onClick={() => setAccountOpen(false)}
                    className="block px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5"
                  >
                    {t('wishlist')}
                  </a>
                  {currentUser && <div className="my-1 border-t border-slate-100 dark:border-[#262636]" />}
                  {currentUser && (
                    <button
                      type="button"
                      onClick={() => {
                        logoutCustomer();
                        setAccountOpen(false);
                      }}
                      className="w-full text-start px-4 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                    >
                      {t('signOut')}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative w-80 max-w-[85vw] h-full bg-white dark:bg-[#14141D] p-5 overflow-y-auto shadow-2xl flex flex-col gap-5">
              <div className="flex items-center justify-between">
                <BrandLogo />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close mobile menu"
                  className="p-2 rounded-lg text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  submitSearch(e);
                  setMobileMenuOpen(false);
                }}
                className="relative"
              >
                <Search className="w-4 h-4 text-slate-400 absolute start-3 top-3" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="w-full h-10 ps-9 pe-3 rounded-xl bg-slate-100 dark:bg-[#1C1C28] text-sm outline-none"
                />
              </form>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLanguage(language === 'en' ? 'ur' : 'en')}
                  className="flex-1 py-2 px-3 rounded-lg bg-slate-100 dark:bg-[#1C1C28] text-xs font-semibold"
                >
                  {language === 'en' ? 'اردو (RTL)' : 'English'}
                </button>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as Currency)}
                  className="flex-1 py-2 px-3 rounded-lg bg-slate-100 dark:bg-[#1C1C28] text-xs font-semibold outline-none"
                >
                  <option value="USD">USD ($)</option>
                  <option value="PKR">PKR (Rs.)</option>
                  <option value="EUR">EUR (€)</option>
                </select>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-400 px-2 pb-1">Browse</p>
                {[
                  { label: t('home'), href: '#/home' },
                  { label: t('allProducts'), href: '#/shop' },
                  { label: t('deals'), href: '#/shop?filter=flash' },
                  { label: t('orders'), href: '#/orders' },
                  { label: t('wishlist'), href: '#/wishlist' },
                ].map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1C1C28]"
                  >
                    {link.label}
                  </a>
                ))}
              </div>

              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-400 px-2 pb-1">{t('categories')}</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {categories.map((cat) => (
                    <a
                      key={cat.id}
                      href={`#/shop?category=${cat.id}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-2.5 py-2 rounded-lg text-xs font-medium bg-slate-50 dark:bg-[#1C1C28] text-slate-700 dark:text-slate-300 truncate"
                    >
                      {language === 'ur' ? cat.nameUr : cat.name}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </header>
    </div>
  );
};
