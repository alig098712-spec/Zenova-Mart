import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from './BrandLogo';
import { useTranslator } from '../i18n';

export const Footer: React.FC = () => {
  const { settings, subscribeNewsletter, language } = useStore();
  const t = useTranslator(language);
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const ok = await subscribeNewsletter(email);
    setSubmitting(false);
    if (ok) {
      setEmail('');
    }
  };

  return (
    <footer className="mt-20 border-t border-slate-200 dark:border-[#262636] bg-white dark:bg-[#101017] text-slate-700 dark:text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-4 space-y-4">
          <BrandLogo />
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm">
            Curated consumer technology, architectural homeware, and everyday essentials designed with enduring materials.
          </p>
          <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
            <p>{settings.contactEmail}</p>
            <p>{settings.contactPhone}</p>
            <p>{settings.contactAddress}</p>
          </div>
        </div>

        <div className="md:col-span-2 space-y-3">
          <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
            Shop
          </h3>
          <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
            <li><a href="#/shop" className="hover:text-violet-600 transition-colors">{t('allProducts')}</a></li>
            <li><a href="#/shop?filter=flash" className="hover:text-violet-600 transition-colors">{t('deals')}</a></li>
            <li><a href="#/shop?sort=newest" className="hover:text-violet-600 transition-colors">{t('newArrivalsTitle')}</a></li>
            <li><a href="#/shop?filter=under10" className="hover:text-violet-600 transition-colors">{t('under10Title')}</a></li>
          </ul>
        </div>

        <div className="md:col-span-2 space-y-3">
          <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
            Support
          </h3>
          <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
            <li><a href="#/orders" className="hover:text-violet-600 transition-colors">{t('orders')}</a></li>
            <li><a href="#/faq" className="hover:text-violet-600 transition-colors">{t('faq')}</a></li>
            <li><a href="#/about" className="hover:text-violet-600 transition-colors">{t('about')}</a></li>
            <li><a href="#/contact" className="hover:text-violet-600 transition-colors">{t('contact')}</a></li>
            <li><a href="#/policies" className="hover:text-violet-600 transition-colors">{t('policies')}</a></li>
          </ul>
        </div>

        <div className="md:col-span-4 space-y-3">
          <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
            {t('newsletterTitle')}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t('newsletterSub')}
          </p>
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              aria-label="Newsletter email"
              className="flex-1 h-10 px-3.5 rounded-xl bg-slate-100 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-violet-500"
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 h-10 rounded-xl bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <span>{submitting ? '...' : t('subscribe')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-slate-200 dark:border-[#262636]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} {settings.storeName}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <a href="#/policies" className="hover:text-slate-900 dark:hover:text-slate-200">Privacy &amp; Terms</a>
            <span aria-hidden="true">·</span>
            <a
              href="#/admin"
              className="hover:text-violet-600 dark:hover:text-violet-400 font-semibold whitespace-nowrap"
            >
              Admin Panel
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
