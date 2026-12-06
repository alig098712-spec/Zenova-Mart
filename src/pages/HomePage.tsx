import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, Clock, ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { ArtworkIcon } from '../components/ProductVisual';
import { useTranslator } from '../i18n';
import { Category, Language } from '../types';

export const HomePage: React.FC = () => {
  const { products, categories, banners, settings, language } = useStore();
  const t = useTranslator(language);

  const heroBanners = useMemo(
    () => banners.filter((b) => b.active && b.placement !== 'side'),
    [banners]
  );
  const sideBanners = useMemo(
    () => banners.filter((b) => b.active && b.placement === 'side'),
    [banners]
  );
  const [slideIdx, setSlideIdx] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const sideRailRef = useRef<HTMLDivElement>(null);

  // Flash sale countdown
  const [countdown, setCountdown] = useState({ hrs: 14, mins: 27, secs: 0 });
  useEffect(() => {
    const tick = () => {
      const target = new Date(settings.flashSaleEndAt).getTime();
      const diff = Math.max(0, target - Date.now());
      const hrs = Math.floor(diff / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setCountdown({ hrs, mins, secs });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [settings.flashSaleEndAt]);

  // Auto-slide hero carousel
  useEffect(() => {
    if (heroBanners.length <= 1) return;
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % heroBanners.length);
    }, 6000);
    return () => clearInterval(id);
  }, [heroBanners.length]);

  const safeSlideIdx = heroBanners.length > 0 ? slideIdx % heroBanners.length : 0;

  // Section datasets
  const flashDeals = useMemo(() => products.filter((p) => p.flashSale).slice(0, 8), [products]);
  const trending = useMemo(() => products.filter((p) => p.trending).slice(0, 8), [products]);
  const newArrivals = useMemo(() => products.filter((p) => p.newArrival).slice(0, 8), [products]);
  const bestSellers = useMemo(() => products.filter((p) => p.bestSeller).slice(0, 8), [products]);
  const under10 = useMemo(() => products.filter((p) => p.price < 10).slice(0, 8), [products]);
  const recommended = useMemo(
    () => [...products].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount).slice(0, 8),
    [products]
  );

  const [activeCollectionTab, setActiveCollectionTab] = useState<'trending' | 'new' | 'bestsellers' | 'recommended'>('trending');

  const collectionMap = {
    trending: { title: t('trendingTitle'), items: trending, href: '#/shop?filter=trending' },
    new: { title: t('newArrivalsTitle'), items: newArrivals, href: '#/shop?sort=newest' },
    bestsellers: { title: t('bestSellersTitle'), items: bestSellers, href: '#/shop?sort=popularity' },
    recommended: { title: t('recommendedTitle'), items: recommended, href: '#/shop?sort=rating' },
  };

  return (
    <div className="animate-page-enter space-y-12 pb-8">
      {/* 1. Optional Custom Top Promotional Image Banner + Hero Carousel + Side Scrollable Promo Banners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 space-y-4">
        {settings.topBannerImage && (
          <a
            href={settings.topBannerHash || '#/shop'}
            className="block relative rounded-2xl overflow-hidden h-24 sm:h-32 bg-slate-900 border border-slate-200 dark:border-[#262636] group"
          >
            <img
              src={settings.topBannerImage}
              alt={settings.announcementText || settings.storeName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent flex items-center px-6 sm:px-10">
              <p className="text-white font-display font-semibold text-sm sm:text-lg max-w-2xl truncate">
                {settings.announcementText}
              </p>
            </div>
          </a>
        )}

        {(heroBanners.length > 0 || sideBanners.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {heroBanners.length > 0 && (
              <div
                className={`${
                  sideBanners.length > 0 ? 'lg:col-span-8' : 'lg:col-span-12'
                } relative rounded-2xl overflow-hidden bg-slate-900 min-h-[260px] sm:min-h-[360px] lg:min-h-[410px] w-full shadow-lg`}
                onTouchStart={(e) => {
                  touchStartX.current = e.touches[0].clientX;
                }}
                onTouchEnd={(e) => {
                  if (touchStartX.current === null) return;
                  const delta = e.changedTouches[0].clientX - touchStartX.current;
                  if (delta > 50) setSlideIdx((i) => (i - 1 + heroBanners.length) % heroBanners.length);
                  if (delta < -50) setSlideIdx((i) => (i + 1) % heroBanners.length);
                  touchStartX.current = null;
                }}
              >
                {heroBanners.map((slide, idx) => (
                  <div
                    key={slide.id}
                    aria-hidden={idx !== safeSlideIdx}
                    className={`absolute inset-0 transition-opacity duration-500 ${
                      idx === safeSlideIdx ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                    }`}
                    style={{
                      background: `linear-gradient(125deg, ${slide.gradientFrom}, ${slide.gradientTo})`,
                    }}
                  >
                    {slide.image && (
                      <img
                        src={slide.image}
                        alt={slide.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent" />
                    <div className="absolute inset-0 flex items-center px-6 sm:px-10 lg:px-12">
                      <div className="max-w-xl text-white space-y-3 sm:space-y-4">
                        <h1 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl leading-tight [text-wrap:balance]">
                          {slide.title}
                        </h1>
                        <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-md line-clamp-3">
                          {slide.subtitle}
                        </p>
                        <div className="pt-1">
                          <a
                            href={slide.ctaHash}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-orange-500 hover:from-violet-500 hover:to-orange-400 text-white text-sm font-semibold shadow-md transition-all"
                          >
                            <span>{slide.ctaLabel}</span>
                            <ArrowRight className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {heroBanners.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setSlideIdx((i) => (i - 1 + heroBanners.length) % heroBanners.length)}
                      aria-label="Previous slide"
                      className="hidden sm:flex absolute start-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/45 hover:bg-black/70 text-white items-center justify-center backdrop-blur-sm transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSlideIdx((i) => (i + 1) % heroBanners.length)}
                      aria-label="Next slide"
                      className="hidden sm:flex absolute end-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/45 hover:bg-black/70 text-white items-center justify-center backdrop-blur-sm transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                    <div className="absolute bottom-4 inset-x-0 z-20 flex items-center justify-center gap-2">
                      {heroBanners.map((s, idx) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setSlideIdx(idx)}
                          aria-label={`Go to slide ${idx + 1}`}
                          className={`h-2 rounded-full transition-all ${
                            idx === safeSlideIdx ? 'w-7 bg-white' : 'w-2 bg-white/45 hover:bg-white/70'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Side Scrollable Promo Banners */}
            {sideBanners.length > 0 && (
              <div className="lg:col-span-4 flex flex-col gap-3 min-w-0">
                <div
                  ref={sideRailRef}
                  className="flex lg:flex-col gap-3 overflow-x-auto lg:overflow-y-auto lg:max-h-[410px] snap-x lg:snap-y pb-1 lg:pb-0"
                >
                  {sideBanners.map((sb) => (
                    <a
                      key={sb.id}
                      href={sb.ctaHash}
                      className="group relative rounded-2xl overflow-hidden shrink-0 w-[82%] sm:w-[48%] lg:w-full min-h-[168px] lg:min-h-[198px] flex flex-col justify-end snap-start border border-slate-200 dark:border-[#262636]"
                      style={{
                        background: `linear-gradient(135deg, ${sb.gradientFrom}, ${sb.gradientTo})`,
                      }}
                    >
                      {sb.image && (
                        <img
                          src={sb.image}
                          alt={sb.title}
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/15" />
                      <div className="relative z-10 p-4 sm:p-5 flex flex-col justify-end text-white space-y-1.5">
                        <h2 className="font-display font-bold text-base sm:text-lg leading-snug line-clamp-2 [text-wrap:balance]">
                          {sb.title}
                        </h2>
                        {sb.subtitle && (
                          <p className="text-xs text-white/80 line-clamp-2">
                            {sb.subtitle}
                          </p>
                        )}
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 pt-0.5">
                          <span>{sb.ctaLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 2. Quick Category Row */}
      <HomeCategoryGrid categories={categories} language={language} viewAllLabel={t('viewAll')} />

      {/* 3. Flash Deals with Countdown */}
      {settings.homepageSections.includes('flash') && flashDeals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div className="flex flex-wrap items-center gap-4">
              <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900 dark:text-slate-100">
                {t('flashSaleTitle')}
              </h2>
              <div className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 font-medium">
                <Clock className="w-4 h-4 text-orange-500" />
                <span>{t('flashSaleEnds')}</span>
                <span className="font-mono-num font-semibold px-2 py-1 rounded-lg bg-slate-900 dark:bg-white/10 text-white">
                  {String(countdown.hrs).padStart(2, '0')}:{String(countdown.mins).padStart(2, '0')}:{String(countdown.secs).padStart(2, '0')}
                </span>
              </div>
            </div>
            <a
              href="#/shop?filter=flash"
              className="inline-flex items-center gap-1 text-sm font-semibold text-violet-700 dark:text-violet-400 hover:underline"
            >
              <span>{t('viewAll')}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
            {flashDeals.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* 4. Curated Collection Showcase (Trending, New Arrivals, Best Sellers, Recommended) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#1C1C28] overflow-x-auto max-w-full">
            {(
              [
                { id: 'trending', label: t('trendingTitle') },
                { id: 'new', label: t('newArrivalsTitle') },
                { id: 'bestsellers', label: t('bestSellersTitle') },
                { id: 'recommended', label: t('recommendedTitle') },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCollectionTab(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeCollectionTab === tab.id
                    ? 'bg-white dark:bg-[#14141D] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <a
            href={collectionMap[activeCollectionTab].href}
            className="inline-flex items-center gap-1 text-sm font-semibold text-violet-700 dark:text-violet-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>{t('viewAll')}</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
          {collectionMap[activeCollectionTab].items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. Under $10 Essentials */}
      {settings.homepageSections.includes('under10') && under10.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900 dark:text-slate-100">
                {t('under10Title')}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Everyday accessories and desk upgrades priced under $10.
              </p>
            </div>
            <a
              href="#/shop?filter=under10"
              className="inline-flex items-center gap-1 text-sm font-semibold text-violet-700 dark:text-violet-400 hover:underline"
            >
              <span>{t('viewAll')}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
            {under10.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* 6. Store Value Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636]">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-400 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
                Fast Insured Dispatch
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Free standard delivery on orders above ${settings.freeShippingThreshold}, tracked door-to-door.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
                30-Day Hassle-Free Returns
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Unused items qualify for prepaid pickup or instant wallet credit.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
                2-Year Hardware Warranty
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Direct manufacturer coverage across audio, wearables, and workspace gear.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const HomeCategoryGrid: React.FC<{
  categories: Category[];
  language: Language;
  viewAllLabel: string;
}> = ({ categories, language, viewAllLabel }) => {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? categories : categories.slice(0, 12);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
          Shop by Department ({categories.length})
        </h2>
        <div className="flex items-center gap-4">
          {categories.length > 12 && (
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-violet-700 dark:hover:text-violet-400 transition-colors"
            >
              <span>{expanded ? 'Show top 12' : `Show all ${categories.length} categories`}</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
            </button>
          )}
          <a href="#/shop" className="text-sm font-medium text-violet-700 dark:text-violet-400 hover:underline">
            {viewAllLabel}
          </a>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {visible.map((cat) => (
          <a
            key={cat.id}
            href={`#/shop?category=${cat.id}`}
            className="group flex flex-col items-center gap-2 p-3 rounded-xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] hover:border-violet-400 dark:hover:border-violet-600 transition-all text-center"
          >
            <span
              className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105"
              style={{ backgroundColor: `${cat.accent}18` }}
            >
              <ArtworkIcon kind={cat.icon} accent={cat.accent} className="w-6 h-6" />
            </span>
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300 line-clamp-2 leading-tight">
              {language === 'ur' ? cat.nameUr : cat.name}
            </span>
          </a>
        ))}
      </div>
    </section>
  );
};
