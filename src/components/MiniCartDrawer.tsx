import React, { useEffect } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductVisual } from './ProductVisual';
import { useTranslator } from '../i18n';

export const MiniCartDrawer: React.FC = () => {
  const {
    miniCartOpen,
    setMiniCartOpen,
    cart,
    products,
    updateCartQty,
    removeFromCart,
    formatPrice,
    settings,
    language,
  } = useStore();
  const t = useTranslator(language);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMiniCartOpen(false);
    };
    if (miniCartOpen) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [miniCartOpen, setMiniCartOpen]);

  if (!miniCartOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const freeThreshold = settings.freeShippingThreshold || 75;
  const progress = Math.min(100, Math.round((subtotal / freeThreshold) * 100));
  const remaining = Math.max(0, freeThreshold - subtotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Cart">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs transition-opacity"
        onClick={() => setMiniCartOpen(false)}
      />
      <aside className="relative w-full max-w-md bg-white dark:bg-[#14141D] text-slate-900 dark:text-slate-100 h-full shadow-2xl flex flex-col border-s border-slate-200 dark:border-[#262636] animate-page-enter">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-[#262636]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-violet-600 dark:text-violet-400" />
            <h2 className="font-display font-semibold text-base">
              {t('cart')} ({cart.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setMiniCartOpen(false)}
            aria-label="Close cart drawer"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping meter */}
        <div className="px-5 py-3 bg-slate-50 dark:bg-[#1C1C28] border-b border-slate-200 dark:border-[#262636]">
          <p className="text-xs text-slate-600 dark:text-slate-300 mb-1.5">
            {remaining > 0
              ? `Add ${formatPrice(remaining)} more for complimentary standard shipping`
              : 'You unlocked complimentary standard shipping.'}
          </p>
          <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-600 to-orange-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-[#1C1C28] flex items-center justify-center text-slate-400 mb-4">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <p className="font-display font-semibold text-base">{t('emptyCart')}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
                {t('emptyCartSub')}
              </p>
              <a
                href="#/shop"
                onClick={() => setMiniCartOpen(false)}
                className="mt-5 px-4 py-2.5 rounded-xl text-sm font-medium text-white bg-violet-700 hover:bg-violet-800 transition-colors"
              >
                {t('continueShopping')}
              </a>
            </div>
          ) : (
            cart.map((item) => {
              const prod = products.find((p) => p.id === item.productId);
              if (!prod) return null;
              return (
                <div
                  key={item.id}
                  className="flex gap-3.5 pb-4 border-b border-slate-100 dark:border-[#262636] last:border-0"
                >
                  <a
                    href={`#/product/${prod.id}`}
                    onClick={() => setMiniCartOpen(false)}
                    className="w-20 h-16 rounded-lg overflow-hidden shrink-0 bg-slate-100 dark:bg-zinc-900"
                  >
                    <ProductVisual
                      src={prod.images[0]}
                      alt={prod.title}
                      artworkKind={prod.artworkKind}
                      accent={prod.artworkAccent}
                    />
                  </a>
                  <div className="flex-1 min-w-0">
                    <a
                      href={`#/product/${prod.id}`}
                      onClick={() => setMiniCartOpen(false)}
                      className="text-sm font-medium text-slate-900 dark:text-slate-100 hover:text-violet-600 line-clamp-1"
                    >
                      {prod.title}
                    </a>
                    {item.variantLabel && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {item.variantLabel}
                      </p>
                    )}
                    <div className="flex items-center justify-between mt-2.5">
                      <div className="inline-flex items-center border border-slate-200 dark:border-[#262636] rounded-lg">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-medium tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-sm font-semibold tabular-nums">
                          {formatPrice(item.unitPrice * item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          aria-label="Remove item"
                          className="p-1 text-slate-400 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-5 border-t border-slate-200 dark:border-[#262636] bg-slate-50/70 dark:bg-[#1C1C28]/70 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600 dark:text-slate-400">{t('subtotal')}</span>
              <span className="font-display font-bold text-base tabular-nums">
                {formatPrice(subtotal)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href="#/cart"
                onClick={() => setMiniCartOpen(false)}
                className="py-2.5 px-4 rounded-xl text-center text-sm font-medium border border-slate-300 dark:border-[#262636] bg-white dark:bg-[#14141D] hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
              >
                View Cart
              </a>
              <a
                href="#/checkout"
                onClick={() => setMiniCartOpen(false)}
                className="py-2.5 px-4 rounded-xl text-center text-sm font-semibold text-white bg-[#25D366] hover:bg-[#1EBE5D] shadow-sm transition-all"
              >
                WhatsApp Order
              </a>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
