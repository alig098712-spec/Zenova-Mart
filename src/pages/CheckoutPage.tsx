import React, { useEffect, useState } from 'react';
import {
  Banknote,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  MessageCircle,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Order } from '../types';
import { useTranslator } from '../i18n';
import { ProductVisual } from '../components/ProductVisual';
import { buildWhatsAppOrderMessage, buildWhatsAppOrderUrl } from '../utils/format';

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    products,
    currentUser,
    appliedCouponCode,
    validateCoupon,
    settings,
    placeOrder,
    formatPrice,
    pushToast,
    language,
  } = useStore();
  const t = useTranslator(language);

  const defaultAddr = currentUser?.addresses.find((a) => a.isDefault) ?? currentUser?.addresses[0];

  const [fullName, setFullName] = useState(defaultAddr?.fullName || currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(defaultAddr?.phone || currentUser?.phone || '');
  const [street, setStreet] = useState(defaultAddr?.street || '');
  const [city, setCity] = useState(defaultAddr?.city || '');
  const [postalCode, setPostalCode] = useState(defaultAddr?.postalCode || '');
  const [country, setCountry] = useState(defaultAddr?.country || 'Pakistan');

  useEffect(() => {
    if (!currentUser) return;
    const addr = currentUser.addresses.find((a) => a.isDefault) ?? currentUser.addresses[0];
    setFullName((prev) => prev || addr?.fullName || currentUser.name || '');
    setEmail((prev) => prev || currentUser.email || '');
    setPhone((prev) => prev || addr?.phone || currentUser.phone || '');
    if (addr) {
      setStreet((prev) => prev || addr.street || '');
      setCity((prev) => prev || addr.city || '');
      setPostalCode((prev) => prev || addr.postalCode || '');
      setCountry((prev) => prev || addr.country || 'Pakistan');
    }
  }, [currentUser]);

  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express' | 'sameday'>('standard');
  const paymentMethod = 'cod' as const;

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [copiedMsg, setCopiedMsg] = useState(false);

  const whatsappDisplay = settings.whatsappNumber?.trim() || '03367887262';

  if (completedOrder) {
    const waUrl = buildWhatsAppOrderUrl(
      completedOrder,
      whatsappDisplay,
      formatPrice,
      settings.storeName
    );
    const waMessage = buildWhatsAppOrderMessage(
      completedOrder,
      formatPrice,
      settings.storeName
    );

    const handleCopyMessage = async () => {
      try {
        await navigator.clipboard.writeText(waMessage);
        setCopiedMsg(true);
        pushToast('WhatsApp order message copied');
        setTimeout(() => setCopiedMsg(false), 2500);
      } catch {
        pushToast('Could not copy message automatically.', 'error');
      }
    };

    return (
      <div className="max-w-2xl mx-auto px-4 py-12 animate-page-enter">
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] space-y-6">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto animate-cart-bounce">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div>
              <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                {t('orderConfirmed')} · Cash on Delivery
              </p>
              <h1 className="font-display font-bold text-2xl sm:text-3xl mt-1">
                Thank you, {completedOrder.customerName}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Order ID{' '}
                <span className="font-mono-num font-semibold text-slate-900 dark:text-slate-100">
                  {completedOrder.id}
                </span>{' '}
                has been saved with your product images &amp; sent to our store Admin Panel. Complete confirmation on WhatsApp below.
              </p>
            </div>
          </div>

          {/* Ordered Product Images & Details */}
          <div className="rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200/80 dark:border-[#262636] divide-y divide-slate-200/70 dark:divide-[#262636]">
            {completedOrder.items.map((item, idx) => {
              const prod = products.find((p) => p.id === item.productId);
              const imgSrc = item.image || prod?.images[0];
              return (
                <div key={`${item.productId}_${idx}`} className="p-3.5 flex items-center gap-3.5">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-white dark:bg-zinc-900 border border-slate-200 dark:border-[#262636] shrink-0">
                    <ProductVisual
                      src={imgSrc}
                      alt={item.title}
                      artworkKind={item.artworkKind ?? prod?.artworkKind ?? 'laptop'}
                      accent={item.artworkAccent ?? prod?.artworkAccent ?? '#6D28D9'}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                      {item.title}
                    </p>
                    {item.variantLabel && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {item.variantLabel}
                      </p>
                    )}
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                      Qty {item.quantity} × {formatPrice(item.unitPrice)}
                    </p>
                  </div>
                  <span className="font-display font-bold text-sm tabular-nums shrink-0">
                    {formatPrice(item.unitPrice * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#1C1C28] text-start text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Customer Phone</span>
              <span className="font-medium font-mono-num">{completedOrder.customerPhone}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500 shrink-0">Delivery Address</span>
              <span className="font-medium text-end">
                {completedOrder.shippingAddress.street}, {completedOrder.shippingAddress.city}{' '}
                {completedOrder.shippingAddress.postalCode}, {completedOrder.shippingAddress.country}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Payment</span>
              <span className="font-medium">Cash on Delivery (WhatsApp Order)</span>
            </div>
            <div className="flex justify-between font-display font-bold pt-2 border-t border-slate-200 dark:border-[#262636]">
              <span>Total Payable on Delivery</span>
              <span className="tabular-nums">{formatPrice(completedOrder.total)}</span>
            </div>
          </div>

          {/* Primary WhatsApp CTA + Copy */}
          <div className="space-y-3">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-5 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Send Order on WhatsApp ({whatsappDisplay})</span>
            </a>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => void handleCopyMessage()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#262636] text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5"
              >
                {copiedMsg ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{copiedMsg ? 'Message Copied' : 'Copy Order Details'}</span>
              </button>
              <a
                href="#/shop"
                className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-[#262636] text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5"
              >
                {t('continueShopping')}
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center animate-page-enter">
        <h1 className="font-display font-bold text-2xl">{t('emptyCart')}</h1>
        <p className="text-sm text-slate-500 mt-2">
          Add items to your cart before proceeding to WhatsApp checkout.
        </p>
        <a
          href="#/shop"
          className="inline-block mt-5 px-5 py-2.5 rounded-xl bg-[#FB7701] hover:bg-[#EA580C] text-white text-sm font-semibold"
        >
          {t('continueShopping')}
        </a>
      </div>
    );
  }

  const subtotal = cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const couponRes = appliedCouponCode
    ? validateCoupon(appliedCouponCode, subtotal)
    : { valid: false, discount: 0 };
  const discount = couponRes.valid ? couponRes.discount : 0;

  const shippingFee =
    shippingMethod === 'standard'
      ? subtotal >= settings.freeShippingThreshold
        ? 0
        : settings.standardShippingFee
      : shippingMethod === 'express'
      ? settings.expressShippingFee
      : settings.sameDayShippingFee;

  const taxable = Math.max(0, subtotal - discount);
  const tax = Number(((taxable * settings.taxPercent) / 100).toFixed(2));
  const total = Number((taxable + shippingFee + tax).toFixed(2));

  const selectSavedAddress = (addrId: string) => {
    const addr = currentUser?.addresses.find((a) => a.id === addrId);
    if (!addr) return;
    setFullName(addr.fullName);
    setPhone(addr.phone);
    setStreet(addr.street);
    setCity(addr.city);
    setPostalCode(addr.postalCode);
    setCountry(addr.country);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const resolvedEmail = email.trim() || 'whatsapp-order@zenovamart.com';
    if (
      !fullName.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resolvedEmail) ||
      !phone.trim() ||
      !street.trim() ||
      !city.trim()
    ) {
      setError('Please complete your name, phone number, street address, and city.');
      return;
    }

    const orderItems = cart.map((c) => {
      const p = products.find((prod) => prod.id === c.productId);
      return {
        productId: c.productId,
        title: p?.title || 'Product',
        variantLabel: c.variantLabel,
        quantity: c.quantity,
        unitPrice: c.unitPrice,
        image: p?.images[0],
        artworkKind: p?.artworkKind ?? 'laptop',
        artworkAccent: p?.artworkAccent ?? '#6D28D9',
      };
    });

    setSubmitting(true);
    const result = await placeOrder({
      userId: currentUser?.id,
      customerName: fullName.trim(),
      customerEmail: resolvedEmail,
      customerPhone: phone.trim(),
      shippingAddress: {
        street: street.trim(),
        city: city.trim(),
        postalCode: postalCode.trim() || '00000',
        country: country.trim() || 'Pakistan',
      },
      shippingMethod,
      paymentMethod,
      items: orderItems,
      subtotal,
      discount,
      couponCode: couponRes.valid ? appliedCouponCode : undefined,
      shippingFee,
      tax,
      total,
    });
    setSubmitting(false);

    if (!result.ok || !result.order) {
      setError(result.error || 'Could not place order.');
      return;
    }

    const waUrl = buildWhatsAppOrderUrl(
      result.order,
      whatsappDisplay,
      formatPrice,
      settings.storeName
    );
    setCompletedOrder(result.order);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Open WhatsApp compose link via standard anchor click (no window.open)
    const link = document.createElement('a');
    link.href = waUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-page-enter">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl">{t('checkout')}</h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            All orders are placed exclusively via WhatsApp ({whatsappDisplay}) with Cash on Delivery.
          </p>
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Saved Addresses */}
          {currentUser && currentUser.addresses.length > 0 && (
            <div className="p-5 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636]">
              <p className="text-xs font-semibold text-slate-500 mb-3">Saved Addresses</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentUser.addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => selectSavedAddress(addr.id)}
                    className="p-3 rounded-xl border border-slate-200 dark:border-[#262636] hover:border-violet-500 text-start transition-colors"
                  >
                    <p className="text-xs font-semibold text-violet-700 dark:text-violet-400">{addr.label}</p>
                    <p className="text-sm font-medium mt-0.5">{addr.fullName}</p>
                    <p className="text-xs text-slate-500 truncate">{addr.street}, {addr.city}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Shipping Form */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] space-y-4">
            <h2 className="font-display font-semibold text-lg">1. Shipping Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-sm outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Phone / WhatsApp *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="03XX XXXXXXX"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-sm outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Email (Optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-sm outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Country *</label>
                <input
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-sm outline-none focus:border-violet-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-500 mb-1">Street Address *</label>
                <input
                  type="text"
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="House / Street / Area"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-sm outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-sm outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Postal Code</label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="Optional"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-sm outline-none focus:border-violet-500"
                />
              </div>
            </div>
          </div>

          {/* Shipping Method */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] space-y-3">
            <h2 className="font-display font-semibold text-lg">2. Delivery Speed</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  id: 'standard' as const,
                  title: 'Standard',
                  eta: '3–5 Business Days',
                  price: subtotal >= settings.freeShippingThreshold ? 0 : settings.standardShippingFee,
                },
                {
                  id: 'express' as const,
                  title: 'Express Air',
                  eta: '1–2 Business Days',
                  price: settings.expressShippingFee,
                },
                {
                  id: 'sameday' as const,
                  title: 'Same-Day',
                  eta: 'Within 8 Hours',
                  price: settings.sameDayShippingFee,
                },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setShippingMethod(m.id)}
                  className={`p-3.5 rounded-xl border text-start transition-all ${
                    shippingMethod === m.id
                      ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/30'
                      : 'border-slate-200 dark:border-[#262636]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm">{m.title}</span>
                    <span className="text-xs font-mono-num font-semibold">
                      {m.price === 0 ? 'Free' : formatPrice(m.price)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{m.eta}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Order Method: WhatsApp + Cash on Delivery Only */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] space-y-4">
            <h2 className="font-display font-semibold text-lg">3. WhatsApp Order &amp; Cash on Delivery</h2>
            <div className="p-4 rounded-xl border-2 border-[#25D366] bg-emerald-50/70 dark:bg-emerald-950/25 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#25D366] text-white flex items-center justify-center shrink-0">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display font-semibold text-sm text-emerald-950 dark:text-emerald-100">
                    WhatsApp Order ({whatsappDisplay}) · Cash on Delivery Only
                  </span>
                  <Banknote className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <Truck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Orders are accepted exclusively via WhatsApp and paid in cash on delivery. Submitting saves your product images &amp; details directly to our Admin Panel and opens WhatsApp ({whatsappDisplay}).
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Review with Product Images & Submit */}
        <aside className="lg:col-span-4 p-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] space-y-4 sticky top-24">
          <h2 className="font-display font-semibold text-lg">Order Review</h2>
          <div className="max-h-72 overflow-y-auto space-y-3 divide-y divide-slate-100 dark:divide-[#262636]">
            {cart.map((item) => {
              const p = products.find((prod) => prod.id === item.productId);
              return (
                <div key={item.id} className="pt-3 first:pt-0 flex items-center gap-3 text-xs">
                  <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-[#262636] shrink-0">
                    <ProductVisual
                      src={p?.images[0]}
                      alt={p?.title || 'Product'}
                      artworkKind={p?.artworkKind ?? 'laptop'}
                      accent={p?.artworkAccent ?? '#6D28D9'}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {p?.title}
                    </p>
                    {item.variantLabel && (
                      <p className="text-[11px] text-slate-500 truncate">{item.variantLabel}</p>
                    )}
                    <p className="text-slate-400 tabular-nums">Qty {item.quantity}</p>
                  </div>
                  <span className="font-semibold tabular-nums shrink-0">
                    {formatPrice(item.unitPrice * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-[#262636] text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">{t('subtotal')}</span>
              <span className="tabular-nums">{formatPrice(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>{t('discount')}</span>
                <span className="tabular-nums">-{formatPrice(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-500">{t('shipping')}</span>
              <span className="tabular-nums">{shippingFee === 0 ? 'Free' : formatPrice(shippingFee)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t('tax')}</span>
              <span className="tabular-nums">{formatPrice(tax)}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-slate-200 dark:border-[#262636] font-display font-bold text-base">
              <span>{t('total')}</span>
              <span className="tabular-nums">{formatPrice(total)}</span>
            </div>
          </div>

          {error && (
            <p className="text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 p-2.5 rounded-lg">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-all"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <MessageCircle className="w-4 h-4" />
            )}
            <span>{submitting ? 'Saving Order...' : `Order on WhatsApp (${whatsappDisplay})`}</span>
          </button>
        </aside>
      </form>
    </div>
  );
};
