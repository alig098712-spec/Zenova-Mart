import React, { useState } from 'react';
import { ChevronDown, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const FaqPage: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const faqs = [
    {
      q: 'How fast is order fulfillment and delivery?',
      a: 'Orders placed before 2:00 PM local hub time ship the same business day. Standard shipping arrives in 3–5 business days, Express Air in 1–2 business days, and Same-Day within 8 hours in supported metro areas.',
    },
    {
      q: 'Which payment methods are accepted?',
      a: 'We operate exclusively with Cash on Delivery (COD). Simply place your order and pay in cash when your package arrives at your doorstep.',
    },
    {
      q: 'What is your return and warranty policy?',
      a: 'Unused items in original packaging qualify for a 30-day return with prepaid shipping labels. Electronics, audio gear, and wearables carry a 2-year hardware warranty.',
    },
    {
      q: 'Can I switch currency and language?',
      a: 'Yes. Use the currency selector (USD, PKR, EUR) and language toggle (English / Urdu with full RTL layout) in the top header at any time.',
    },
    {
      q: 'How do I track or cancel an order?',
      a: 'Visit the Orders page from the account menu to view the 5-step live delivery timeline. Orders in Placed or Packed status can be cancelled with one click.',
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 animate-page-enter">
      <h1 className="font-display font-bold text-3xl mb-2">Frequently Asked Questions</h1>
      <p className="text-sm text-slate-500 mb-8">
        Everything you need to know about ordering, delivery, and returns at Zenova Mart.
      </p>
      <div className="space-y-3">
        {faqs.map((item, idx) => (
          <div
            key={item.q}
            className="rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
              className="w-full px-5 py-4 flex items-center justify-between text-start font-display font-semibold text-sm sm:text-base"
            >
              <span>{item.q}</span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 transition-transform ${openIdx === idx ? 'rotate-180' : ''}`}
              />
            </button>
            {openIdx === idx && (
              <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-[#262636] pt-3">
                {item.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const AboutPage: React.FC = () => {
  const { products, categories, brands } = useStore();
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 animate-page-enter space-y-8">
      <div>
        <h1 className="font-display font-bold text-3xl sm:text-4xl [text-wrap:balance]">
          Curated Everyday Goods Built to Last
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 mt-4 leading-relaxed">
          Zenova Mart brings together independent industrial designers, acoustic engineers, and heritage ateliers under one streamlined marketplace. Every item in our catalog is vetted for material longevity, repairability, and quiet everyday utility.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636]">
          <p className="font-display font-bold text-3xl text-violet-700 dark:text-violet-400 tabular-nums">
            {products.length}+
          </p>
          <p className="text-sm text-slate-500 mt-1">Curated products in stock</p>
        </div>
        <div className="p-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636]">
          <p className="font-display font-bold text-3xl text-orange-600 dark:text-orange-400 tabular-nums">
            {categories.length}
          </p>
          <p className="text-sm text-slate-500 mt-1">Specialized product departments</p>
        </div>
        <div className="p-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636]">
          <p className="font-display font-bold text-3xl text-emerald-600 dark:text-emerald-400 tabular-nums">
            {brands.length}
          </p>
          <p className="text-sm text-slate-500 mt-1">Partner makers worldwide</p>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { settings, submitContactMessage, firebaseUser, signInWithGoogle } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSending(true);
    const ok = await submitContactMessage(name, email, message);
    setSending(false);
    if (ok) {
      setSent(true);
      setName('');
      setEmail('');
      setMessage('');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 animate-page-enter grid grid-cols-1 md:grid-cols-12 gap-8">
      <div className="md:col-span-5 space-y-4">
        <h1 className="font-display font-bold text-3xl">Contact Support</h1>
        <p className="text-sm text-slate-500 leading-relaxed">
          Have a question about an order, bulk procurement, or warranty coverage? Reach our team directly.
        </p>
        <div className="space-y-3 pt-2 text-sm">
          <div className="flex items-center gap-3">
            <Mail className="w-4 h-4 text-violet-600" />
            <span>{settings.contactEmail}</span>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-4 h-4 text-violet-600" />
            <span>{settings.contactPhone}</span>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="w-4 h-4 text-violet-600 mt-1 shrink-0" />
            <span>{settings.contactAddress}</span>
          </div>
        </div>
      </div>

      <div className="md:col-span-7 p-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636]">
        {sent ? (
          <div className="py-8 text-center space-y-3">
            <h2 className="font-display font-semibold text-lg">Inquiry Saved to Firebase</h2>
            <p className="text-sm text-slate-500">We typically respond within 1 business day.</p>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="px-4 py-2 rounded-xl bg-violet-700 text-white text-xs font-semibold"
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {!firebaseUser && (
              <div className="p-3.5 rounded-xl bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800/60 flex items-center justify-between gap-3 text-xs">
                <span className="text-violet-900 dark:text-violet-200">
                  Sign in with Google to save your inquiry in Firebase.
                </span>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="px-3 py-1.5 rounded-lg bg-violet-700 text-white font-semibold shrink-0"
                >
                  Sign in
                </button>
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Your Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Message</label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-sm outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white text-sm font-semibold"
            >
              <Send className="w-4 h-4" />
              <span>{sending ? 'Sending...' : 'Send Message'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const PoliciesPage: React.FC = () => {
  const [tab, setTab] = useState<'shipping' | 'returns' | 'privacy' | 'terms'>('shipping');
  const content = {
    shipping: {
      title: 'Shipping & Fulfillment Policy',
      body: 'Orders over the free-shipping threshold ship free via Standard Ground (3–5 business days). Express Air (1–2 days) and Same-Day metro dispatch are calculated cleanly at checkout. Tracking numbers update in your Orders timeline immediately upon dispatch.',
    },
    returns: {
      title: '30-Day Return & Exchange Policy',
      body: 'Items may be returned in unused condition with original packaging within 30 days of delivery. Exchanges or cash refunds are processed within 3 business days of warehouse inspection.',
    },
    privacy: {
      title: 'Privacy & Local Storage Policy',
      body: 'Zenova Mart stores your shopping cart, wishlist, order history, and preferences locally in your browser without third-party tracking networks. You can export or reset all stored data at any time.',
    },
    terms: {
      title: 'Terms of Service',
      body: 'All prices are displayed in your selected currency using transparent exchange rates. Promotional codes are subject to minimum order thresholds, expiration dates, and per-coupon usage limits.',
    },
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 animate-page-enter space-y-6">
      <h1 className="font-display font-bold text-3xl">Store Policies</h1>
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'shipping', label: 'Shipping' },
            { id: 'returns', label: 'Returns' },
            { id: 'privacy', label: 'Privacy' },
            { id: 'terms', label: 'Terms' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              tab === item.id
                ? 'bg-violet-700 text-white'
                : 'bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="p-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] space-y-3">
        <h2 className="font-display font-semibold text-xl">{content[tab].title}</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{content[tab].body}</p>
      </div>
    </div>
  );
};

export const NotFoundPage: React.FC = () => (
  <div className="max-w-xl mx-auto px-4 py-24 text-center animate-page-enter space-y-4">
    <p className="font-mono-num text-5xl font-bold text-violet-600">404</p>
    <h1 className="font-display font-bold text-2xl">Page not found</h1>
    <p className="text-sm text-slate-500">
      The requested route does not exist on Zenova Mart.
    </p>
    <a
      href="#/home"
      className="inline-block px-5 py-2.5 rounded-xl bg-violet-700 text-white text-sm font-semibold"
    >
      Return Home
    </a>
  </div>
);
