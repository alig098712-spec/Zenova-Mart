import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  AdminInvite,
  AdminMember,
  BannerSlide,
  Brand,
  CartItem,
  Category,
  Coupon,
  Currency,
  Language,
  NotificationItem,
  Order,
  OrderStatus,
  Product,
  ProductQuestion,
  Review,
  StoreSettings,
  ThemeMode,
  ToastMessage,
  User,
} from '../types';
import {
  DEFAULT_SETTINGS,
  SEED_BANNERS,
  SEED_BRANDS,
  SEED_CATEGORIES,
  SEED_COUPONS,
  SEED_NOTIFICATIONS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_QUESTIONS,
  SEED_REVIEWS,
} from '../data/seed';
import { CATEGORY_SUBCATEGORIES_MAP } from '../data/categories';
import { formatCurrency, sanitizeText, uid } from '../utils/format';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  testConnection,
} from '../firebase';

const KEYS = {
  CART: 'zenova_cart',
  SAVED: 'zenova_saved',
  WISHLIST: 'zenova_wishlist',
  RECENTLY_VIEWED: 'zenova_recent',
  RECENT_SEARCHES: 'zenova_searches',
  NOTIFICATIONS: 'zenova_notifications',
  THEME: 'zenova_theme',
  LANG: 'zenova_lang',
  CURRENCY: 'zenova_currency',
  COOKIE_OK: 'zenova_cookie_ok',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function toIso(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof (val as { toDate?: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

function sanitizeImageUrls(urls: string[]): string[] {
  return urls
    .filter((u) => typeof u === 'string' && u.trim().length > 0 && u.trim().length <= 150000)
    .map((u) => u.trim())
    .slice(0, 5);
}

interface StoreContextValue {
  // Firebase Auth & Sync State
  authReady: boolean;
  firebaseUser: FirebaseUser | null;
  isFirebaseConnected: boolean;
  signInWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  signInAdminWithEmailPassword: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; needsVerification?: boolean; error?: string }>;
  registerAdminWithEmailPassword: (
    email: string,
    password: string,
    name?: string
  ) => Promise<{ ok: boolean; needsVerification?: boolean; error?: string }>;
  sendAdminPasswordReset: (email: string) => Promise<{ ok: boolean; error?: string }>;
  resendAdminVerification: () => Promise<{ ok: boolean; error?: string }>;
  refreshAuthUser: () => Promise<boolean>;
  signOutFirebase: () => Promise<void>;

  // Preferences & UI
  theme: ThemeMode;
  toggleTheme: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  currency: Currency;
  setCurrency: (cur: Currency) => void;
  formatPrice: (usd: number) => string;
  toasts: ToastMessage[];
  pushToast: (message: string, type?: ToastMessage['type']) => void;
  miniCartOpen: boolean;
  setMiniCartOpen: (open: boolean) => void;
  cartBounceKey: number;
  cookieAccepted: boolean;
  acceptCookies: () => void;

  // Core Data
  products: Product[];
  categories: Category[];
  brands: Brand[];
  banners: BannerSlide[];
  coupons: Coupon[];
  orders: Order[];
  reviews: Review[];
  questions: ProductQuestion[];
  users: User[];
  adminMembers: AdminMember[];
  adminInvites: AdminInvite[];
  settings: StoreSettings;
  notifications: NotificationItem[];

  // Customer State
  cart: CartItem[];
  savedForLater: CartItem[];
  wishlist: string[];
  recentlyViewed: string[];
  recentSearches: string[];
  appliedCouponCode: string;
  setAppliedCouponCode: (code: string) => void;
  currentUser: User | null;
  isAdminAuthed: boolean;
  hasPasswordSignIn: boolean;

  // Customer Actions
  addToCart: (product: Product, variantId?: string, qty?: number, openDrawer?: boolean) => boolean;
  updateCartQty: (cartItemId: string, qty: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  saveItemForLater: (cartItemId: string) => void;
  moveSavedToCart: (cartItemId: string) => void;
  removeSavedItem: (cartItemId: string) => void;
  toggleWishlist: (productId: string) => void;
  recordProductView: (productId: string) => void;
  recordSearch: (term: string) => void;
  clearSearchHistory: () => void;
  validateCoupon: (code: string, subtotal: number) => { valid: boolean; discount: number; error?: string; coupon?: Coupon };
  placeOrder: (payload: Omit<Order, 'id' | 'status' | 'timeline' | 'createdAt'>) => Promise<{ ok: boolean; order?: Order; error?: string }>;
  cancelOrder: (orderId: string) => Promise<void>;
  reorder: (orderId: string) => void;
  submitReview: (productId: string, rating: number, title: string, comment: string) => Promise<void>;
  askProductQuestion: (productId: string, question: string) => Promise<void>;
  markAllNotificationsRead: () => void;
  subscribeNewsletter: (email: string) => Promise<boolean>;
  submitContactMessage: (name: string, email: string, message: string) => Promise<boolean>;

  // Auth Actions (Customer & Admin)
  loginCustomer: (email: string, password: string) => { ok: boolean; error?: string };
  registerCustomer: (name: string, email: string, password: string) => { ok: boolean; error?: string };
  logoutCustomer: () => void;
  resetCustomerPasswordDemo: (email: string, newPassword: string) => { ok: boolean; error?: string };
  updateCustomerProfile: (updates: Partial<Pick<User, 'name' | 'phone' | 'addresses'>>) => Promise<void>;
  loginAdmin: (username: string, password: string) => boolean;
  logoutAdmin: () => void;

  // Admin Actions
  upsertProduct: (product: Product) => Promise<void>;
  deleteProducts: (ids: string[]) => Promise<void>;
  importProductsBulk: (items: Product[]) => Promise<void>;
  upsertCategory: (cat: Category) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  upsertBrand: (brand: Brand) => Promise<void>;
  deleteBrand: (id: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;
  toggleBlockUser: (userId: string) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
  upsertCoupon: (coupon: Coupon) => Promise<void>;
  deleteCoupon: (id: string) => Promise<void>;
  upsertBanner: (banner: BannerSlide) => Promise<void>;
  deleteBanner: (id: string) => Promise<void>;
  approveReview: (id: string, approved: boolean) => Promise<void>;
  deleteReview: (id: string) => Promise<void>;
  answerQuestion: (id: string, answer: string) => Promise<void>;
  updateSettings: (next: StoreSettings) => Promise<void>;
  inviteAdminByEmail: (email: string, name: string) => Promise<{ ok: boolean; error?: string }>;
  revokeAdminInvite: (inviteId: string) => Promise<void>;
  removeAdminMember: (uid: string) => Promise<void>;
  syncStarterCatalogToFirebase: () => Promise<void>;
  exportFullBackup: () => string;
  restoreFullBackup: (json: string) => { ok: boolean; error?: string };
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isFirebaseConnected, setIsFirebaseConnected] = useState(true);
  const [isAdminClaimed, setIsAdminClaimed] = useState(false);
  const [hasPasswordSignIn, setHasPasswordSignIn] = useState(false);

  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(KEYS.THEME);
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem(KEYS.LANG);
    return saved === 'ur' ? 'ur' : 'en';
  });

  const [currency, setCurrencyState] = useState<Currency>(() => {
    const saved = localStorage.getItem(KEYS.CURRENCY);
    return saved === 'PKR' || saved === 'EUR' ? saved : 'USD';
  });

  // Firestore collections + seed overlay state
  const [fsProducts, setFsProducts] = useState<Product[]>([]);
  const [fsCategories, setFsCategories] = useState<Category[]>([]);
  const [fsBrands, setFsBrands] = useState<Brand[]>([]);
  const [fsBanners, setFsBanners] = useState<BannerSlide[]>([]);
  const [fsCoupons, setFsCoupons] = useState<Coupon[]>([]);
  const [fsOrders, setFsOrders] = useState<Order[]>([]);
  const [fsReviews, setFsReviews] = useState<Review[]>([]);
  const [fsQuestions, setFsQuestions] = useState<ProductQuestion[]>([]);
  const [fsUsers, setFsUsers] = useState<User[]>([]);
  const [adminMembers, setAdminMembers] = useState<AdminMember[]>([]);
  const [adminInvites, setAdminInvites] = useState<AdminInvite[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    readStorage<NotificationItem[]>(KEYS.NOTIFICATIONS, SEED_NOTIFICATIONS)
  );

  // Customer local/synced state
  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(KEYS.CART, []));
  const [savedForLater, setSavedForLater] = useState<CartItem[]>(() => readStorage<CartItem[]>(KEYS.SAVED, []));
  const [wishlist, setWishlist] = useState<string[]>(() => readStorage<string[]>(KEYS.WISHLIST, ['zm_prod_001', 'zm_prod_016']));
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() => readStorage<string[]>(KEYS.RECENTLY_VIEWED, ['zm_prod_002', 'zm_prod_003', 'zm_prod_040']));
  const [recentSearches, setRecentSearches] = useState<string[]>(() => readStorage<string[]>(KEYS.RECENT_SEARCHES, ['Headphones', 'Mechanical Keyboard', 'Serum']));
  const [appliedCouponCode, setAppliedCouponCode] = useState<string>('');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [cookieAccepted, setCookieAccepted] = useState<boolean>(() => readStorage<boolean>(KEYS.COOKIE_OK, false));
  const [miniCartOpen, setMiniCartOpen] = useState(false);
  const [cartBounceKey, setCartBounceKey] = useState(0);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const privateLoadedRef = useRef(false);
  const lastSavedPrivateJsonRef = useRef('');

  const pushToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = uid('toast');
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  // Merge Firestore docs over starter seed catalog (excluding admin-archived seed IDs)
  const products = useMemo(() => {
    const archived = new Set(settings.archivedProductIds ?? []);
    const map = new Map<string, Product>();
    for (const p of SEED_PRODUCTS) {
      if (!archived.has(p.id)) map.set(p.id, p);
    }
    for (const p of fsProducts) {
      map.set(p.id, p);
    }
    return Array.from(map.values());
  }, [fsProducts, settings.archivedProductIds]);

  const categories = useMemo(() => {
    const archived = new Set(settings.archivedCategoryIds ?? []);
    const map = new Map<string, Category>();
    for (const c of SEED_CATEGORIES) {
      if (!archived.has(c.id)) map.set(c.id, c);
    }
    for (const c of fsCategories) {
      map.set(c.id, {
        ...c,
        subcategories: c.subcategories ?? CATEGORY_SUBCATEGORIES_MAP[c.id],
      });
    }
    return Array.from(map.values());
  }, [fsCategories, settings.archivedCategoryIds]);

  const brands = useMemo(() => {
    const archived = new Set(settings.archivedBrandIds ?? []);
    const map = new Map<string, Brand>();
    for (const b of SEED_BRANDS) {
      if (!archived.has(b.id)) map.set(b.id, b);
    }
    for (const b of fsBrands) map.set(b.id, b);
    return Array.from(map.values());
  }, [fsBrands, settings.archivedBrandIds]);

  const banners = useMemo(() => {
    const archived = new Set(settings.archivedBannerIds ?? []);
    const map = new Map<string, BannerSlide>();
    for (const b of SEED_BANNERS) {
      if (!archived.has(b.id)) map.set(b.id, b);
    }
    for (const b of fsBanners) map.set(b.id, b);
    return Array.from(map.values());
  }, [fsBanners, settings.archivedBannerIds]);

  const coupons = useMemo(() => {
    const archived = new Set(settings.archivedCouponIds ?? []);
    const map = new Map<string, Coupon>();
    for (const c of SEED_COUPONS) {
      if (!archived.has(c.id)) map.set(c.id, c);
    }
    for (const c of fsCoupons) map.set(c.id, c);
    return Array.from(map.values());
  }, [fsCoupons, settings.archivedCouponIds]);

  const orders = useMemo(() => {
    if (firebaseUser) {
      return [...fsOrders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return SEED_ORDERS;
  }, [fsOrders, firebaseUser]);

  const reviews = useMemo(() => {
    const map = new Map<string, Review>();
    for (const r of SEED_REVIEWS) map.set(r.id, r);
    for (const r of fsReviews) map.set(r.id, r);
    return Array.from(map.values()).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [fsReviews]);

  const questions = useMemo(() => {
    const map = new Map<string, ProductQuestion>();
    for (const q of SEED_QUESTIONS) map.set(q.id, q);
    for (const q of fsQuestions) map.set(q.id, q);
    return Array.from(map.values()).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [fsQuestions]);

  const users = fsUsers;
  const isAdminAuthed = Boolean(firebaseUser?.emailVerified && isAdminClaimed && hasPasswordSignIn);

  // Theme & Language DOM sync
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(KEYS.THEME, theme);
    } catch {}
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('dir', language === 'ur' ? 'rtl' : 'ltr');
    root.setAttribute('lang', language);
    try {
      localStorage.setItem(KEYS.LANG, language);
    } catch {}
  }, [language]);

  useEffect(() => {
    document.documentElement.style.setProperty('--zm-accent', settings.accentColor || '#6D28D9');
    document.documentElement.style.setProperty('--zm-coral', settings.coralColor || '#F97316');
  }, [settings.accentColor, settings.coralColor]);

  // Local cache persistence
  useEffect(() => writeStorage(KEYS.CART, cart), [cart]);
  useEffect(() => writeStorage(KEYS.SAVED, savedForLater), [savedForLater]);
  useEffect(() => writeStorage(KEYS.WISHLIST, wishlist), [wishlist]);
  useEffect(() => writeStorage(KEYS.RECENTLY_VIEWED, recentlyViewed), [recentlyViewed]);
  useEffect(() => writeStorage(KEYS.RECENT_SEARCHES, recentSearches), [recentSearches]);
  useEffect(() => writeStorage(KEYS.NOTIFICATIONS, notifications), [notifications]);

  // 1. Startup Connection Test & One-Time Public Catalog Read
  useEffect(() => {
    let active = true;
    testConnection().then((ok) => {
      if (active) setIsFirebaseConnected(ok);
    });

    async function loadPublicCatalog() {
      try {
        const [
          cfgSnap,
          prodSnap,
          catSnap,
          brandSnap,
          bannerSnap,
          couponSnap,
          revSnap,
          qaSnap,
        ] = await Promise.all([
          getDoc(doc(db, 'storeConfig', 'public')),
          getDocs(query(collection(db, 'products'), limit(100))),
          getDocs(query(collection(db, 'categories'), limit(50))),
          getDocs(query(collection(db, 'brands'), limit(50))),
          getDocs(query(collection(db, 'banners'), where('active', '==', true), limit(20))),
          getDocs(query(collection(db, 'coupons'), where('active', '==', true), limit(50))),
          getDocs(query(collection(db, 'reviews'), where('approved', '==', true), limit(100))),
          getDocs(query(collection(db, 'questions'), limit(100))),
        ]);

        if (!active) return;

        if (cfgSnap.exists()) {
          setSettings((prev) => ({ ...prev, ...(cfgSnap.data() as Partial<StoreSettings>) }));
        }
        setFsProducts(prodSnap.docs.map((d) => ({ ...(d.data() as Product), createdAt: toIso(d.data().createdAt) })));
        setFsCategories(catSnap.docs.map((d) => d.data() as Category));
        setFsBrands(brandSnap.docs.map((d) => d.data() as Brand));
        setFsBanners(bannerSnap.docs.map((d) => d.data() as BannerSlide));
        setFsCoupons(couponSnap.docs.map((d) => d.data() as Coupon));
        setFsReviews(revSnap.docs.map((d) => ({ ...(d.data() as Review), createdAt: toIso(d.data().createdAt) })));
        setFsQuestions(qaSnap.docs.map((d) => ({ ...(d.data() as ProductQuestion), createdAt: toIso(d.data().createdAt) })));
      } catch (err) {
        console.warn('Public catalog bootstrap warning:', err);
      }
    }

    loadPublicCatalog();
    return () => {
      active = false;
    };
  }, []);

  // 2. Firebase Auth State Observer & User Profile Bootstrap
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      privateLoadedRef.current = false;
      setFirebaseUser(fbUser);

      if (!fbUser) {
        setCurrentUser(null);
        setIsAdminClaimed(false);
        setHasPasswordSignIn(false);
        setFsOrders([]);
        setFsUsers([]);
        setAdminMembers([]);
        setAdminInvites([]);
        setAuthReady(true);
        return;
      }

      try {
        // Strict credential check: Admin Panel requires active Email/Password sign-in session
        let passwordProviderUsed = false;
        try {
          const tokenResult = await fbUser.getIdTokenResult();
          passwordProviderUsed = tokenResult.signInProvider === 'password';
        } catch {
          passwordProviderUsed = false;
        }
        setHasPasswordSignIn(passwordProviderUsed);

        // Check admin privilege (bootstrapped owner, existing /admins/{uid}, or invited email)
        let adminFlag = false;
        const userEmail = (fbUser.email || '').toLowerCase();
        if (fbUser.emailVerified && passwordProviderUsed) {
          if (userEmail === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
            adminFlag = true;
            try {
              const ownAdminRef = doc(db, 'admins', fbUser.uid);
              const ownSnap = await getDoc(ownAdminRef);
              if (!ownSnap.exists()) {
                await setDoc(ownAdminRef, {
                  uid: fbUser.uid,
                  email: userEmail,
                  name: (fbUser.displayName || 'Primary Admin').slice(0, 100),
                  role: 'owner',
                  createdAt: serverTimestamp(),
                });
              }
            } catch (err) {
              console.warn('Admin owner sync warning:', err);
            }
          } else {
            const adminDoc = await getDoc(doc(db, 'admins', fbUser.uid));
            if (adminDoc.exists()) {
              adminFlag = true;
            } else if (userEmail) {
              try {
                const inviteQ = query(
                  collection(db, 'adminInvites'),
                  where('email', '==', userEmail),
                  limit(1)
                );
                const inviteSnap = await getDocs(inviteQ);
                const inviteDoc = inviteSnap.docs[0];
                if (inviteDoc && inviteDoc.data()?.active === true) {
                  const inv = inviteDoc.data();
                  await setDoc(doc(db, 'admins', fbUser.uid), {
                    uid: fbUser.uid,
                    email: userEmail,
                    name: String(inv.name || fbUser.displayName || userEmail.split('@')[0]).slice(0, 100),
                    role: 'admin',
                    inviteId: inviteDoc.id,
                    addedBy: String(inv.invitedBy || '').slice(0, 140),
                    createdAt: serverTimestamp(),
                  });
                  adminFlag = true;
                }
              } catch (err) {
                console.warn('Admin invite claim warning:', err);
              }
            }
          }
        }
        setIsAdminClaimed(adminFlag);

        // Ensure /users/{uid} exists
        const userRef = doc(db, 'users', fbUser.uid);
        const userSnap = await getDoc(userRef);
        let userBlocked = false;
        let userName = fbUser.displayName || fbUser.email?.split('@')[0] || 'Shopper';
        let userCreatedAt = new Date().toISOString();

        if (!userSnap.exists()) {
          await setDoc(userRef, {
            id: fbUser.uid,
            name: userName.slice(0, 100),
            blocked: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          const uData = userSnap.data();
          userBlocked = Boolean(uData.blocked);
          userName = String(uData.name || userName);
          userCreatedAt = toIso(uData.createdAt);
        }

        if (userBlocked) {
          await signOut(auth);
          pushToast('This account has been suspended by an administrator.', 'error');
          setAuthReady(true);
          return;
        }

        // Ensure /users/{uid}/private/account exists
        const privRef = doc(db, 'users', fbUser.uid, 'private', 'account');
        const privSnap = await getDoc(privRef);
        let walletBalance = 50;
        let phone = '';
        let addresses = [] as User['addresses'];

        if (!privSnap.exists()) {
          const initCart = readStorage<CartItem[]>(KEYS.CART, []);
          const initSaved = readStorage<CartItem[]>(KEYS.SAVED, []);
          const initWish = readStorage<string[]>(KEYS.WISHLIST, []);
          const initRecent = readStorage<string[]>(KEYS.RECENTLY_VIEWED, []);
          await setDoc(privRef, {
            email: fbUser.email || 'user@zenovamart.com',
            phone: '',
            walletBalance: 50,
            addresses: [],
            cart: initCart.slice(0, 50),
            savedForLater: initSaved.slice(0, 50),
            wishlist: initWish.slice(0, 100),
            recentlyViewed: initRecent.slice(0, 20),
            updatedAt: serverTimestamp(),
          });
        } else {
          const pData = privSnap.data();
          walletBalance = Number(pData.walletBalance ?? 50);
          phone = String(pData.phone || '');
          addresses = Array.isArray(pData.addresses) ? pData.addresses : [];
          if (Array.isArray(pData.cart)) setCart(pData.cart);
          if (Array.isArray(pData.savedForLater)) setSavedForLater(pData.savedForLater);
          if (Array.isArray(pData.wishlist)) setWishlist(pData.wishlist);
          if (Array.isArray(pData.recentlyViewed)) setRecentlyViewed(pData.recentlyViewed);
          lastSavedPrivateJsonRef.current = JSON.stringify({
            cart: pData.cart ?? [],
            savedForLater: pData.savedForLater ?? [],
            wishlist: pData.wishlist ?? [],
            recentlyViewed: pData.recentlyViewed ?? [],
          });
        }

        privateLoadedRef.current = true;
        setCurrentUser({
          id: fbUser.uid,
          name: userName,
          email: fbUser.email || '',
          password: '',
          phone,
          walletBalance,
          addresses,
          blocked: false,
          createdAt: userCreatedAt,
        });
      } catch (err) {
        console.error('Auth profile sync error:', err);
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, [pushToast]);

  // 3. Authenticated Real-Time Listeners (strictly gated on authReady && firebaseUser)
  useEffect(() => {
    const uidVal = firebaseUser?.uid;
    if (!authReady || !uidVal) return;

    const unsubs: Array<() => void> = [];

    // Live storeConfig
    unsubs.push(
      onSnapshot(
        doc(db, 'storeConfig', 'public'),
        (snap) => {
          if (snap.exists()) {
            setSettings((prev) => ({ ...prev, ...(snap.data() as Partial<StoreSettings>) }));
          }
        },
        (err) => handleFirestoreError(err, OperationType.GET, 'storeConfig/public')
      )
    );

    // Live Products
    unsubs.push(
      onSnapshot(
        query(collection(db, 'products'), limit(100)),
        (snap) => {
          setFsProducts(snap.docs.map((d) => ({ ...(d.data() as Product), createdAt: toIso(d.data().createdAt) })));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'products')
      )
    );

    // Live Categories & Brands
    unsubs.push(
      onSnapshot(
        query(collection(db, 'categories'), limit(50)),
        (snap) => setFsCategories(snap.docs.map((d) => d.data() as Category)),
        (err) => handleFirestoreError(err, OperationType.LIST, 'categories')
      )
    );
    unsubs.push(
      onSnapshot(
        query(collection(db, 'brands'), limit(50)),
        (snap) => setFsBrands(snap.docs.map((d) => d.data() as Brand)),
        (err) => handleFirestoreError(err, OperationType.LIST, 'brands')
      )
    );

    // Live Banners & Coupons (admins see paused/hidden too)
    const bannerQ = isAdminClaimed
      ? query(collection(db, 'banners'), limit(30))
      : query(collection(db, 'banners'), where('active', '==', true), limit(20));
    unsubs.push(
      onSnapshot(
        bannerQ,
        (snap) => setFsBanners(snap.docs.map((d) => d.data() as BannerSlide)),
        (err) => handleFirestoreError(err, OperationType.LIST, 'banners')
      )
    );

    const couponQ = isAdminClaimed
      ? query(collection(db, 'coupons'), limit(50))
      : query(collection(db, 'coupons'), where('active', '==', true), limit(50));
    unsubs.push(
      onSnapshot(
        couponQ,
        (snap) => setFsCoupons(snap.docs.map((d) => d.data() as Coupon)),
        (err) => handleFirestoreError(err, OperationType.LIST, 'coupons')
      )
    );

    // Live Orders (admin sees all bounded, customer sees own via rule-enforced where)
    const ordersQ = isAdminClaimed
      ? query(collection(db, 'orders'), limit(100))
      : query(collection(db, 'orders'), where('userId', '==', uidVal), limit(50));
    unsubs.push(
      onSnapshot(
        ordersQ,
        (snap) => {
          setFsOrders(
            snap.docs.map((d) => ({
              ...(d.data() as Order),
              createdAt: toIso(d.data().createdAt),
            }))
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
      )
    );

    // Live Questions
    unsubs.push(
      onSnapshot(
        query(collection(db, 'questions'), limit(100)),
        (snap) => {
          setFsQuestions(
            snap.docs.map((d) => ({
              ...(d.data() as ProductQuestion),
              createdAt: toIso(d.data().createdAt),
            }))
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'questions')
      )
    );

    // Live Reviews
    const revQ = isAdminClaimed
      ? query(collection(db, 'reviews'), limit(100))
      : query(collection(db, 'reviews'), where('approved', '==', true), limit(100));
    unsubs.push(
      onSnapshot(
        revQ,
        (snap) => {
          setFsReviews(
            snap.docs.map((d) => ({
              ...(d.data() as Review),
              createdAt: toIso(d.data().createdAt),
            }))
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'reviews')
      )
    );

    // Admin-only Users, Admins & Invites lists
    if (isAdminClaimed) {
      unsubs.push(
        onSnapshot(
          query(collection(db, 'users'), limit(100)),
          (snap) => {
            setFsUsers(
              snap.docs.map((d) => {
                const raw = d.data();
                return {
                  id: String(raw.id || d.id),
                  name: String(raw.name || 'Customer'),
                  email: '',
                  password: '',
                  walletBalance: 0,
                  addresses: [],
                  blocked: Boolean(raw.blocked),
                  createdAt: toIso(raw.createdAt),
                };
              })
            );
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'users')
        )
      );

      unsubs.push(
        onSnapshot(
          query(collection(db, 'admins'), limit(50)),
          (snap) => {
            setAdminMembers(
              snap.docs.map((d) => {
                const raw = d.data();
                return {
                  uid: String(raw.uid || d.id),
                  email: String(raw.email || ''),
                  name: String(raw.name || 'Admin'),
                  role: raw.role === 'owner' ? 'owner' : 'admin',
                  inviteId: raw.inviteId ? String(raw.inviteId) : undefined,
                  addedBy: raw.addedBy ? String(raw.addedBy) : undefined,
                  createdAt: toIso(raw.createdAt),
                };
              })
            );
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'admins')
        )
      );

      unsubs.push(
        onSnapshot(
          query(collection(db, 'adminInvites'), limit(50)),
          (snap) => {
            setAdminInvites(
              snap.docs.map((d) => {
                const raw = d.data();
                return {
                  id: String(raw.id || d.id),
                  email: String(raw.email || ''),
                  name: String(raw.name || 'Admin'),
                  invitedBy: String(raw.invitedBy || ''),
                  active: Boolean(raw.active),
                  createdAt: toIso(raw.createdAt),
                };
              })
            );
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'adminInvites')
        )
      );
    }

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [authReady, firebaseUser?.uid, isAdminClaimed]);

  // 4. Debounced Private Cart / Wishlist / Saved Sync to Firestore (never writes on mount)
  useEffect(() => {
    const uidVal = firebaseUser?.uid;
    if (!authReady || !uidVal || !privateLoadedRef.current) return;

    const payloadSnapshot = JSON.stringify({
      cart: cart.slice(0, 50),
      savedForLater: savedForLater.slice(0, 50),
      wishlist: wishlist.slice(0, 100),
      recentlyViewed: recentlyViewed.slice(0, 20),
    });
    if (payloadSnapshot === lastSavedPrivateJsonRef.current) return;

    const timer = setTimeout(async () => {
      try {
        await updateDoc(doc(db, 'users', uidVal, 'private', 'account'), {
          cart: cart.slice(0, 50).map((c) => stripUndefined(c as unknown as Record<string, unknown>)),
          savedForLater: savedForLater.slice(0, 50).map((c) => stripUndefined(c as unknown as Record<string, unknown>)),
          wishlist: wishlist.slice(0, 100),
          recentlyViewed: recentlyViewed.slice(0, 20),
          updatedAt: serverTimestamp(),
        });
        lastSavedPrivateJsonRef.current = payloadSnapshot;
      } catch (err) {
        console.warn('Private cart sync skipped:', err);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [authReady, firebaseUser?.uid, cart, savedForLater, wishlist, recentlyViewed]);

  // Auth Methods
  const signInWithGoogle = async (): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      pushToast(`Signed in as ${res.user.displayName || res.user.email}`);
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
      pushToast(msg, 'error');
      return { ok: false, error: msg };
    }
  };

  const mapAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/operation-not-allowed') {
      return 'Email/Password sign-in is not enabled yet in Firebase Console (Authentication -> Sign-in method -> Email/Password -> Enable).';
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return 'Invalid Gmail or password. If this Gmail previously used Google Sign-In, click "Set / Reset Password" to create a password.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'This Gmail already has an account. Switch to "Sign In" or click "Set / Reset Password".';
    }
    if (code === 'auth/weak-password') {
      return 'Password must be at least 6 characters.';
    }
    return err instanceof Error ? err.message : 'Authentication failed.';
  };

  const signInAdminWithEmailPassword = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; needsVerification?: boolean; error?: string }> => {
    const cleanEmail = sanitizeText(email).toLowerCase();
    if (!cleanEmail || !password) {
      return { ok: false, error: 'Enter both Gmail and password.' };
    }
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
      if (!cred.user.emailVerified) {
        try {
          await sendEmailVerification(cred.user);
        } catch {}
        return {
          ok: false,
          needsVerification: true,
          error: `Please verify ${cleanEmail} using the link sent to your inbox, then click "Verify & Enter".`,
        };
      }
      pushToast(`Signed in as ${cleanEmail}`);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: mapAuthError(err) };
    }
  };

  const registerAdminWithEmailPassword = async (
    email: string,
    password: string,
    name?: string
  ): Promise<{ ok: boolean; needsVerification?: boolean; error?: string }> => {
    const cleanEmail = sanitizeText(email).toLowerCase();
    if (!cleanEmail || !password || password.length < 6) {
      return { ok: false, error: 'Enter a valid Gmail and a password of at least 6 characters.' };
    }
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      if (name && name.trim()) {
        await updateProfile(cred.user, { displayName: sanitizeText(name).slice(0, 80) });
      }
      await sendEmailVerification(cred.user);
      return {
        ok: false,
        needsVerification: true,
        error: `Account created! Verification link sent to ${cleanEmail}. Open your Gmail, click the verification link, then click "I've Verified — Continue".`,
      };
    } catch (err) {
      return { ok: false, error: mapAuthError(err) };
    }
  };

  const sendAdminPasswordReset = async (email: string): Promise<{ ok: boolean; error?: string }> => {
    const cleanEmail = sanitizeText(email).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Enter a valid Gmail address first.' };
    }
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      pushToast(`Password setup/reset email sent to ${cleanEmail}`);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: mapAuthError(err) };
    }
  };

  const resendAdminVerification = async (): Promise<{ ok: boolean; error?: string }> => {
    if (!auth.currentUser) return { ok: false, error: 'Not signed in.' };
    try {
      await sendEmailVerification(auth.currentUser);
      pushToast(`Verification email re-sent to ${auth.currentUser.email}`);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: mapAuthError(err) };
    }
  };

  const refreshAuthUser = async (): Promise<boolean> => {
    const user = auth.currentUser;
    if (!user) return false;
    try {
      await user.reload();
      await user.getIdToken(true);
      const updated = auth.currentUser;
      setFirebaseUser(updated ? ({ ...updated } as FirebaseUser) : null);
      if (updated?.emailVerified) {
        let passwordProviderUsed = false;
        try {
          const tokenRes = await updated.getIdTokenResult();
          passwordProviderUsed = tokenRes.signInProvider === 'password';
        } catch {
          passwordProviderUsed = false;
        }
        setHasPasswordSignIn(passwordProviderUsed);
        if (!passwordProviderUsed) {
          setIsAdminClaimed(false);
          return false;
        }
        const emailLower = (updated.email || '').toLowerCase();
        let flag = emailLower === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
        if (!flag) {
          const adm = await getDoc(doc(db, 'admins', updated.uid));
          if (adm.exists()) flag = true;
          else if (emailLower) {
            const invSnap = await getDocs(
              query(collection(db, 'adminInvites'), where('email', '==', emailLower), limit(1))
            );
            const invDoc = invSnap.docs[0];
            if (invDoc && invDoc.data()?.active === true) {
              await setDoc(doc(db, 'admins', updated.uid), {
                uid: updated.uid,
                email: emailLower,
                name: String(invDoc.data().name || updated.displayName || 'Admin').slice(0, 100),
                role: 'admin',
                inviteId: invDoc.id,
                addedBy: String(invDoc.data().invitedBy || '').slice(0, 140),
                createdAt: serverTimestamp(),
              });
              flag = true;
            }
          }
        }
        setIsAdminClaimed(flag);
        return flag;
      }
      return false;
    } catch {
      return false;
    }
  };

  const signOutFirebase = async () => {
    await signOut(auth);
    pushToast('Signed out', 'info');
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  const setLanguage = (lang: Language) => setLanguageState(lang);
  const setCurrency = (cur: Currency) => {
    setCurrencyState(cur);
    try {
      localStorage.setItem(KEYS.CURRENCY, cur);
    } catch {}
  };

  const formatPrice = useCallback(
    (usd: number) => formatCurrency(usd, currency, settings.currencyRates),
    [currency, settings.currencyRates]
  );

  const acceptCookies = () => {
    setCookieAccepted(true);
    writeStorage(KEYS.COOKIE_OK, true);
  };

  const addToCart = useCallback(
    (product: Product, variantId?: string, qty = 1, openDrawer = false): boolean => {
      const variant = variantId
        ? product.variants.find((v) => v.id === variantId)
        : product.variants[0];
      const available = variant ? variant.stock : product.stock;
      if (available <= 0 || product.stock <= 0) {
        pushToast('This item is currently out of stock.', 'error');
        return false;
      }
      const key = `${product.id}__${variant?.id ?? 'base'}`;
      const unitPrice = Number((product.price + (variant?.priceDelta ?? 0)).toFixed(2));
      const variantLabel = variant ? `${variant.colorName}${variant.size !== 'Standard' ? ` / ${variant.size}` : ''}` : undefined;

      setCart((prev) => {
        const existingItem = prev.find((i) => i.id === key);
        if (existingItem) {
          const nextQty = Math.min(available, existingItem.quantity + qty);
          return prev.map((i) => (i.id === key ? { ...i, quantity: nextQty, unitPrice } : i));
        }
        return [
          ...prev,
          {
            id: key,
            productId: product.id,
            variantId: variant?.id,
            variantLabel,
            quantity: Math.min(available, qty),
            unitPrice,
          },
        ];
      });
      setCartBounceKey((k) => k + 1);
      pushToast(`Added "${product.title}" to cart`);
      if (openDrawer) setMiniCartOpen(true);
      return true;
    },
    [pushToast]
  );

  const updateCartQty = (cartItemId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.id !== cartItemId) return item;
        const prod = products.find((p) => p.id === item.productId);
        const variant = prod?.variants.find((v) => v.id === item.variantId);
        const maxStock = variant ? variant.stock : prod?.stock ?? 99;
        return { ...item, quantity: Math.min(qty, Math.max(1, maxStock)) };
      })
    );
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((i) => i.id !== cartItemId));
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCouponCode('');
  };

  const saveItemForLater = (cartItemId: string) => {
    const found = cart.find((i) => i.id === cartItemId);
    if (!found) return;
    setCart((prev) => prev.filter((i) => i.id !== cartItemId));
    setSavedForLater((prev) => (prev.some((s) => s.id === found.id) ? prev : [...prev, found]));
    pushToast('Saved item for later', 'info');
  };

  const moveSavedToCart = (cartItemId: string) => {
    const found = savedForLater.find((i) => i.id === cartItemId);
    if (!found) return;
    setSavedForLater((prev) => prev.filter((i) => i.id !== cartItemId));
    setCart((prev) => (prev.some((c) => c.id === found.id) ? prev : [...prev, found]));
    setCartBounceKey((k) => k + 1);
    pushToast('Moved item back to cart');
  };

  const removeSavedItem = (cartItemId: string) => {
    setSavedForLater((prev) => prev.filter((i) => i.id !== cartItemId));
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
      pushToast(exists ? 'Removed from wishlist' : 'Saved to wishlist', 'info');
      return next;
    });
  };

  const recordProductView = useCallback((productId: string) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 10));
  }, []);

  const recordSearch = (term: string) => {
    const clean = sanitizeText(term);
    if (!clean) return;
    setRecentSearches((prev) => [clean, ...prev.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 6));
  };

  const clearSearchHistory = () => setRecentSearches([]);

  const validateCoupon = (code: string, subtotal: number) => {
    const clean = sanitizeText(code).toUpperCase();
    if (!clean) return { valid: false, discount: 0, error: 'Enter a promo code.' };
    const coupon = coupons.find((c) => c.code.toUpperCase() === clean);
    if (!coupon || !coupon.active) {
      return { valid: false, discount: 0, error: 'Coupon code is invalid or inactive.' };
    }
    if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now() - 86400000) {
      return { valid: false, discount: 0, error: 'This coupon has expired.' };
    }
    if (coupon.usedCount >= coupon.maxUses) {
      return { valid: false, discount: 0, error: 'Coupon usage limit reached.' };
    }
    if (subtotal < coupon.minOrder) {
      return { valid: false, discount: 0, error: `Minimum order of ${formatPrice(coupon.minOrder)} required.` };
    }
    const discount =
      coupon.type === 'percent'
        ? Math.min(subtotal, Number(((subtotal * coupon.value) / 100).toFixed(2)))
        : Math.min(subtotal, coupon.value);
    return { valid: true, discount, coupon };
  };

  const placeOrder = async (payload: Omit<Order, 'id' | 'status' | 'timeline' | 'createdAt'>) => {
    if (payload.items.length === 0) {
      return { ok: false, error: 'Cannot place an order with an empty cart.' };
    }

    for (const item of payload.items) {
      const prod = products.find((p) => p.id === item.productId);
      if (!prod || prod.stock < item.quantity) {
        return { ok: false, error: `Insufficient stock for ${item.title}.` };
      }
    }

    if (payload.paymentMethod !== 'cod') {
      return { ok: false, error: 'Only Cash on Delivery (WhatsApp Order) is supported.' };
    }

    const nowIso = new Date().toISOString();
    const orderId = `ZM-${Math.floor(10500 + Math.random() * 89000)}`;
    const ownerId = firebaseUser?.uid || 'guest';

    let cumulativeImageBytes = 0;
    const cleanItems = payload.items.slice(0, 50).map((it) => {
      let safeImage: string | undefined;
      if (it.image && it.image.length <= 150000 && cumulativeImageBytes + it.image.length <= 650000) {
        safeImage = it.image;
        cumulativeImageBytes += it.image.length;
      }
      return stripUndefined({
        productId: it.productId,
        title: it.title.slice(0, 160),
        variantLabel: it.variantLabel?.slice(0, 80),
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        image: safeImage,
        artworkKind: it.artworkKind,
        artworkAccent: it.artworkAccent,
      });
    });

    const timeline = [
      {
        status: 'Placed' as OrderStatus,
        timestamp: nowIso,
        note: 'WhatsApp Order placed with Cash on Delivery.',
      },
    ];

    const orderDoc = stripUndefined({
      id: orderId,
      userId: ownerId,
      customerName: sanitizeText(payload.customerName).slice(0, 100),
      customerEmail: sanitizeText(payload.customerEmail || 'whatsapp-order@zenovamart.com').slice(0, 140),
      customerPhone: sanitizeText(payload.customerPhone).slice(0, 30),
      shippingAddress: {
        street: sanitizeText(payload.shippingAddress.street).slice(0, 160),
        city: sanitizeText(payload.shippingAddress.city).slice(0, 80),
        postalCode: sanitizeText(payload.shippingAddress.postalCode).slice(0, 30),
        country: sanitizeText(payload.shippingAddress.country).slice(0, 80),
      },
      shippingMethod: payload.shippingMethod,
      paymentMethod: 'cod',
      items: cleanItems,
      subtotal: payload.subtotal,
      discount: payload.discount,
      couponCode: payload.couponCode ? sanitizeText(payload.couponCode).slice(0, 32) : undefined,
      shippingFee: payload.shippingFee,
      tax: payload.tax,
      total: payload.total,
      status: 'Placed',
      timeline,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    try {
      await setDoc(doc(db, 'orders', orderId), orderDoc);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}`);
    }

    // Update stock & coupon usage when authenticated with verified email
    if (firebaseUser?.emailVerified) {
      for (const item of payload.items) {
        const inFs = fsProducts.find((p) => p.id === item.productId);
        if (inFs) {
          const nextStock = Math.max(0, inFs.stock - item.quantity);
          if (nextStock < inFs.stock) {
            try {
              await updateDoc(doc(db, 'products', inFs.id), {
                stock: nextStock,
                updatedAt: serverTimestamp(),
              });
            } catch (err) {
              console.warn('Stock decrement warning:', err);
            }
          }
        }
      }

      if (payload.couponCode) {
        const inFsCoupon = fsCoupons.find(
          (c) => c.code.toUpperCase() === payload.couponCode?.toUpperCase()
        );
        if (inFsCoupon && inFsCoupon.usedCount < inFsCoupon.maxUses) {
          try {
            await updateDoc(doc(db, 'coupons', inFsCoupon.id), {
              usedCount: inFsCoupon.usedCount + 1,
              updatedAt: serverTimestamp(),
            });
          } catch (err) {
            console.warn('Coupon increment warning:', err);
          }
        }
      }
    }

    const newOrder: Order = {
      ...payload,
      items: payload.items.map((it, idx) => ({
        ...it,
        image: (cleanItems[idx]?.image as string | undefined) ?? it.image,
      })),
      id: orderId,
      userId: ownerId,
      status: 'Placed',
      timeline,
      createdAt: nowIso,
    };

    setNotifications((prev) => [
      {
        id: uid('not'),
        title: `WhatsApp Order ${orderId} Saved`,
        message: `Total ${formatPrice(newOrder.total)} · Ready for WhatsApp confirmation.`,
        time: 'Just now',
        read: false,
        href: '#/orders',
      },
      ...prev,
    ]);
    clearCart();
    return { ok: true, order: newOrder };
  };

  const cancelOrder = async (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order || order.status === 'Cancelled' || order.status === 'Delivered') return;
    if (order.status === 'Shipped' || order.status === 'Out for Delivery') {
      pushToast('Shipped orders cannot be cancelled online.', 'error');
      return;
    }
    const nextTimeline = [
      ...order.timeline,
      { status: 'Cancelled' as OrderStatus, timestamp: new Date().toISOString(), note: 'Cancelled by customer.' },
    ];
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'Cancelled',
        timeline: nextTimeline,
        updatedAt: serverTimestamp(),
      });
      pushToast(`Order ${orderId} cancelled.`, 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const reorder = (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    let added = 0;
    for (const item of order.items) {
      const prod = products.find((p) => p.id === item.productId);
      if (prod && prod.stock > 0) {
        addToCart(prod, undefined, item.quantity, false);
        added++;
      }
    }
    if (added > 0) setMiniCartOpen(true);
    else pushToast('Items from that order are currently out of stock.', 'error');
  };

  const submitReview = async (productId: string, rating: number, title: string, comment: string) => {
    if (!firebaseUser) {
      pushToast('Sign in with Google to post a verified review.', 'error');
      return;
    }
    const cleanTitle = sanitizeText(title).slice(0, 120);
    const cleanComment = sanitizeText(comment).slice(0, 1200);
    if (!cleanTitle || !cleanComment) return;
    const revId = uid('rev');
    try {
      await setDoc(doc(db, 'reviews', revId), {
        id: revId,
        productId,
        authorId: firebaseUser.uid,
        authorName: (currentUser?.name || firebaseUser.displayName || 'Verified Shopper').slice(0, 80),
        rating: Math.min(5, Math.max(1, Math.round(rating))),
        title: cleanTitle,
        comment: cleanComment,
        approved: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      pushToast('Review saved to Firebase!');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `reviews/${revId}`);
    }
  };

  const askProductQuestion = async (productId: string, questionText: string) => {
    if (!firebaseUser) {
      pushToast('Sign in with Google to ask a product question.', 'error');
      return;
    }
    const clean = sanitizeText(questionText).slice(0, 600);
    if (clean.length < 3) {
      pushToast('Question must be at least 3 characters.', 'error');
      return;
    }
    const qaId = uid('qa');
    try {
      await setDoc(doc(db, 'questions', qaId), {
        id: qaId,
        productId,
        authorId: firebaseUser.uid,
        authorName: (currentUser?.name || firebaseUser.displayName || 'Shopper').slice(0, 80),
        question: clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      pushToast('Question saved to Firebase!');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `questions/${qaId}`);
    }
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const subscribeNewsletter = async (email: string): Promise<boolean> => {
    const clean = sanitizeText(email).toLowerCase().slice(0, 140);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      pushToast('Please enter a valid email address.', 'error');
      return false;
    }
    if (!firebaseUser) {
      pushToast('Sign in with Google to save newsletter subscription to Firebase.', 'info');
      return false;
    }
    const subId = `sub_${firebaseUser.uid}`;
    try {
      await setDoc(doc(db, 'newsletter', subId), {
        id: subId,
        userId: firebaseUser.uid,
        email: clean,
        createdAt: serverTimestamp(),
      });
      pushToast('Subscribed & saved to Firebase!');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `newsletter/${subId}`);
    }
  };

  const submitContactMessage = async (name: string, email: string, message: string): Promise<boolean> => {
    const cleanName = sanitizeText(name).slice(0, 100);
    const cleanEmail = sanitizeText(email).slice(0, 140);
    const cleanMsg = sanitizeText(message).slice(0, 2000);
    if (!cleanName || !cleanEmail || cleanMsg.length < 2) return false;
    if (!firebaseUser) {
      pushToast('Please sign in with Google to submit a support inquiry.', 'error');
      return false;
    }
    const msgId = uid('msg');
    try {
      await setDoc(doc(db, 'contactMessages', msgId), {
        id: msgId,
        userId: firebaseUser.uid,
        name: cleanName,
        email: cleanEmail,
        message: cleanMsg,
        createdAt: serverTimestamp(),
      });
      pushToast('Inquiry saved to Firebase!');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `contactMessages/${msgId}`);
    }
  };

  // Legacy stubs kept compatible with AccountPage (now powered by Google Auth)
  const loginCustomer = () => ({ ok: false, error: 'Use Google Sign-In above.' });
  const registerCustomer = () => ({ ok: false, error: 'Use Google Sign-In above.' });
  const logoutCustomer = () => {
    void signOutFirebase();
  };
  const resetCustomerPasswordDemo = () => ({ ok: false, error: 'Managed via your Google Account.' });

  const updateCustomerProfile = async (updates: Partial<Pick<User, 'name' | 'phone' | 'addresses'>>) => {
    if (!firebaseUser || !currentUser) return;
    try {
      if (updates.name && updates.name.trim()) {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          name: sanitizeText(updates.name).slice(0, 100),
          updatedAt: serverTimestamp(),
        });
      }
      if (updates.phone !== undefined || updates.addresses !== undefined) {
        await updateDoc(doc(db, 'users', firebaseUser.uid, 'private', 'account'), {
          phone: sanitizeText(updates.phone ?? currentUser.phone ?? '').slice(0, 30),
          addresses: (updates.addresses ?? currentUser.addresses).slice(0, 20),
          updatedAt: serverTimestamp(),
        });
      }
      setCurrentUser((prev) => (prev ? { ...prev, ...updates } : prev));
      pushToast('Profile saved to Firebase');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
    }
  };

  const loginAdmin = () => isAdminAuthed;
  const logoutAdmin = () => {
    void signOutFirebase();
  };

  // ======================== ADMIN FIRESTORE CRUD ========================
  const upsertProduct = async (product: Product) => {
    if (!isAdminAuthed) {
      pushToast('Sign in with your Google Admin account to modify products.', 'error');
      return;
    }
    const cleanImages = sanitizeImageUrls(product.images);
    if (product.images.length > cleanImages.length) {
      pushToast('Oversized images were omitted (max ~150KB each for cloud sync).', 'info');
    }
    const isExistingFs = fsProducts.some((p) => p.id === product.id);
    const payload = stripUndefined({
      id: product.id,
      title: sanitizeText(product.title).slice(0, 160),
      slug: sanitizeText(product.slug || product.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 180),
      description: sanitizeText(product.description).slice(0, 2000),
      specs: product.specs ?? {},
      categoryId: product.categoryId,
      brandId: product.brandId,
      price: Number(product.price) || 0,
      compareAtPrice: product.compareAtPrice ?? null,
      discountPercent: product.discountPercent ?? null,
      stock: Math.max(0, Number(product.stock) || 0),
      rating: Number(product.rating) || 4.8,
      reviewCount: Math.max(0, Number(product.reviewCount) || 0),
      images: cleanImages,
      artworkKind: product.artworkKind,
      artworkAccent: product.artworkAccent,
      variants: (product.variants ?? []).slice(0, 20),
      tags: (product.tags ?? []).slice(0, 10).map((tg) => String(tg).slice(0, 40)),
      featured: Boolean(product.featured),
      flashSale: Boolean(product.flashSale),
      trending: Boolean(product.trending),
      newArrival: Boolean(product.newArrival),
      bestSeller: Boolean(product.bestSeller),
      freeShipping: Boolean(product.freeShipping),
      updatedAt: serverTimestamp(),
    });

    try {
      if (isExistingFs) {
        const updateFields = { ...payload };
        delete updateFields.id;
        await updateDoc(doc(db, 'products', product.id), updateFields);
      } else {
        await setDoc(doc(db, 'products', product.id), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }
      pushToast(`Saved "${product.title}" to Firebase`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `products/${product.id}`);
    }
  };

  const deleteProducts = async (ids: string[]) => {
    if (!isAdminAuthed) {
      pushToast('Admin Gmail & Password sign-in required.', 'error');
      return;
    }
    const seedIdsToArchive: string[] = [];
    for (const id of ids) {
      if (fsProducts.some((p) => p.id === id)) {
        try {
          await deleteDoc(doc(db, 'products', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `products/${id}`);
        }
      }
      if (SEED_PRODUCTS.some((p) => p.id === id)) {
        seedIdsToArchive.push(id);
      }
    }
    if (seedIdsToArchive.length > 0) {
      const nextArchived = Array.from(new Set([...(settings.archivedProductIds ?? []), ...seedIdsToArchive])).slice(0, 200);
      await updateSettings({ ...settings, archivedProductIds: nextArchived });
    }
    pushToast(`Deleted ${ids.length} product(s)`, 'info');
  };

  const importProductsBulk = async (items: Product[]) => {
    if (!isAdminAuthed) {
      pushToast('Admin Gmail & Password sign-in required.', 'error');
      return;
    }
    for (const item of items.slice(0, 25)) {
      await upsertProduct(item);
    }
  };

  const upsertCategory = async (cat: Category) => {
    if (!isAdminAuthed) {
      pushToast('Admin Gmail & Password sign-in required.', 'error');
      return;
    }
    try {
      await setDoc(doc(db, 'categories', cat.id), {
        id: cat.id,
        name: sanitizeText(cat.name).slice(0, 80),
        nameUr: sanitizeText(cat.nameUr).slice(0, 80),
        slug: sanitizeText(cat.slug).slice(0, 90),
        icon: cat.icon,
        accent: cat.accent,
        updatedAt: serverTimestamp(),
      });
      pushToast(`Saved category "${cat.name}" to Firebase`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `categories/${cat.id}`);
    }
  };

  const deleteCategory = async (id: string) => {
    if (!isAdminAuthed) return;
    if (fsCategories.some((c) => c.id === id)) {
      try {
        await deleteDoc(doc(db, 'categories', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `categories/${id}`);
      }
    }
    if (SEED_CATEGORIES.some((c) => c.id === id)) {
      const nextArchived = Array.from(new Set([...(settings.archivedCategoryIds ?? []), id])).slice(0, 100);
      await updateSettings({ ...settings, archivedCategoryIds: nextArchived });
    }
    pushToast('Category removed', 'info');
  };

  const upsertBrand = async (brand: Brand) => {
    if (!isAdminAuthed) {
      pushToast('Admin Gmail & Password sign-in required.', 'error');
      return;
    }
    try {
      await setDoc(doc(db, 'brands', brand.id), {
        id: brand.id,
        name: sanitizeText(brand.name).slice(0, 80),
        country: sanitizeText(brand.country).slice(0, 60),
        updatedAt: serverTimestamp(),
      });
      pushToast(`Saved brand "${brand.name}" to Firebase`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `brands/${brand.id}`);
    }
  };

  const deleteBrand = async (id: string) => {
    if (!isAdminAuthed) return;
    if (fsBrands.some((b) => b.id === id)) {
      try {
        await deleteDoc(doc(db, 'brands', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `brands/${id}`);
      }
    }
    if (SEED_BRANDS.some((b) => b.id === id)) {
      const nextArchived = Array.from(new Set([...(settings.archivedBrandIds ?? []), id])).slice(0, 100);
      await updateSettings({ ...settings, archivedBrandIds: nextArchived });
    }
    pushToast('Brand removed', 'info');
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus, note?: string) => {
    if (!isAdminAuthed) return;
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    const nextTimeline = [
      ...order.timeline,
      {
        status,
        timestamp: new Date().toISOString(),
        note: note || `Status updated to ${status} by administrator.`,
      },
    ];
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status,
        timeline: nextTimeline,
        updatedAt: serverTimestamp(),
      });
      pushToast(`Order ${orderId} marked ${status}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const deleteOrder = async (orderId: string) => {
    if (!isAdminAuthed) return;
    try {
      await deleteDoc(doc(db, 'orders', orderId));
      pushToast(`Order ${orderId} deleted`, 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `orders/${orderId}`);
    }
  };

  const toggleBlockUser = async (userId: string) => {
    if (!isAdminAuthed) return;
    const target = fsUsers.find((u) => u.id === userId);
    if (!target) return;
    try {
      await updateDoc(doc(db, 'users', userId), {
        blocked: !target.blocked,
        updatedAt: serverTimestamp(),
      });
      pushToast('Customer status updated', 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${userId}`);
    }
  };

  const deleteUser = async (userId: string) => {
    if (!isAdminAuthed) return;
    try {
      await deleteDoc(doc(db, 'users', userId));
      pushToast('Customer record deleted', 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${userId}`);
    }
  };

  const upsertCoupon = async (coupon: Coupon) => {
    if (!isAdminAuthed) {
      pushToast('Admin Gmail & Password sign-in required.', 'error');
      return;
    }
    try {
      await setDoc(doc(db, 'coupons', coupon.id), {
        id: coupon.id,
        code: sanitizeText(coupon.code).toUpperCase().slice(0, 32),
        type: coupon.type,
        value: Number(coupon.value),
        minOrder: Number(coupon.minOrder),
        maxUses: Number(coupon.maxUses),
        usedCount: Number(coupon.usedCount),
        expiresAt: coupon.expiresAt,
        active: Boolean(coupon.active),
        updatedAt: serverTimestamp(),
      });
      pushToast(`Saved coupon "${coupon.code}" to Firebase`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `coupons/${coupon.id}`);
    }
  };

  const deleteCoupon = async (id: string) => {
    if (!isAdminAuthed) return;
    if (fsCoupons.some((c) => c.id === id)) {
      try {
        await deleteDoc(doc(db, 'coupons', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `coupons/${id}`);
      }
    }
    if (SEED_COUPONS.some((c) => c.id === id)) {
      const nextArchived = Array.from(new Set([...(settings.archivedCouponIds ?? []), id])).slice(0, 100);
      await updateSettings({ ...settings, archivedCouponIds: nextArchived });
    }
    pushToast('Coupon deleted', 'info');
  };

  const upsertBanner = async (banner: BannerSlide) => {
    if (!isAdminAuthed) {
      pushToast('Admin Gmail & Password sign-in required.', 'error');
      return;
    }
    try {
      await setDoc(
        doc(db, 'banners', banner.id),
        stripUndefined({
          id: banner.id,
          title: sanitizeText(banner.title).slice(0, 140),
          subtitle: sanitizeText(banner.subtitle).slice(0, 300),
          ctaLabel: sanitizeText(banner.ctaLabel).slice(0, 50),
          ctaHash: sanitizeText(banner.ctaHash).slice(0, 120),
          image: banner.image && banner.image.length <= 150000 ? banner.image : null,
          gradientFrom: banner.gradientFrom,
          gradientTo: banner.gradientTo,
          placement: banner.placement === 'side' ? 'side' : 'hero',
          active: Boolean(banner.active),
          updatedAt: serverTimestamp(),
        })
      );
      pushToast('Banner slide saved to Firebase');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `banners/${banner.id}`);
    }
  };

  const deleteBanner = async (id: string) => {
    if (!isAdminAuthed) return;
    if (fsBanners.some((b) => b.id === id)) {
      try {
        await deleteDoc(doc(db, 'banners', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `banners/${id}`);
      }
    }
    if (SEED_BANNERS.some((b) => b.id === id)) {
      const nextArchived = Array.from(new Set([...(settings.archivedBannerIds ?? []), id])).slice(0, 50);
      await updateSettings({ ...settings, archivedBannerIds: nextArchived });
    }
    pushToast('Banner removed', 'info');
  };

  const approveReview = async (id: string, approved: boolean) => {
    if (!isAdminAuthed) return;
    if (!fsReviews.some((r) => r.id === id)) {
      pushToast('Only Firebase-stored reviews can be moderated.', 'info');
      return;
    }
    try {
      await updateDoc(doc(db, 'reviews', id), { approved, updatedAt: serverTimestamp() });
      pushToast(approved ? 'Review approved' : 'Review hidden', 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `reviews/${id}`);
    }
  };

  const deleteReview = async (id: string) => {
    if (!isAdminAuthed) return;
    try {
      await deleteDoc(doc(db, 'reviews', id));
      pushToast('Review deleted', 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `reviews/${id}`);
    }
  };

  const answerQuestion = async (id: string, answer: string) => {
    if (!isAdminAuthed) return;
    try {
      await updateDoc(doc(db, 'questions', id), {
        answer: sanitizeText(answer).slice(0, 1000),
        updatedAt: serverTimestamp(),
      });
      pushToast('Answer saved to Firebase');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `questions/${id}`);
    }
  };

  const updateSettings = async (next: StoreSettings) => {
    if (!isAdminAuthed) {
      pushToast('Admin sign-in required to save store settings.', 'error');
      return;
    }
    const payload = stripUndefined({
      storeName: sanitizeText(next.storeName).slice(0, 80),
      customLogo: next.customLogo && next.customLogo.length <= 150000 ? next.customLogo : null,
      topBannerImage: next.topBannerImage && next.topBannerImage.length <= 150000 ? next.topBannerImage : null,
      topBannerHash: next.topBannerHash ? sanitizeText(next.topBannerHash).slice(0, 140) : null,
      announcementText: sanitizeText(next.announcementText).slice(0, 240),
      showAnnouncement: Boolean(next.showAnnouncement),
      flashSaleEndAt: next.flashSaleEndAt,
      homepageSections: next.homepageSections.slice(0, 10),
      contactEmail: sanitizeText(next.contactEmail).slice(0, 140),
      contactPhone: sanitizeText(next.contactPhone).slice(0, 40),
      whatsappNumber: sanitizeText(next.whatsappNumber || '03367887262').slice(0, 40),
      contactAddress: sanitizeText(next.contactAddress).slice(0, 240),
      currencyRates: next.currencyRates,
      standardShippingFee: Number(next.standardShippingFee) || 0,
      expressShippingFee: Number(next.expressShippingFee) || 0,
      sameDayShippingFee: Number(next.sameDayShippingFee) || 0,
      freeShippingThreshold: Number(next.freeShippingThreshold) || 0,
      taxPercent: Number(next.taxPercent) || 0,
      accentColor: next.accentColor,
      coralColor: next.coralColor,
      archivedProductIds: (next.archivedProductIds ?? []).slice(0, 200),
      archivedCategoryIds: (next.archivedCategoryIds ?? []).slice(0, 100),
      archivedBrandIds: (next.archivedBrandIds ?? []).slice(0, 100),
      archivedBannerIds: (next.archivedBannerIds ?? []).slice(0, 50),
      archivedCouponIds: (next.archivedCouponIds ?? []).slice(0, 100),
      updatedAt: serverTimestamp(),
    });

    try {
      await setDoc(doc(db, 'storeConfig', 'public'), payload);
      setSettings(next);
      pushToast('Store settings saved to Firebase');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'storeConfig/public');
    }
  };

  const inviteAdminByEmail = async (
    email: string,
    name: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!isAdminAuthed || !firebaseUser) {
      return { ok: false, error: 'Admin privileges required.' };
    }
    const cleanEmail = sanitizeText(email).toLowerCase().slice(0, 140);
    const cleanName = sanitizeText(name || cleanEmail.split('@')[0]).slice(0, 100);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Enter a valid Gmail address.' };
    }
    if (adminInvites.some((i) => i.email.toLowerCase() === cleanEmail && i.active)) {
      return { ok: false, error: 'An active admin invite already exists for this Gmail.' };
    }
    const inviteId = uid('inv');
    try {
      await setDoc(doc(db, 'adminInvites', inviteId), {
        id: inviteId,
        email: cleanEmail,
        name: cleanName,
        invitedBy: (firebaseUser.email || BOOTSTRAPPED_ADMIN_EMAIL).slice(0, 140),
        active: true,
        createdAt: serverTimestamp(),
      });
      pushToast(`Admin access granted to ${cleanEmail}`);
      return { ok: true };
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `adminInvites/${inviteId}`);
    }
  };

  const revokeAdminInvite = async (inviteId: string) => {
    if (!isAdminAuthed) return;
    try {
      await deleteDoc(doc(db, 'adminInvites', inviteId));
      pushToast('Admin invite revoked', 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `adminInvites/${inviteId}`);
    }
  };

  const removeAdminMember = async (targetUid: string) => {
    if (!isAdminAuthed || !firebaseUser) return;
    if (targetUid === firebaseUser.uid) {
      pushToast('You cannot remove your own active admin account.', 'error');
      return;
    }
    try {
      await deleteDoc(doc(db, 'admins', targetUid));
      pushToast('Admin access removed', 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `admins/${targetUid}`);
    }
  };

  // Guarded one-time explicit starter sync (<= 10 flagship products)
  const syncStarterCatalogToFirebase = async () => {
    if (!isAdminAuthed) {
      pushToast('Admin Google sign-in required.', 'error');
      return;
    }
    try {
      const batch = writeBatch(db);
      for (const p of SEED_PRODUCTS.slice(0, 8)) {
        batch.set(doc(db, 'products', p.id), {
          ...stripUndefined(p as unknown as Record<string, unknown>),
          images: sanitizeImageUrls(p.images),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      pushToast('Synced 8 flagship products to Firebase');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products');
    }
  };

  const exportFullBackup = (): string =>
    JSON.stringify(
      {
        version: 2,
        exportedAt: new Date().toISOString(),
        products,
        categories,
        brands,
        banners,
        coupons,
        orders,
        reviews,
        questions,
        users,
        settings,
      },
      null,
      2
    );

  const restoreFullBackup = () => ({
    ok: false,
    error: 'Use CSV product import or Firebase console for bulk restores.',
  });

  const resetDemoData = async () => {
    if (!isAdminAuthed) return;
    await updateSettings({
      ...DEFAULT_SETTINGS,
      archivedProductIds: [],
      archivedCategoryIds: [],
      archivedBrandIds: [],
      archivedBannerIds: [],
      archivedCouponIds: [],
    });
    pushToast('Storefront defaults restored', 'info');
  };

  return (
    <StoreContext.Provider
      value={{
        authReady,
        firebaseUser,
        isFirebaseConnected,
        signInWithGoogle,
        signInAdminWithEmailPassword,
        registerAdminWithEmailPassword,
        sendAdminPasswordReset,
        resendAdminVerification,
        refreshAuthUser,
        signOutFirebase,
        theme,
        toggleTheme,
        language,
        setLanguage,
        currency,
        setCurrency,
        formatPrice,
        toasts,
        pushToast,
        miniCartOpen,
        setMiniCartOpen,
        cartBounceKey,
        cookieAccepted,
        acceptCookies,
        products,
        categories,
        brands,
        banners,
        coupons,
        orders,
        reviews,
        questions,
        users,
        adminMembers,
        adminInvites,
        settings,
        notifications,
        cart,
        savedForLater,
        wishlist,
        recentlyViewed,
        recentSearches,
        appliedCouponCode,
        setAppliedCouponCode,
        currentUser,
        isAdminAuthed,
        hasPasswordSignIn,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        saveItemForLater,
        moveSavedToCart,
        removeSavedItem,
        toggleWishlist,
        recordProductView,
        recordSearch,
        clearSearchHistory,
        validateCoupon,
        placeOrder,
        cancelOrder,
        reorder,
        submitReview,
        askProductQuestion,
        markAllNotificationsRead,
        subscribeNewsletter,
        submitContactMessage,
        loginCustomer,
        registerCustomer,
        logoutCustomer,
        resetCustomerPasswordDemo,
        updateCustomerProfile,
        loginAdmin,
        logoutAdmin,
        upsertProduct,
        deleteProducts,
        importProductsBulk,
        upsertCategory,
        deleteCategory,
        upsertBrand,
        deleteBrand,
        updateOrderStatus,
        deleteOrder,
        toggleBlockUser,
        deleteUser,
        upsertCoupon,
        deleteCoupon,
        upsertBanner,
        deleteBanner,
        approveReview,
        deleteReview,
        answerQuestion,
        updateSettings,
        inviteAdminByEmail,
        revokeAdminInvite,
        removeAdminMember,
        syncStarterCatalogToFirebase,
        exportFullBackup,
        restoreFullBackup,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
