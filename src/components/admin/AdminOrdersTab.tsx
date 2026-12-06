import React, { useMemo, useState } from 'react';
import { Eye, MessageCircle, Printer, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Order, OrderStatus } from '../../types';
import { formatDateTime, formatShortDate, formatWhatsAppDigits } from '../../utils/format';
import { ProductVisual } from '../ProductVisual';

const STATUSES: OrderStatus[] = ['Placed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];

export const AdminOrdersTab: React.FC = () => {
  const { orders, products, updateOrderStatus, deleteOrder, formatPrice, settings } = useStore();
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [search, setSearch] = useState('');
  const [viewing, setViewing] = useState<Order | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter && o.status !== statusFilter) return false;
      if (
        q &&
        !o.id.toLowerCase().includes(q) &&
        !o.customerName.toLowerCase().includes(q) &&
        !o.customerEmail.toLowerCase().includes(q) &&
        !o.customerPhone.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orders, statusFilter, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search order ID, name, or phone..."
          className="h-9 px-3 rounded-xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] text-xs outline-none w-72"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 px-3 rounded-xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] text-xs outline-none"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 dark:border-[#262636] text-slate-500">
            <tr>
              <th className="p-3">Order ID</th>
              <th className="p-3">Products</th>
              <th className="p-3">Customer &amp; Delivery</th>
              <th className="p-3">Date</th>
              <th className="p-3 text-right">Total</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-[#262636]">
            {filtered.map((o) => {
              const firstItem = o.items[0];
              const extraCount = o.items.length - 1;
              return (
                <tr key={o.id} className="hover:bg-slate-50/60 dark:hover:bg-white/5">
                  <td className="p-3 font-mono-num font-semibold align-top">
                    <p>{o.id}</p>
                    <p className="text-[11px] font-sans font-normal text-emerald-600 dark:text-emerald-400">
                      COD
                    </p>
                  </td>
                  <td className="p-3 align-top">
                    <div className="flex items-center gap-2.5">
                      <div className="flex -space-x-2 shrink-0">
                        {o.items.slice(0, 3).map((item, idx) => {
                          const prod = products.find((p) => p.id === item.productId);
                          return (
                            <div
                              key={`${o.id}_img_${idx}`}
                              className="w-11 h-11 rounded-lg overflow-hidden bg-slate-100 dark:bg-zinc-900 border-2 border-white dark:border-[#14141D] shrink-0"
                            >
                              <ProductVisual
                                src={item.image || prod?.images[0]}
                                alt={item.title}
                                artworkKind={item.artworkKind ?? prod?.artworkKind ?? 'laptop'}
                                accent={item.artworkAccent ?? prod?.artworkAccent ?? '#6D28D9'}
                              />
                            </div>
                          );
                        })}
                      </div>
                      <div className="min-w-0 max-w-[190px]">
                        <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                          {firstItem?.title || 'Order Items'}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Qty {o.items.reduce((s, it) => s + it.quantity, 0)}
                          {extraCount > 0 ? ` · +${extraCount} more item${extraCount > 1 ? 's' : ''}` : ''}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 align-top">
                    <p className="font-medium text-slate-900 dark:text-slate-100">{o.customerName}</p>
                    <p className="text-[11px] font-mono-num text-emerald-700 dark:text-emerald-400">{o.customerPhone}</p>
                    <p className="text-[11px] text-slate-400 truncate max-w-[200px]">
                      {o.shippingAddress.street}, {o.shippingAddress.city}
                    </p>
                  </td>
                  <td className="p-3 text-slate-500 align-top whitespace-nowrap">{formatShortDate(o.createdAt)}</td>
                  <td className="p-3 text-right font-mono-num font-semibold align-top">{formatPrice(o.total)}</td>
                  <td className="p-3 align-top">
                    <select
                      value={o.status}
                      onChange={(e) => updateOrderStatus(o.id, e.target.value as OrderStatus)}
                      aria-label={`Change status for ${o.id}`}
                      className="h-8 px-2 rounded-lg bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-xs font-medium outline-none"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3 text-right align-top">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setViewing(o)}
                        title="View order photos & details"
                        className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <a
                        href={`https://wa.me/${formatWhatsAppDigits(o.customerPhone)}?text=${encodeURIComponent(
                          `Hello ${o.customerName}, regarding your ${settings.storeName} order ${o.id} (${formatPrice(o.total)} COD).`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Message customer on WhatsApp"
                        className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setInvoiceOrder(o)}
                        title="Print invoice"
                        className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteOrder(o.id)}
                        title="Delete order"
                        className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-400">
                  No orders found matching your filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Order Details Modal with Product Images */}
      {viewing && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#262636] pb-3">
              <div>
                <h3 className="font-display font-bold text-lg">Order {viewing.id}</h3>
                <p className="text-xs text-slate-500">{formatDateTime(viewing.createdAt)}</p>
              </div>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#1C1C28] text-xs space-y-1.5 text-slate-700 dark:text-slate-300">
              <p><strong>Customer:</strong> {viewing.customerName}</p>
              <p><strong>Phone / WhatsApp:</strong> <span className="font-mono-num">{viewing.customerPhone}</span></p>
              <p><strong>Email:</strong> {viewing.customerEmail}</p>
              <p>
                <strong>Address:</strong> {viewing.shippingAddress.street}, {viewing.shippingAddress.city}{' '}
                {viewing.shippingAddress.postalCode}, {viewing.shippingAddress.country}
              </p>
              <p>
                <strong>Payment:</strong> Cash on Delivery (COD) · <strong>Shipping:</strong> {viewing.shippingMethod}
              </p>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-500">Ordered Products ({viewing.items.length})</p>
              <div className="divide-y divide-slate-100 dark:divide-[#262636] border border-slate-200 dark:border-[#262636] rounded-xl">
                {viewing.items.map((it, i) => {
                  const prod = products.find((p) => p.id === it.productId);
                  return (
                    <div key={i} className="p-3 flex items-center gap-3.5 text-xs">
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-[#262636] shrink-0">
                        <ProductVisual
                          src={it.image || prod?.images[0]}
                          alt={it.title}
                          artworkKind={it.artworkKind ?? prod?.artworkKind ?? 'laptop'}
                          accent={it.artworkAccent ?? prod?.artworkAccent ?? '#6D28D9'}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                          {it.title}
                        </p>
                        {it.variantLabel && (
                          <p className="text-slate-500 mt-0.5">{it.variantLabel}</p>
                        )}
                        <p className="text-slate-500 mt-0.5 tabular-nums">
                          Qty: {it.quantity} × {formatPrice(it.unitPrice)}
                        </p>
                      </div>
                      <span className="font-mono-num font-bold text-sm shrink-0">
                        {formatPrice(it.unitPrice * it.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-100 dark:border-[#262636] pt-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span className="font-mono-num">{formatPrice(viewing.subtotal)}</span>
              </div>
              {viewing.discount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount</span>
                  <span className="font-mono-num">-{formatPrice(viewing.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-500">
                <span>Shipping</span>
                <span className="font-mono-num">{formatPrice(viewing.shippingFee)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Tax</span>
                <span className="font-mono-num">{formatPrice(viewing.tax)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm pt-2 border-t border-slate-100 dark:border-[#262636]">
                <span>Total Cash on Delivery</span>
                <span className="font-mono-num">{formatPrice(viewing.total)}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <a
                href={`https://wa.me/${formatWhatsAppDigits(viewing.customerPhone)}?text=${encodeURIComponent(
                  `Hello ${viewing.customerName}, your ${settings.storeName} order ${viewing.id} (${formatPrice(viewing.total)} COD) status is currently: ${viewing.status}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-semibold"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Customer</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  const target = viewing;
                  setViewing(null);
                  setInvoiceOrder(target);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-[#262636] text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5"
              >
                <Printer className="w-4 h-4" />
                <span>Print Invoice</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Invoice Modal */}
      {invoiceOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white text-slate-900 p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between print:hidden">
              <h3 className="font-display font-bold text-base">Invoice Preview</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-700 text-white text-xs font-semibold"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Invoice</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInvoiceOrder(null)}
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div id="printable-invoice" className="space-y-6 border border-slate-200 rounded-xl p-6">
              <div className="flex justify-between items-start border-b border-slate-200 pb-4">
                <div>
                  <h2 className="font-display font-bold text-xl">{settings.storeName}</h2>
                  <p className="text-xs text-slate-500 mt-1">{settings.contactAddress}</p>
                  <p className="text-xs text-slate-500">{settings.contactEmail} · WhatsApp {settings.whatsappNumber || '03367887262'}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs uppercase font-semibold text-slate-500">COD Order Invoice</p>
                  <p className="font-mono-num font-bold text-base">{invoiceOrder.id}</p>
                  <p className="text-xs text-slate-500">{formatShortDate(invoiceOrder.createdAt)}</p>
                </div>
              </div>

              <div className="text-xs space-y-0.5">
                <p className="font-semibold text-slate-500">Billed &amp; Shipped To</p>
                <p className="font-semibold text-sm">{invoiceOrder.customerName}</p>
                <p>Phone: {invoiceOrder.customerPhone}</p>
                <p>{invoiceOrder.shippingAddress.street}</p>
                <p>{invoiceOrder.shippingAddress.city} {invoiceOrder.shippingAddress.postalCode}, {invoiceOrder.shippingAddress.country}</p>
              </div>

              <table className="w-full text-xs">
                <thead className="border-y border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2 text-left">Item</th>
                    <th className="py-2 text-right">Qty</th>
                    <th className="py-2 text-right">Unit</th>
                    <th className="py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoiceOrder.items.map((it, idx) => {
                    const prod = products.find((p) => p.id === it.productId);
                    return (
                      <tr key={idx}>
                        <td className="py-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                              <ProductVisual
                                src={it.image || prod?.images[0]}
                                alt={it.title}
                                artworkKind={it.artworkKind ?? prod?.artworkKind ?? 'laptop'}
                                accent={it.artworkAccent ?? prod?.artworkAccent ?? '#6D28D9'}
                              />
                            </div>
                            <span>
                              {it.title} {it.variantLabel ? `(${it.variantLabel})` : ''}
                            </span>
                          </div>
                        </td>
                        <td className="py-2 text-right font-mono-num">{it.quantity}</td>
                        <td className="py-2 text-right font-mono-num">{formatPrice(it.unitPrice)}</td>
                        <td className="py-2 text-right font-mono-num font-semibold">{formatPrice(it.unitPrice * it.quantity)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="border-t border-slate-200 pt-3 space-y-1 text-xs max-w-xs ms-auto">
                <div className="flex justify-between"><span>Subtotal</span><span className="font-mono-num">{formatPrice(invoiceOrder.subtotal)}</span></div>
                {invoiceOrder.discount > 0 && (
                  <div className="flex justify-between"><span>Discount</span><span className="font-mono-num">-{formatPrice(invoiceOrder.discount)}</span></div>
                )}
                <div className="flex justify-between"><span>Shipping</span><span className="font-mono-num">{formatPrice(invoiceOrder.shippingFee)}</span></div>
                <div className="flex justify-between"><span>Tax</span><span className="font-mono-num">{formatPrice(invoiceOrder.tax)}</span></div>
                <div className="flex justify-between font-bold text-sm pt-2 border-t border-slate-200">
                  <span>Total (COD)</span><span className="font-mono-num">{formatPrice(invoiceOrder.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
