import React, { useState } from 'react';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { ProductVisual } from './ProductVisual';
import { useTranslator } from '../i18n';

interface ProductCardProps {
  product: Product;
  layout?: 'grid' | 'list';
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, layout = 'grid' }) => {
  const {
    categories,
    brands,
    wishlist,
    toggleWishlist,
    addToCart,
    formatPrice,
    language,
  } = useStore();
  const t = useTranslator(language);
  const [heartPop, setHeartPop] = useState(false);

  const isWishlisted = wishlist.includes(product.id);
  const category = categories.find((c) => c.id === product.categoryId);
  const brand = brands.find((b) => b.id === product.brandId);
  const inStock = product.stock > 0;

  const handleWish = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setHeartPop(true);
    setTimeout(() => setHeartPop(false), 320);
    toggleWishlist(product.id);
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, product.variants[0]?.id, 1, false);
  };

  if (layout === 'list') {
    return (
      <article className="group flex flex-col sm:flex-row gap-5 p-4 rounded-xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
        <a
          href={`#/product/${product.id}`}
          className="w-full sm:w-52 aspect-[4/3] shrink-0 rounded-lg overflow-hidden bg-slate-100 dark:bg-zinc-900 relative"
        >
          <ProductVisual
            src={product.images[0]}
            alt={product.title}
            artworkKind={product.artworkKind}
            accent={product.artworkAccent}
            imgClassName="transition-transform duration-300 group-hover:scale-105"
          />
        </a>
        <div className="flex-1 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
              <span>
                {category?.name ?? 'Catalog'}
                {brand ? ` · ${brand.name}` : ''}
                {product.discountPercent ? ` · -${product.discountPercent}%` : ''}
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {product.rating.toFixed(1)} ({product.reviewCount})
              </span>
            </div>
            <a
              href={`#/product/${product.id}`}
              className="font-display font-semibold text-base text-slate-900 dark:text-slate-100 hover:text-violet-600 dark:hover:text-violet-400 transition-colors line-clamp-1"
            >
              {product.title}
            </a>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 line-clamp-2">
              {product.description}
            </p>
          </div>
          <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-[#262636]">
            <div className="flex items-baseline gap-2.5 tabular-nums">
              <span className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {formatPrice(product.price)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-xs text-slate-400 line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
              {product.freeShipping && (
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                  · {t('freeShipping')}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleWish}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`p-2 rounded-lg border border-slate-200 dark:border-[#262636] transition-colors ${
                  isWishlisted
                    ? 'text-rose-500 bg-rose-50 dark:bg-rose-950/30'
                    : 'text-slate-500 dark:text-slate-400 hover:text-rose-500'
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''} ${heartPop ? 'animate-heart-pop' : ''}`} />
              </button>
              <button
                type="button"
                disabled={!inStock}
                onClick={handleQuickAdd}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-white bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                {inStock ? t('addToCart') : t('outOfStock')}
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col rounded-xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <a
        href={`#/product/${product.id}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-zinc-900 block"
      >
        <ProductVisual
          src={product.images[0]}
          alt={product.title}
          artworkKind={product.artworkKind}
          accent={product.artworkAccent}
          imgClassName="transition-transform duration-300 group-hover:scale-105"
        />
        <button
          type="button"
          onClick={handleWish}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-lg flex items-center justify-center backdrop-blur-md transition-colors ${
            isWishlisted
              ? 'bg-white/95 dark:bg-zinc-900/90 text-rose-500 shadow-sm'
              : 'bg-white/80 dark:bg-zinc-900/75 text-slate-600 dark:text-slate-300 hover:text-rose-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''} ${heartPop ? 'animate-heart-pop' : ''}`} />
        </button>
        {!inStock && (
          <div className="absolute inset-x-0 bottom-0 py-1 px-2.5 bg-slate-900/75 text-white text-xs font-medium text-center">
            {t('outOfStock')}
          </div>
        )}
      </a>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span className="truncate">
              {brand?.name ?? category?.name ?? 'Zenova'}
              {product.discountPercent ? ` · -${product.discountPercent}%` : ''}
            </span>
            <span className="inline-flex items-center gap-1 shrink-0 text-slate-700 dark:text-slate-300 font-medium tabular-nums">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <a
            href={`#/product/${product.id}`}
            className="font-display font-semibold text-sm sm:text-[15px] leading-snug text-slate-900 dark:text-slate-100 hover:text-violet-700 dark:hover:text-violet-400 transition-colors line-clamp-2"
          >
            {product.title}
          </a>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-[#262636]">
          <div className="flex flex-col tabular-nums">
            <span className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
              {formatPrice(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-[11px] text-slate-400 line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={handleQuickAdd}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-white bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed transition-all whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{inStock ? 'Add' : 'Sold'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
