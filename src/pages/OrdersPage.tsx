import React from 'react';
import { Check, Package, RotateCcw, XCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderStatus } from '../types';
import { ProductVisual } from '../components/ProductVisual';
import { formatDateTime, formatShortDate } from '../utils/format';

const STEPS: OrderStatus[] = ['Placed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];

export const OrdersPage: React.FC = () => {
  const { orders, products, currentUser, cancelOrder, reorder, formatPrice } = useStore();

  const visibleOrders = currentUser
    ? orders.filter((o) => o.userId === currentUser.id || o.customerEmail.toLowerCase() === currentUser.email.toLowerCase())
    : orders.slice(0, 5);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 animate-page-enter space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl">Order History &amp; Tracking</h1>
          <p className="text-sm text-slate-500 mt-1">
            {currentUser
              ? `Showing orders for ${currentUser.email}`
              : 'Showing recent storefront orders (sign in on Account to filter to your profile).'}
          </p>
        </div>
        <a
          href="#/shop"
          className="px-4 py-2 rounded-xl bg-violet-700 text-white text-xs font-semibold hover:bg-violet-800"
        >
          Continue Shopping
        </a>
      </div>

      {visibleOrders.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] text-center">
          <Package className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h2 className="font-display font-semibold text-lg">No orders yet</h2>
          <p className="text-sm text-slate-500 mt-1">Your placed orders and live delivery timelines will appear here.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {visibleOrders.map((order) => {
            const currentStepIdx = STEPS.indexOf(order.status);
            const canCancel = order.status === 'Placed' || order.status === 'Packed';

            return (
              <article
                key={order.id}
                className="p-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-[#262636]">
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <div>
                      <span className="text-xs text-slate-500 block">Order ID</span>
                      <span className="font-mono-num font-bold">{order.id}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 block">Placed</span>
                      <span className="font-medium">{formatShortDate(order.createdAt)}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 block">Total</span>
                      <span className="font-semibold tabular-nums">{formatPrice(order.total)}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 block">Status</span>
                      <span
                        className={`font-semibold ${
                          order.status === 'Cancelled'
                            ? 'text-rose-600'
                            : order.status === 'Delivered'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-violet-700 dark:text-violet-400'
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => reorder(order.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-[#262636] text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reorder</span>
                    </button>
                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => cancelOrder(order.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-900/50 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Cancel</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* 5-step visual tracking timeline */}
                {order.status !== 'Cancelled' && (
                  <div className="py-2">
                    <div className="grid grid-cols-5 gap-2">
                      {STEPS.map((step, idx) => {
                        const completed = idx <= currentStepIdx;
                        return (
                          <div key={step} className="flex flex-col items-center text-center">
                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${
                                completed
                                  ? 'bg-violet-700 text-white'
                                  : 'bg-slate-100 dark:bg-[#1C1C28] text-slate-400'
                              }`}
                            >
                              {completed ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                            </div>
                            <span
                              className={`text-[11px] mt-1.5 font-medium ${
                                completed ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400'
                              }`}
                            >
                              {step}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Items */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {order.items.map((item, idx) => {
                    const catalogProd = products.find((p) => p.id === item.productId);
                    const thumbSrc = item.image || catalogProd?.images[0];
                    return (
                    <div
                      key={`${order.id}_${idx}`}
                      className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28]"
                    >
                      <div className="w-14 h-12 rounded-lg overflow-hidden shrink-0 bg-white dark:bg-zinc-900">
                        <ProductVisual
                          src={thumbSrc}
                          alt={item.title}
                          artworkKind={item.artworkKind}
                          accent={item.artworkAccent}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <a
                          href={`#/product/${item.productId}`}
                          className="text-xs font-semibold text-slate-900 dark:text-slate-100 hover:text-violet-600 truncate block"
                        >
                          {item.title}
                        </a>
                        <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                          Qty {item.quantity} · {formatPrice(item.unitPrice)}
                        </p>
                      </div>
                    </div>
                    );
                  })}
                </div>

                {/* Activity Log */}
                <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-100 dark:border-[#262636]">
                  {order.timeline.slice(-2).map((entry, idx) => (
                    <p key={idx}>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{entry.status}</span>
                      {' · '}
                      {entry.note} ({formatDateTime(entry.timestamp)})
                    </p>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
