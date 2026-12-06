export type Language = 'en' | 'ur';
export type Currency = 'USD' | 'PKR' | 'EUR';
export type ThemeMode = 'light' | 'dark';

export type OrderStatus =
  | 'Placed'
  | 'Packed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type ArtworkKind =
  | 'headphones'
  | 'earbuds'
  | 'speaker'
  | 'watch'
  | 'laptop'
  | 'keyboard'
  | 'camera'
  | 'charger'
  | 'lamp'
  | 'chair'
  | 'vase'
  | 'coffee'
  | 'blender'
  | 'pan'
  | 'jacket'
  | 'hoodie'
  | 'dress'
  | 'shirt'
  | 'sunglasses'
  | 'sneakers'
  | 'boots'
  | 'heels'
  | 'ring'
  | 'serum'
  | 'perfume'
  | 'cream'
  | 'dumbbell'
  | 'yogamat'
  | 'backpack'
  | 'luggage'
  | 'notebook'
  | 'deskmat'
  | 'wrench'
  | 'gamepad'
  | 'car'
  | 'paw'
  | 'leaf'
  | 'phone'
  | 'guitar'
  | 'baby'
  | 'scissors'
  | 'appliance'
  | 'shield'
  | 'heart';

export interface ProductVariant {
  id: string;
  colorName: string;
  colorHex: string;
  size: string;
  priceDelta: number;
  stock: number;
  sku: string;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  description: string;
  specs: Record<string, string>;
  categoryId: string;
  brandId: string;
  price: number; // Base USD price
  compareAtPrice?: number;
  discountPercent?: number;
  stock: number;
  rating: number;
  reviewCount: number;
  images: string[]; // Generated paths, data URIs, or empty (uses artworkKind)
  artworkKind: ArtworkKind;
  artworkAccent: string;
  variants: ProductVariant[];
  tags: string[];
  featured: boolean;
  flashSale: boolean;
  trending: boolean;
  newArrival: boolean;
  bestSeller: boolean;
  freeShipping: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  nameUr: string;
  slug: string;
  icon: ArtworkKind;
  accent: string;
  subcategories?: string[];
}

export interface Brand {
  id: string;
  name: string;
  country: string;
}

export interface CartItem {
  id: string; // cart item key: productId + variantId
  productId: string;
  variantId?: string;
  variantLabel?: string;
  quantity: number;
  unitPrice: number;
}

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  phone?: string;
  walletBalance: number;
  addresses: Address[];
  blocked: boolean;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  title: string;
  variantLabel?: string;
  quantity: number;
  unitPrice: number;
  image?: string;
  artworkKind: ArtworkKind;
  artworkAccent: string;
}

export interface OrderTimelineEntry {
  status: OrderStatus;
  timestamp: string;
  note: string;
}

export interface Order {
  id: string;
  userId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    street: string;
    city: string;
    postalCode: string;
    country: string;
  };
  shippingMethod: 'standard' | 'express' | 'sameday';
  paymentMethod: 'cod' | 'card' | 'wallet';
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  shippingFee: number;
  tax: number;
  total: number;
  status: OrderStatus;
  timeline: OrderTimelineEntry[];
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  userId?: string;
  authorId?: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  approved: boolean;
  createdAt: string;
}

export interface ProductQuestion {
  id: string;
  productId: string;
  authorId?: string;
  authorName: string;
  question: string;
  answer?: string;
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minOrder: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  active: boolean;
}

export interface BannerSlide {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHash: string;
  image?: string;
  gradientFrom: string;
  gradientTo: string;
  placement?: 'hero' | 'side';
  active: boolean;
}

export interface StoreSettings {
  storeName: string;
  customLogo?: string;
  topBannerImage?: string;
  topBannerHash?: string;
  announcementText: string;
  showAnnouncement: boolean;
  flashSaleEndAt: string;
  homepageSections: Array<'flash' | 'trending' | 'new' | 'bestsellers' | 'under10' | 'recommended'>;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber?: string;
  contactAddress: string;
  currencyRates: Record<Currency, number>;
  standardShippingFee: number;
  expressShippingFee: number;
  sameDayShippingFee: number;
  freeShippingThreshold: number;
  taxPercent: number;
  accentColor: string;
  coralColor: string;
  adminUsername: string;
  adminPassword: string;
  archivedProductIds?: string[];
  archivedCategoryIds?: string[];
  archivedBrandIds?: string[];
  archivedBannerIds?: string[];
  archivedCouponIds?: string[];
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  href?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export interface AdminMember {
  uid: string;
  email: string;
  name: string;
  role: 'owner' | 'admin';
  inviteId?: string;
  addedBy?: string;
  createdAt: string;
}

export interface AdminInvite {
  id: string;
  email: string;
  name: string;
  invitedBy: string;
  active: boolean;
  createdAt: string;
}
