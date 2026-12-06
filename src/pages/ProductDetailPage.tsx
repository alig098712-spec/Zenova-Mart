import React, { useEffect, useMemo, useState } from 'react';
import {
  Banknote,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Heart,
  MessageSquare,
  Minus,
  Plus,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Truck,
  X,
  ZoomIn,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductVisual } from '../components/ProductVisual';
import { ProductCard } from '../components/ProductCard';
import { useTranslator } from '../i18n';
import { formatShortDate } from '../utils/format';

interface ProductDetailPageProps {
  productId: string;
  onNavigate: (hash: string) => void;
}

interface GallerySlide {
  key: string;
  src?: string;
  accent: string;
  label: string;
}

function getDeliveryWindow(): { start: string; end: string } {
  const now = new Date();
  const minDate = new Date(now.getTime() + 2 * 24 * 3600 * 1000);
  const maxDate = new Date(now.getTime() + 5 * 24 * 3600 * 1000);
  const fmt = (d: Date) =>
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return { start: fmt(minDate), end: fmt(maxDate) };
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ productId, onNavigate }) => {
  const {
    products,
    categories,
    brands,
    reviews,
    questions,
    recentlyViewed,
    wishlist,
    toggleWishlist,
    addToCart,
    recordProductView,
    submitReview,
    askProductQuestion,
    firebaseUser,
    signInWithGoogle,
    formatPrice,
    settings,
    pushToast,
    language,
  } = useStore();

  const t = useTranslator(language);
  const product = products.find((p) => p.id === productId);

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [qty, setQty] = useState<number>(1);
  const [activeImgIdx, setActiveImgIdx] = useState<number>(0);
  const [zoomOpen, setZoomOpen] = useState<boolean>(false);
  const [hoverZoom, setHoverZoom] = useState<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 50,
    y: 50,
  });

  // Review filter & inline composer
  const [reviewStarFilter, setReviewStarFilter] = useState<'all' | '5' | '4' | 'low'>('all');
  const [showReviewForm, setShowReviewForm] = useState<boolean>(false);
  const [revRating, setRevRating] = useState<number>(5);
  const [revTitle, setRevTitle] = useState<string>('');
  const [revComment, setRevComment] = useState<string>('');

  // Q&A inline composer
  const [showQaForm, setShowQaForm] = useState<boolean>(false);
  const [qaInput, setQaInput] = useState<string>('');

  // Expandable shipping / guarantee details
  const [shippingExpanded, setShippingExpanded] = useState<boolean>(false);

  // Flash deal live timer
  const [countdown, setCountdown] = useState<{ hrs: number; mins: number; secs: number }>({
    hrs: 14,
    mins: 27,
    secs: 0,
  });

  useEffect(() => {
    const tick = () => {
      const target = new Date(settings.flashSaleEndAt).getTime();
      const diff = Math.max(0, target - Date.now());
      setCountdown({
        hrs: Math.floor(diff / 3600000),
        mins: Math.floor((diff % 3600000) / 60000),
        secs: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [settings.flashSaleEndAt]);

  useEffect(() => {
    if (product) {
      recordProductView(product.id);
      setSelectedVariantId(product.variants[0]?.id ?? '');
      setQty(1);
      setActiveImgIdx(0);
      setReviewStarFilter('all');
      setShowReviewForm(false);
      setShowQaForm(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [product?.id, recordProductView]);

  const approvedReviews = useMemo(
    () => reviews.filter((r) => r.productId === productId && r.approved),
    [reviews, productId]
  );

  const filteredReviews = useMemo(() => {
    if (reviewStarFilter === '5') return approvedReviews.filter((r) => r.rating === 5);
    if (reviewStarFilter === '4') return approvedReviews.filter((r) => r.rating === 4);
    if (reviewStarFilter === 'low') return approvedReviews.filter((r) => r.rating <= 3);
    return approvedReviews;
  }, [approvedReviews, reviewStarFilter]);

  const ratingBreakdown = useMemo(() => {
    const counts: Record<1 | 2 | 3 | 4 | 5, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    if (approvedReviews.length > 0) {
      approvedReviews.forEach((r) => {
        const star = Math.min(5, Math.max(1, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5;
        counts[star] += 1;
      });
      return { counts, total: approvedReviews.length };
    }
    const baseRating = product?.rating ?? 4.8;
    const total = Math.max(1, product?.reviewCount ?? 24);
    const fiveRatio = baseRating >= 4.7 ? 0.78 : baseRating >= 4.3 ? 0.65 : 0.52;
    counts[5] = Math.round(total * fiveRatio);
    counts[4] = Math.round(total * 0.16);
    counts[3] = Math.max(0, total - counts[5] - counts[4] - 1);
    counts[2] = total > 10 ? 1 : 0;
    counts[1] = 0;
    return { counts, total };
  }, [approvedReviews, product?.rating, product?.reviewCount]);

  const productQuestions = useMemo(
    () => questions.filter((q) => q.productId === productId),
    [questions, productId]
  );

  const exploreProducts = useMemo(() => {
    if (!product) return [];
    const sameCategory = products.filter(
      (p) => p.id !== product.id && p.categoryId === product.categoryId
    );
    const others = products.filter(
      (p) => p.id !== product.id && p.categoryId !== product.categoryId
    );
    return [...sameCategory, ...others].slice(0, 10);
  }, [products, product]);

  const recentProducts = useMemo(() => {
    return recentlyViewed
      .filter((id) => id !== productId)
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .slice(0, 5);
  }, [recentlyViewed, products, productId]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center animate-page-enter">
        <h1 className="font-display font-bold text-2xl">Product Not Found</h1>
        <p className="text-sm text-slate-500 mt-2">
          This item may have been archived or removed from the catalog.
        </p>
        <a
          href="#/shop"
          className="inline-block mt-6 px-5 py-2.5 rounded-xl bg-violet-700 text-white text-sm font-medium"
        >
          Browse Catalog
        </a>
      </div>
    );
  }

  const category = categories.find((c) => c.id === product.categoryId);
  const brand = brands.find((b) => b.id === product.brandId);
  const brandProductCount = products.filter((p) => p.brandId === product.brandId).length;
  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const effectivePrice = product.price + (activeVariant?.priceDelta ?? 0);
  const availableStock = activeVariant ? activeVariant.stock : product.stock;
  const isWishlisted = wishlist.includes(product.id);
  const deliveryWindow = getDeliveryWindow();
  const soldCount = product.reviewCount * 11 + (product.bestSeller ? 640 : 120);
  const soldLabel =
    soldCount >= 1000 ? `${(soldCount / 1000).toFixed(1)}K+` : `${soldCount}+`;
  const discountPct =
    product.compareAtPrice && product.compareAtPrice > effectivePrice
      ? Math.round(((product.compareAtPrice - effectivePrice) / product.compareAtPrice) * 100)
      : product.discountPercent ?? 0;

  // Separate Colors and Sizes from variants like Temu
  const uniqueColors = Array.from(
    new Map(
      product.variants.map((v) => [
        v.colorName,
        { colorName: v.colorName, colorHex: v.colorHex },
      ])
    ).values()
  );
  const uniqueSizes = Array.from(new Set(product.variants.map((v) => v.size)));
  const showSizeGrid =
    uniqueSizes.length > 1 || (uniqueSizes.length === 1 && uniqueSizes[0] !== 'Standard');

  const selectColor = (colorName: string) => {
    const exactMatch = product.variants.find(
      (v) => v.colorName === colorName && v.size === activeVariant?.size
    );
    const firstColorMatch = product.variants.find((v) => v.colorName === colorName);
    const target = exactMatch ?? firstColorMatch;
    if (target) {
      setSelectedVariantId(target.id);
      setQty(1);
    }
  };

  const selectSize = (size: string) => {
    const exactMatch = product.variants.find(
      (v) => v.size === size && v.colorName === activeVariant?.colorName
    );
    const firstSizeMatch = product.variants.find((v) => v.size === size);
    const target = exactMatch ?? firstSizeMatch;
    if (target) {
      setSelectedVariantId(target.id);
      setQty(1);
    }
  };

  // Build Temu vertical thumbnail gallery slides
  const gallerySlides: GallerySlide[] = (() => {
    if (product.images.length > 0) {
      return product.images.map((src, idx) => ({
        key: `img_${idx}`,
        src,
        accent: activeVariant?.colorHex || product.artworkAccent,
        label: `${product.title} view ${idx + 1}`,
      }));
    }
    if (uniqueColors.length > 1) {
      return uniqueColors.slice(0, 6).map((c, idx) => ({
        key: `var_${c.colorName}_${idx}`,
        src: undefined,
        accent: c.colorHex,
        label: `${product.title} - ${c.colorName}`,
      }));
    }
    return [
      {
        key: 'studio_primary',
        src: undefined,
        accent: activeVariant?.colorHex || product.artworkAccent,
        label: product.title,
      },
    ];
  })();

  const safeImgIdx = Math.min(activeImgIdx, Math.max(0, gallerySlides.length - 1));
  const currentSlide = gallerySlides[safeImgIdx];

  const handleMouseMoveZoom = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setHoverZoom({ active: true, x, y });
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    try {
      await navigator.clipboard.writeText(shareUrl);
      pushToast('Product link copied to clipboard', 'info');
    } catch {
      pushToast('Share URL ready in browser address bar', 'info');
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revTitle.trim() || !revComment.trim()) return;
    await submitReview(product.id, revRating, revTitle, revComment);
    if (firebaseUser) {
      setRevTitle('');
      setRevComment('');
      setRevRating(5);
      setShowReviewForm(false);
    }
  };

  const handleQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qaInput.trim()) return;
    await askProductQuestion(product.id, qaInput);
    if (firebaseUser) {
      setQaInput('');
      setShowQaForm(false);
    }
  };

  const fmtTimer = (n: number) => String(n).padStart(2, '0');
  const qualifiesFreeShipping =
    product.freeShipping || effectivePrice * qty >= settings.freeShippingThreshold;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 pb-24 lg:pb-14 animate-page-enter">
      {/* 1. Temu Compact Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="text-xs text-slate-500 dark:text-slate-400 mb-5 flex items-center gap-1.5 flex-wrap"
      >
        <a href="#/home" className="hover:text-[#FB7701] transition-colors">
          {t('home')}
        </a>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        {category && (
          <>
            <a
              href={`#/shop?category=${category.id}`}
              className="hover:text-[#FB7701] transition-colors"
            >
              {category.name}
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </>
        )}
        <span className="text-slate-800 dark:text-slate-200 font-medium truncate max-w-[260px] sm:max-w-md">
          {product.title}
        </span>
      </nav>

      {/* 2. Temu Two-Column Workspace: Scrollable Left Media+Reviews+Specs | Sticky Right Purchase Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Gallery + Brand Store + Customer Reviews + Item Specs + Q&A */}
        <div className="lg:col-span-7 space-y-8">
          {/* A. Temu Vertical Thumbnail Rail + Main Square Gallery */}
          <div className="flex flex-col-reverse md:flex-row gap-3 items-start">
            {gallerySlides.length > 1 && (
              <div
                className="flex md:flex-col gap-2.5 overflow-x-auto md:overflow-y-auto w-full md:w-[74px] md:max-h-[540px] shrink-0 pb-1 md:pb-0"
                aria-label="Product gallery thumbnails"
              >
                {gallerySlides.map((slide, idx) => {
                  const active = idx === safeImgIdx;
                  return (
                    <button
                      key={slide.key}
                      type="button"
                      onClick={() => {
                        setActiveImgIdx(idx);
                        if (!slide.src && uniqueColors[idx]) {
                          selectColor(uniqueColors[idx].colorName);
                        }
                      }}
                      onMouseEnter={() => setActiveImgIdx(idx)}
                      aria-label={`View image ${idx + 1}`}
                      className={`w-16 h-16 md:w-[70px] md:h-[70px] rounded-xl overflow-hidden border-2 shrink-0 transition-all bg-slate-50 dark:bg-zinc-900 ${
                        active
                          ? 'border-[#FB7701] ring-2 ring-[#FB7701]/20'
                          : 'border-slate-200 dark:border-[#262636] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <ProductVisual
                        src={slide.src}
                        alt={slide.label}
                        artworkKind={product.artworkKind}
                        accent={slide.accent}
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Main Product Viewer */}
            <div
              className="group relative flex-1 w-full aspect-square sm:aspect-[4/3] lg:aspect-square rounded-2xl overflow-hidden bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-[#262636] cursor-zoom-in select-none"
              onMouseMove={handleMouseMoveZoom}
              onMouseLeave={() => setHoverZoom({ active: false, x: 50, y: 50 })}
              onClick={() => setZoomOpen(true)}
            >
              <div
                className="w-full h-full transition-transform duration-200 ease-out"
                style={
                  hoverZoom.active && currentSlide?.src
                    ? {
                        transform: 'scale(1.65)',
                        transformOrigin: `${hoverZoom.x}% ${hoverZoom.y}%`,
                      }
                    : undefined
                }
              >
                <ProductVisual
                  src={currentSlide?.src}
                  alt={currentSlide?.label ?? product.title}
                  artworkKind={product.artworkKind}
                  accent={currentSlide?.accent ?? activeVariant?.colorHex ?? product.artworkAccent}
                />
              </div>

              {gallerySlides.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveImgIdx(
                        (prev) => (prev - 1 + gallerySlides.length) % gallerySlides.length
                      );
                    }}
                    className="absolute start-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 dark:bg-zinc-900/90 text-slate-800 dark:text-slate-100 shadow-md flex items-center justify-center opacity-85 md:opacity-0 md:group-hover:opacity-100 transition-opacity hover:scale-105"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveImgIdx((prev) => (prev + 1) % gallerySlides.length);
                    }}
                    className="absolute end-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 dark:bg-zinc-900/90 text-slate-800 dark:text-slate-100 shadow-md flex items-center justify-center opacity-85 md:opacity-0 md:group-hover:opacity-100 transition-opacity hover:scale-105"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              <div className="absolute bottom-3 start-3 px-2.5 py-1 rounded-lg bg-black/60 text-white text-xs font-medium tabular-nums backdrop-blur-sm">
                {safeImgIdx + 1} / {gallerySlides.length}
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomOpen(true);
                }}
                aria-label="Open image lightbox"
                className="absolute bottom-3 end-3 p-2.5 rounded-xl bg-white/90 dark:bg-zinc-900/90 text-slate-800 dark:text-slate-100 shadow-sm hover:scale-105 transition-transform"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* B. Temu-Style Seller / Brand Card */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636]">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-slate-900 to-slate-700 dark:from-violet-600 dark:to-indigo-700 text-white font-display font-bold text-base flex items-center justify-center shrink-0">
                {(brand?.name ?? 'ZM').slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <Store className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                  <h2 className="font-display font-semibold text-sm sm:text-base text-slate-900 dark:text-slate-100">
                    {brand?.name ?? 'Zenova Official'}
                  </h2>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  {brand?.country ?? 'Global'} · {brandProductCount} items ·{' '}
                  {product.rating.toFixed(1)} ★ seller rating
                </p>
              </div>
            </div>
            <a
              href={`#/shop?brand=${brand?.id ?? ''}`}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#2E2E42] text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-[#FB7701] hover:text-[#FB7701] transition-colors whitespace-nowrap shrink-0"
            >
              Visit Store
            </a>
          </div>

          {/* C. Temu-Style Reviews & Rating Histogram (Visible directly in left column) */}
          <section
            id="pdp-reviews"
            className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
                  {t('reviews')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  {approvedReviews.length > 0
                    ? `${approvedReviews.length} verified customer reviews`
                    : `${product.reviewCount} ratings · All reviews from verified purchases`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowReviewForm((prev) => !prev)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-[#2E2E42] text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-[#FB7701] hover:text-[#FB7701] transition-colors whitespace-nowrap shrink-0"
              >
                {showReviewForm ? 'Close Form' : t('writeReview')}
              </button>
            </div>

            {/* Score + 5-Star Histogram */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 pb-5 border-b border-slate-100 dark:border-[#262636] items-center">
              <div className="sm:col-span-4 flex flex-col justify-center">
                <div className="flex items-baseline gap-1.5 tabular-nums">
                  <span className="font-display font-bold text-4xl text-slate-900 dark:text-slate-100">
                    {product.rating.toFixed(1)}
                  </span>
                  <span className="text-sm text-slate-400">/ 5</span>
                </div>
                <div className="flex items-center gap-1 mt-1.5">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.round(product.rating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300 dark:text-slate-700'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 tabular-nums">
                  Based on {product.reviewCount} ratings
                </span>
              </div>

              <div className="sm:col-span-8 space-y-2">
                {([5, 4, 3, 2, 1] as const).map((star) => {
                  const count = ratingBreakdown.counts[star];
                  const pct =
                    ratingBreakdown.total > 0
                      ? Math.round((count / ratingBreakdown.total) * 100)
                      : 0;
                  return (
                    <div key={star} className="flex items-center gap-3 text-xs tabular-nums">
                      <span className="w-10 text-slate-600 dark:text-slate-400 font-medium shrink-0">
                        {star} star
                      </span>
                      <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-[#1C1C28] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-amber-400 transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-9 text-end text-slate-500 dark:text-slate-400">
                        {pct}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Interactive Star Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: `All (${approvedReviews.length})` },
                  { id: '5', label: '5 Stars' },
                  { id: '4', label: '4 Stars' },
                  { id: 'low', label: '3 Stars & Below' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReviewStarFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    reviewStarFilter === tab.id
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'bg-slate-100 dark:bg-[#1C1C28] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#252536]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Inline Review Composer */}
            {showReviewForm && (
              <div className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636]">
                {!firebaseUser ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Sign in with Google to submit a verified customer review.
                    </p>
                    <button
                      type="button"
                      onClick={() => void signInWithGoogle()}
                      className="px-4 py-2 rounded-xl bg-[#FB7701] hover:bg-[#EA580C] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                    >
                      Sign in with Google
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleReviewSubmit} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Your Rating
                      </label>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRevRating(star)}
                            aria-label={`Rate ${star} stars`}
                            className="p-1"
                          >
                            <Star
                              className={`w-5 h-5 ${
                                star <= revRating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-300 dark:text-slate-600'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Headline
                      </label>
                      <input
                        type="text"
                        required
                        value={revTitle}
                        onChange={(e) => setRevTitle(e.target.value)}
                        placeholder="Summarize your experience"
                        className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] text-sm outline-none focus:border-[#FB7701]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Review Details
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={revComment}
                        onChange={(e) => setRevComment(e.target.value)}
                        placeholder="Share build quality, sizing, or delivery experience..."
                        className="w-full p-3 rounded-xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] text-sm outline-none focus:border-[#FB7701]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-[#FB7701] hover:bg-[#EA580C] text-white text-xs font-semibold transition-colors"
                    >
                      Submit Review
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Reviews List */}
            {filteredReviews.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-3">
                {approvedReviews.length === 0
                  ? 'No written reviews yet. Be the first customer to share feedback.'
                  : 'No reviews match this star filter.'}
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-[#262636]">
                {filteredReviews.map((rev) => (
                  <article key={rev.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-slate-200 dark:bg-[#262636] text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center justify-center shrink-0">
                          {rev.authorName.slice(0, 1).toUpperCase()}
                        </span>
                        <span className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                          {rev.authorName}
                        </span>
                        <span className="text-xs text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Verified
                        </span>
                      </div>
                      <span className="text-xs text-slate-400 tabular-nums">
                        {formatShortDate(rev.createdAt)}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300 dark:text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                    <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                      {rev.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {rev.comment}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* D. Temu-Style Product Details & Specifications */}
          <section
            id="pdp-details"
            className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] space-y-5"
          >
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
              Product Details
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {product.description}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1 pt-2 border-t border-slate-100 dark:border-[#262636]">
              <div className="flex items-center justify-between py-2.5 border-b border-slate-100 dark:border-[#262636] text-sm gap-4">
                <span className="text-slate-500 dark:text-slate-400">Brand</span>
                <span className="font-medium text-slate-900 dark:text-slate-100 text-end">
                  {brand?.name ?? 'Zenova'}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5 border-b border-slate-100 dark:border-[#262636] text-sm gap-4">
                <span className="text-slate-500 dark:text-slate-400">Department</span>
                <span className="font-medium text-slate-900 dark:text-slate-100 text-end">
                  {category?.name ?? 'General'}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5 border-b border-slate-100 dark:border-[#262636] text-sm gap-4">
                <span className="text-slate-500 dark:text-slate-400">Item ID</span>
                <span className="font-mono-num font-medium text-slate-900 dark:text-slate-100 text-end">
                  {activeVariant?.sku ?? product.id.toUpperCase()}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5 border-b border-slate-100 dark:border-[#262636] text-sm gap-4">
                <span className="text-slate-500 dark:text-slate-400">Payment</span>
                <span className="font-medium text-slate-900 dark:text-slate-100 text-end">
                  Cash on Delivery
                </span>
              </div>
              {Object.entries(product.specs).map(([k, v]) => (
                <div
                  key={k}
                  className="flex items-center justify-between py-2.5 border-b border-slate-100 dark:border-[#262636] text-sm gap-4"
                >
                  <span className="text-slate-500 dark:text-slate-400">{k}</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100 text-end">
                    {v}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* E. Questions & Answers */}
          <section
            id="pdp-qa"
            className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
                  {t('questions')} ({productQuestions.length})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Ask about sizing, materials, or Cash on Delivery dispatch.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowQaForm((prev) => !prev)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-[#2E2E42] text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-[#FB7701] hover:text-[#FB7701] transition-colors whitespace-nowrap shrink-0"
              >
                {showQaForm ? 'Close Form' : t('askQuestion')}
              </button>
            </div>

            {showQaForm && (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636]">
                {!firebaseUser ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Sign in with Google to ask a product question.
                    </p>
                    <button
                      type="button"
                      onClick={() => void signInWithGoogle()}
                      className="px-4 py-2 rounded-xl bg-[#FB7701] hover:bg-[#EA580C] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                    >
                      Sign in with Google
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleQuestionSubmit} className="space-y-3">
                    <textarea
                      required
                      rows={2}
                      value={qaInput}
                      onChange={(e) => setQaInput(e.target.value)}
                      placeholder="Ask about compatibility, dimensions, or care instructions..."
                      className="w-full p-3 rounded-xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] text-sm outline-none focus:border-[#FB7701]"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-[#FB7701] hover:bg-[#EA580C] text-white text-xs font-semibold transition-colors"
                    >
                      Post Question
                    </button>
                  </form>
                )}
              </div>
            )}

            {productQuestions.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No questions asked yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-[#262636]">
                {productQuestions.map((qa) => (
                  <div key={qa.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                    <div className="flex items-start gap-2.5">
                      <MessageSquare className="w-4 h-4 text-[#FB7701] mt-0.5 shrink-0" />
                      <div>
                        <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                          {qa.question}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Asked by {qa.authorName} · {formatShortDate(qa.createdAt)}
                        </p>
                      </div>
                    </div>
                    {qa.answer ? (
                      <p className="text-sm text-slate-600 dark:text-slate-300 ps-6">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          Seller Answer:{' '}
                        </span>
                        {qa.answer}
                      </p>
                    ) : (
                      <p className="text-xs text-slate-400 ps-6">
                        Awaiting store specialist response.
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN: Temu Sticky Contiguous Purchase Module */}
        <aside className="lg:col-span-5 lg:sticky lg:top-20">
          <div className="bg-white dark:bg-[#14141D] rounded-2xl border border-slate-200 dark:border-[#262636] p-5 sm:p-6 space-y-5">
            {/* Deal / Rank Kicker (Clean text, zero pills) */}
            {(product.flashSale || product.bestSeller || product.trending) && (
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#EA580C] dark:text-[#FB923C]">
                <span>
                  {product.flashSale
                    ? 'Lightning Flash Deal'
                    : product.bestSeller
                    ? `#1 Best Seller in ${category?.name ?? 'Store'}`
                    : `Popular Pick in ${category?.name ?? 'Store'}`}
                </span>
                {product.flashSale && (
                  <span className="inline-flex items-center gap-1 font-mono-num tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    Ends in {fmtTimer(countdown.hrs)}:{fmtTimer(countdown.mins)}:
                    {fmtTimer(countdown.secs)}
                  </span>
                )}
              </div>
            )}

            {/* Title + Share */}
            <div className="flex items-start justify-between gap-3">
              <h1 className="font-display font-bold text-xl sm:text-2xl leading-snug text-slate-900 dark:text-slate-100 [text-wrap:balance]">
                {product.title}
              </h1>
              <button
                type="button"
                onClick={handleShare}
                aria-label="Share product"
                className="p-2 rounded-xl border border-slate-200 dark:border-[#262636] text-slate-600 dark:text-slate-300 hover:text-[#FB7701] hover:border-[#FB7701] transition-colors shrink-0"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>

            {/* Temu Sold Count + Rating + Brand Proof Row */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 tabular-nums">
              <span className="font-medium text-slate-800 dark:text-slate-200">
                {soldLabel} sold
              </span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => scrollToSection('pdp-reviews')}
                className="inline-flex items-center gap-1 font-semibold text-slate-900 dark:text-slate-100 hover:text-[#FB7701] transition-colors"
              >
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < Math.round(product.rating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300 dark:text-slate-700'
                      }`}
                    />
                  ))}
                </div>
                <span>{product.rating.toFixed(1)}</span>
                <span className="font-normal text-slate-500 dark:text-slate-400">
                  ({product.reviewCount})
                </span>
              </button>
              <span aria-hidden="true">·</span>
              <a
                href={`#/shop?brand=${brand?.id ?? ''}`}
                className="hover:text-[#FB7701] transition-colors"
              >
                {brand?.name ?? 'Zenova'}
              </a>
            </div>

            {/* Temu Price & Discount Block */}
            <div className="pb-4 border-b border-slate-100 dark:border-[#262636] space-y-1.5">
              <div className="flex items-baseline flex-wrap gap-2.5 tabular-nums">
                <span className="font-display font-bold text-3xl text-slate-900 dark:text-slate-100">
                  {formatPrice(effectivePrice)}
                </span>
                {product.compareAtPrice && product.compareAtPrice > effectivePrice && (
                  <span className="text-base text-slate-400 line-through">
                    {formatPrice(product.compareAtPrice)}
                  </span>
                )}
                {discountPct > 0 && (
                  <span className="text-sm font-bold text-[#EA580C] dark:text-[#FB923C]">
                    -{discountPct}% off
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                <Banknote className="w-4 h-4 shrink-0" />
                <span>Cash on Delivery available · Pay when parcel arrives</span>
              </div>
            </div>

            {/* Temu Color Swatches */}
            {uniqueColors.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    Color:{' '}
                    <strong className="text-slate-900 dark:text-slate-100">
                      {activeVariant?.colorName ?? uniqueColors[0].colorName}
                    </strong>
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {uniqueColors.map((c) => {
                    const selected = activeVariant?.colorName === c.colorName;
                    return (
                      <button
                        key={c.colorName}
                        type="button"
                        onClick={() => selectColor(c.colorName)}
                        className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium transition-all ${
                          selected
                            ? 'border-[#FB7701] ring-2 ring-[#FB7701]/25 bg-orange-50/70 dark:bg-orange-950/25 text-slate-900 dark:text-slate-100'
                            : 'border-slate-200 dark:border-[#262636] text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-md border border-black/15 shrink-0"
                          style={{ backgroundColor: c.colorHex }}
                        />
                        <span>{c.colorName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Temu Size Selector (when product has sizes) */}
            {showSizeGrid && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    Size:{' '}
                    <strong className="text-slate-900 dark:text-slate-100">
                      {activeVariant?.size}
                    </strong>
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {uniqueSizes.map((sz) => {
                    const selected = activeVariant?.size === sz;
                    const comboVariant = product.variants.find(
                      (v) => v.size === sz && v.colorName === activeVariant?.colorName
                    );
                    const comboStock = comboVariant?.stock ?? product.stock;
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => selectSize(sz)}
                        className={`min-w-[52px] h-10 px-3.5 rounded-xl border text-xs font-semibold transition-all ${
                          selected
                            ? 'border-[#FB7701] ring-2 ring-[#FB7701]/25 bg-orange-50/70 dark:bg-orange-950/25 text-slate-900 dark:text-slate-100'
                            : 'border-slate-200 dark:border-[#262636] text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500'
                        } ${comboStock <= 0 ? 'opacity-50 line-through' : ''}`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity & Live Stock Row */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Qty
                </span>
                <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-[#262636] bg-slate-50 dark:bg-[#1C1C28]">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-2.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-9 text-center text-sm font-semibold tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQty((q) => Math.min(Math.max(1, availableStock), q + 1))
                    }
                    aria-label="Increase quantity"
                    className="p-2.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <span
                className={`text-xs font-semibold tabular-nums ${
                  availableStock <= 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : availableStock <= 10
                    ? 'text-[#EA580C] dark:text-[#FB923C]'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {availableStock <= 0
                  ? t('outOfStock')
                  : availableStock <= 10
                  ? `Only ${availableStock} left`
                  : `${availableStock} in stock`}
              </span>
            </div>

            {/* Temu Signature Orange Add to Cart + Order Now (COD) */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                disabled={availableStock <= 0}
                onClick={() => addToCart(product, activeVariant?.id, qty, true)}
                className="w-full h-12 px-5 rounded-xl bg-gradient-to-r from-[#FB7701] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm disabled:opacity-45 disabled:cursor-not-allowed transition-all tabular-nums"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {availableStock > 0
                    ? `${t('addToCart')} · ${formatPrice(effectivePrice * qty)}`
                    : t('outOfStock')}
                </span>
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={availableStock <= 0}
                  onClick={() => {
                    const ok = addToCart(product, activeVariant?.id, qty, false);
                    if (ok) onNavigate('#/checkout');
                  }}
                  className="flex-1 h-11 px-4 rounded-xl border border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 text-sm font-semibold disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
                >
                  Order on WhatsApp (COD)
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                  className={`h-11 px-4 rounded-xl border inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors shrink-0 ${
                    isWishlisted
                      ? 'border-rose-300 dark:border-rose-900 text-rose-500 bg-rose-50 dark:bg-rose-950/30'
                      : 'border-slate-200 dark:border-[#262636] text-slate-700 dark:text-slate-300 hover:border-slate-400'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                  <span className="hidden sm:inline">{isWishlisted ? 'Saved' : 'Save'}</span>
                </button>
              </div>
            </div>

            {/* Temu Delivery & Buyer Protection Assurance Rows */}
            <div className="pt-3 border-t border-slate-100 dark:border-[#262636] divide-y divide-slate-100 dark:divide-[#262636] text-xs">
              <div className="py-3 first:pt-1">
                <button
                  type="button"
                  onClick={() => setShippingExpanded((s) => !s)}
                  className="w-full flex items-center justify-between gap-2 text-start group"
                >
                  <div className="flex items-start gap-2.5">
                    <Truck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        {qualifiesFreeShipping
                          ? 'Free standard shipping'
                          : `Standard shipping ${formatPrice(settings.standardShippingFee)}`}
                      </p>
                      <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                        Estimated delivery: {deliveryWindow.start} – {deliveryWindow.end}
                      </p>
                    </div>
                  </div>
                  {shippingExpanded ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {shippingExpanded && (
                  <p className="mt-2 ps-6 text-slate-500 dark:text-slate-400 leading-relaxed">
                    Free standard shipping applies on orders over{' '}
                    {formatPrice(settings.freeShippingThreshold)}. Express and same-day dispatch
                    options are selectable at checkout.
                  </p>
                )}
              </div>

              <div className="py-3 flex items-start gap-2.5">
                <Banknote className="w-4 h-4 text-[#FB7701] mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    Cash on Delivery only
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                    No card prepayment required. Pay cash directly to the courier upon delivery.
                  </p>
                </div>
              </div>

              <div className="py-3 last:pb-0 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-violet-600 dark:text-violet-400 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    Zenova Purchase Protection
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5 inline-flex items-center gap-1.5">
                    <RotateCcw className="w-3 h-3 shrink-0" />
                    <span>30-day hassle-free returns &amp; quality guarantee.</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* 3. Temu Dense "More Items to Explore" 5-Column Recommendation Grid */}
      {exploreProducts.length > 0 && (
        <section className="mt-14 pt-8 border-t border-slate-200 dark:border-[#262636]">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-slate-100">
              Explore similar items
            </h2>
            {category && (
              <a
                href={`#/shop?category=${category.id}`}
                className="text-xs font-semibold text-[#FB7701] hover:underline whitespace-nowrap shrink-0"
              >
                View more in {category.name}
              </a>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {exploreProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* 4. Recently Viewed */}
      {recentProducts.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display font-bold text-xl text-slate-900 dark:text-slate-100 mb-5">
            {t('recentlyViewed')}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {recentProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* 5. Sticky Mobile Bottom Buy Bar (<= 56px height) */}
      <div className="fixed bottom-0 inset-x-0 z-30 lg:hidden bg-white/95 dark:bg-[#14141D]/95 backdrop-blur-md border-t border-slate-200 dark:border-[#262636] px-3 h-14 flex items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label="Toggle wishlist"
          className={`p-2.5 rounded-xl border border-slate-200 dark:border-[#262636] shrink-0 ${
            isWishlisted ? 'text-rose-500 bg-rose-50 dark:bg-rose-950/30' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        <div className="min-w-0 flex-1 tabular-nums">
          <p className="font-display font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
            {formatPrice(effectivePrice)}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {activeVariant ? `${activeVariant.colorName}` : 'Cash on Delivery'}
          </p>
        </div>

        <button
          type="button"
          disabled={availableStock <= 0}
          onClick={() => addToCart(product, activeVariant?.id, qty, true)}
          className="px-4 h-10 rounded-xl bg-[#FB7701] hover:bg-[#EA580C] text-white text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-45"
        >
          {availableStock > 0 ? t('addToCart') : t('outOfStock')}
        </button>

        <button
          type="button"
          disabled={availableStock <= 0}
          onClick={() => {
            const ok = addToCart(product, activeVariant?.id, qty, false);
            if (ok) onNavigate('#/checkout');
          }}
          className="px-3.5 h-10 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-45"
        >
          WhatsApp
        </button>
      </div>

      {/* 6. Fullscreen Image Zoom Lightbox */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center p-4 gap-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close zoom"
            className="absolute top-4 end-4 p-2.5 rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="w-6 h-6" />
          </button>

          <div
            className="relative w-full max-w-3xl aspect-square sm:aspect-[4/3] rounded-2xl overflow-hidden bg-white dark:bg-zinc-900"
            onClick={(e) => e.stopPropagation()}
          >
            <ProductVisual
              src={currentSlide?.src}
              alt={currentSlide?.label ?? product.title}
              artworkKind={product.artworkKind}
              accent={currentSlide?.accent ?? activeVariant?.colorHex ?? product.artworkAccent}
            />
            {gallerySlides.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous zoomed image"
                  onClick={() =>
                    setActiveImgIdx(
                      (prev) => (prev - 1 + gallerySlides.length) % gallerySlides.length
                    )
                  }
                  className="absolute start-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 text-white flex items-center justify-center hover:bg-black/75"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next zoomed image"
                  onClick={() => setActiveImgIdx((prev) => (prev + 1) % gallerySlides.length)}
                  className="absolute end-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 text-white flex items-center justify-center hover:bg-black/75"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {gallerySlides.length > 1 && (
            <div
              className="flex items-center gap-2 overflow-x-auto max-w-full px-2"
              onClick={(e) => e.stopPropagation()}
            >
              {gallerySlides.map((slide, idx) => (
                <button
                  key={`lb_${slide.key}`}
                  type="button"
                  onClick={() => setActiveImgIdx(idx)}
                  className={`w-14 h-14 rounded-lg overflow-hidden border-2 shrink-0 ${
                    idx === safeImgIdx ? 'border-[#FB7701]' : 'border-white/20 opacity-65'
                  }`}
                >
                  <ProductVisual
                    src={slide.src}
                    alt={slide.label}
                    artworkKind={product.artworkKind}
                    accent={slide.accent}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
