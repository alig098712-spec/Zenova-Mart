import React from 'react';
import { Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { useTranslator } from '../i18n';

export const WishlistPage: React.FC = () => {
  const { wishlist, products, language } = useStore();
  const t = useTranslator(language);

  const items = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-page-enter">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl">{t('wishlist')}</h1>
          <p className="text-sm text-slate-500 mt-1 tabular-nums">{items.length} saved items</p>
        </div>
        <a
          href="#/shop"
          className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#262636] text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5"
        >
          Browse Catalog
        </a>
      </div>

      {items.length === 0 ? (
        <div className="p-14 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] text-center">
          <Heart className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h2 className="font-display font-semibold text-lg">Your wishlist is empty</h2>
          <p className="text-sm text-slate-500 mt-1">Tap the heart icon on any product to save it here.</p>
          <a
            href="#/shop"
            className="inline-block mt-5 px-5 py-2.5 rounded-xl bg-violet-700 text-white text-sm font-semibold"
          >
            {t('continueShopping')}
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};
