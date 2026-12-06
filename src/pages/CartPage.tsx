import React, { useState } from 'react';
import { Bookmark, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductVisual } from '../components/ProductVisual';
import { useTranslator } from '../i18n';

export const CartPage: React.FC = () => {
  const {
    cart,
    savedForLater,
    products,
    updateCartQty,
    removeFromCart,
    saveItemForLater,
    moveSavedToCart,
    removeSavedItem,
    appliedCouponCode,
    setAppliedCouponCode,
    validateCoupon,
    settings,
    formatPrice,
    pushToast,
    language,
  } = useStore();
  const t = useTranslator(language);

  const [couponInput, setCouponInput] = useState(appliedCouponCode);
  const [couponError, setCouponError] = useState('');

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const couponResult = appliedCouponCode
    ? validateCoupon(appliedCouponCode, subtotal)
    : { valid: false, discount: 0 };
  const discount = couponResult.valid ? couponResult.discount : 0;

  const qualifiesFree = subtotal >= settings.freeShippingThreshold;
  const shippingFee = cart.length === 0 ? 0 : qualifiesFree ? 0 : settings.standardShippingFee;
  const taxable = Math.max(0, subtotal - discount);
  const tax = Number(((taxable * settings.taxPercent) / 100).toFixed(2));
  const total = Number((taxable + shippingFee + tax).toFixed(2));

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateCoupon(couponInput, subtotal);
    if (!res.valid) {
      setCouponError(res.error || 'Invalid coupon.');
      return;
    }
    setCouponError('');
    setAppliedCouponCode(couponInput.trim().toUpperCase());
    pushToast(`Coupon ${couponInput.trim().toUpperCase()} applied!`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-page-enter">
      <h1 className="font-display font-bold text-2xl sm:text-3xl mb-6">{t('cart')}</h1>

      {cart.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-[#1C1C28] flex items-center justify-center mx-auto mb-4 text-slate-400">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="font-display font-semibold text-lg">{t('emptyCart')}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t('emptyCartSub')}</p>
          <a
            href="#/shop"
            className="inline-block mt-5 px-5 py-2.5 rounded-xl bg-violet-700 text-white text-sm font-semibold hover:bg-violet-800"
          >
            {t('continueShopping')}
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => {
              const prod = products.find((p) => p.id === item.productId);
              if (!prod) return null;
              return (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row gap-4 p-4 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636]"
                >
                  <a
                    href={`#/product/${prod.id}`}
                    className="w-full sm:w-32 aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 dark:bg-zinc-900 shrink-0"
                  >
                    <ProductVisual
                      src={prod.images[0]}
                      alt={prod.title}
                      artworkKind={prod.artworkKind}
                      accent={prod.artworkAccent}
                    />
                  </a>
                  <div className="flex-1 flex flex-col justify-between gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <a
                          href={`#/product/${prod.id}`}
                          className="font-display font-semibold text-base text-slate-900 dark:text-slate-100 hover:text-violet-600"
                        >
                          {prod.title}
                        </a>
                        {item.variantLabel && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {item.variantLabel}
                          </p>
                        )}
                      </div>
                      <span className="font-display font-bold text-base tabular-nums">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-[#262636]">
                      <div className="inline-flex items-center border border-slate-200 dark:border-[#262636] rounded-xl">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="p-2 text-slate-600 dark:text-slate-300"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-semibold tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="p-2 text-slate-600 dark:text-slate-300"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-4 text-xs font-medium">
                        <button
                          type="button"
                          onClick={() => saveItemForLater(item.id)}
                          className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 hover:text-violet-600"
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                          <span>Save for later</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-4 p-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] space-y-5 sticky top-24">
            <h2 className="font-display font-semibold text-lg">Order Summary</h2>

            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-slate-400 absolute start-3 top-3" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder={t('couponPlaceholder')}
                    className="w-full h-10 ps-9 pe-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-xs uppercase outline-none focus:border-violet-500"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 h-10 rounded-xl bg-slate-900 dark:bg-white/10 text-white text-xs font-semibold hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  {t('applyCoupon')}
                </button>
              </div>
              {couponError && <p className="text-xs text-rose-600">{couponError}</p>}
              {couponResult.valid && (
                <div className="flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400">
                  <span>Promo {appliedCouponCode} applied</span>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedCouponCode('');
                      setCouponInput('');
                    }}
                    className="underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </form>

            <div className="space-y-2.5 text-sm pt-2 border-t border-slate-100 dark:border-[#262636]">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">{t('subtotal')}</span>
                <span className="font-medium tabular-nums">{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>{t('discount')}</span>
                  <span className="font-medium tabular-nums">-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">{t('shipping')}</span>
                <span className="font-medium tabular-nums">
                  {shippingFee === 0 ? 'Free' : formatPrice(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">
                  {t('tax')} ({settings.taxPercent}%)
                </span>
                <span className="font-medium tabular-nums">{formatPrice(tax)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-slate-200 dark:border-[#262636] text-base font-display font-bold">
                <span>{t('total')}</span>
                <span className="tabular-nums">{formatPrice(total)}</span>
              </div>
            </div>

            <a
              href="#/checkout"
              className="block w-full py-3 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-center text-sm font-bold shadow-sm transition-all"
            >
              Order on WhatsApp · {t('checkout')}
            </a>
          </aside>
        </div>
      )}

      {/* Saved for Later */}
      {savedForLater.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display font-bold text-xl mb-4">
            {t('savedForLater')} ({savedForLater.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedForLater.map((item) => {
              const prod = products.find((p) => p.id === item.productId);
              if (!prod) return null;
              return (
                <div
                  key={item.id}
                  className="flex gap-3.5 p-4 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636]"
                >
                  <div className="w-20 h-16 rounded-lg overflow-hidden shrink-0 bg-slate-100 dark:bg-zinc-900">
                    <ProductVisual
                      src={prod.images[0]}
                      alt={prod.title}
                      artworkKind={prod.artworkKind}
                      accent={prod.artworkAccent}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <a href={`#/product/${prod.id}`} className="text-sm font-semibold truncate block">
                      {prod.title}
                    </a>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">{formatPrice(item.unitPrice)}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs font-medium">
                      <button
                        type="button"
                        onClick={() => moveSavedToCart(item.id)}
                        className="text-violet-700 dark:text-violet-400 hover:underline"
                      >
                        {t('moveToCart')}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSavedItem(item.id)}
                        className="text-slate-400 hover:text-rose-500"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
