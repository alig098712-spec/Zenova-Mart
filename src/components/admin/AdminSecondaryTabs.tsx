import React, { useEffect, useState } from 'react';
import {
  Ban,
  Check,
  CloudUpload,
  Download,
  Edit3,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../../firebase';
import { BannerSlide, Brand, Category, Coupon, StoreSettings } from '../../types';
import { compressImageToBase64, formatShortDate, uid } from '../../utils/format';

/* ======================== CATEGORIES & BRANDS ======================== */
export const AdminTaxonomyTab: React.FC = () => {
  const { categories, brands, upsertCategory, deleteCategory, upsertBrand, deleteBrand } = useStore();
  const [catName, setCatName] = useState('');
  const [catUr, setCatUr] = useState('');
  const [editCat, setEditCat] = useState<Category | null>(null);

  const [brandName, setBrandName] = useState('');
  const [brandCountry, setBrandCountry] = useState('');
  const [editBrand, setEditBrand] = useState<Brand | null>(null);

  const saveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    upsertCategory({
      id: editCat?.id ?? uid('cat'),
      name: catName.trim(),
      nameUr: catUr.trim() || catName.trim(),
      slug: catName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      icon: editCat?.icon ?? 'laptop',
      accent: editCat?.accent ?? '#6D28D9',
    });
    setCatName('');
    setCatUr('');
    setEditCat(null);
  };

  const saveBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim()) return;
    upsertBrand({
      id: editBrand?.id ?? uid('br'),
      name: brandName.trim(),
      country: brandCountry.trim() || 'Global',
    });
    setBrandName('');
    setBrandCountry('');
    setEditBrand(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Categories */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] space-y-4">
        <h3 className="font-display font-semibold text-base">Categories ({categories.length})</h3>
        <form onSubmit={saveCategory} className="flex flex-wrap gap-2">
          <input
            type="text"
            required
            placeholder="Category name"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            className="flex-1 min-w-[130px] h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-xs outline-none"
          />
          <input
            type="text"
            placeholder="Urdu name (optional)"
            value={catUr}
            onChange={(e) => setCatUr(e.target.value)}
            className="w-36 h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-xs outline-none"
          />
          <button type="submit" className="px-3.5 h-9 rounded-xl bg-violet-700 text-white text-xs font-semibold">
            {editCat ? 'Update' : 'Add'}
          </button>
        </form>
        <div className="divide-y divide-slate-100 dark:divide-[#262636] max-h-80 overflow-y-auto">
          {categories.map((c) => (
            <div key={c.id} className="py-2.5 flex items-center justify-between text-xs">
              <div>
                <span className="font-semibold">{c.name}</span>
                <span className="text-slate-400 ms-2">· {c.nameUr}</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditCat(c);
                    setCatName(c.name);
                    setCatUr(c.nameUr);
                  }}
                  className="p-1.5 text-slate-500 hover:text-violet-600"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteCategory(c.id)}
                  className="p-1.5 text-slate-500 hover:text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] space-y-4">
        <h3 className="font-display font-semibold text-base">Brands ({brands.length})</h3>
        <form onSubmit={saveBrand} className="flex flex-wrap gap-2">
          <input
            type="text"
            required
            placeholder="Brand name"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            className="flex-1 min-w-[130px] h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-xs outline-none"
          />
          <input
            type="text"
            placeholder="Country"
            value={brandCountry}
            onChange={(e) => setBrandCountry(e.target.value)}
            className="w-32 h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-xs outline-none"
          />
          <button type="submit" className="px-3.5 h-9 rounded-xl bg-violet-700 text-white text-xs font-semibold">
            {editBrand ? 'Update' : 'Add'}
          </button>
        </form>
        <div className="divide-y divide-slate-100 dark:divide-[#262636] max-h-80 overflow-y-auto">
          {brands.map((b) => (
            <div key={b.id} className="py-2.5 flex items-center justify-between text-xs">
              <div>
                <span className="font-semibold">{b.name}</span>
                <span className="text-slate-400 ms-2">· {b.country}</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditBrand(b);
                    setBrandName(b.name);
                    setBrandCountry(b.country);
                  }}
                  className="p-1.5 text-slate-500 hover:text-violet-600"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteBrand(b.id)}
                  className="p-1.5 text-slate-500 hover:text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ======================== CUSTOMERS ======================== */
export const AdminCustomersTab: React.FC = () => {
  const { users, orders, toggleBlockUser, deleteUser, formatPrice } = useStore();

  return (
    <div className="rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-slate-200 dark:border-[#262636] text-slate-500">
          <tr>
            <th className="p-3">Customer</th>
            <th className="p-3">Joined</th>
            <th className="p-3 text-right">Orders</th>
            <th className="p-3 text-right">Total Spend</th>
            <th className="p-3">Status</th>
            <th className="p-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-[#262636]">
          {users.map((u) => {
            const uOrders = orders.filter((o) => o.userId === u.id || o.customerEmail.toLowerCase() === u.email.toLowerCase());
            const spend = uOrders.reduce((s, o) => s + (o.status !== 'Cancelled' ? o.total : 0), 0);
            return (
              <tr key={u.id} className="hover:bg-slate-50/60 dark:hover:bg-white/5">
                <td className="p-3">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">{u.name}</p>
                  <p className="text-[11px] text-slate-400">{u.email}</p>
                </td>
                <td className="p-3 text-slate-500">{formatShortDate(u.createdAt)}</td>
                <td className="p-3 text-right font-mono-num">{uOrders.length}</td>
                <td className="p-3 text-right font-mono-num font-semibold">{formatPrice(spend)}</td>
                <td className="p-3">
                  <span className={u.blocked ? 'text-rose-600 font-semibold' : 'text-emerald-600 dark:text-emerald-400 font-medium'}>
                    {u.blocked ? 'Blocked' : 'Active'}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleBlockUser(u.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#262636] hover:bg-slate-100 dark:hover:bg-white/10"
                    >
                      {u.blocked ? <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> : <Ban className="w-3.5 h-3.5 text-amber-600" />}
                      <span>{u.blocked ? 'Unblock' : 'Block'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteUser(u.id)}
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      aria-label="Delete customer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

/* ======================== COUPONS ======================== */
export const AdminCouponsTab: React.FC = () => {
  const { coupons, upsertCoupon, deleteCoupon, formatPrice } = useStore();
  const [code, setCode] = useState('');
  const [type, setType] = useState<'percent' | 'fixed'>('percent');
  const [value, setValue] = useState(15);
  const [minOrder, setMinOrder] = useState(25);
  const [maxUses, setMaxUses] = useState(100);
  const [expiresAt, setExpiresAt] = useState('2027-12-31');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    upsertCoupon({
      id: uid('cp'),
      code: code.trim().toUpperCase(),
      type,
      value: Number(value),
      minOrder: Number(minOrder),
      maxUses: Number(maxUses),
      usedCount: 0,
      expiresAt,
      active: true,
    });
    setCode('');
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="p-5 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] grid grid-cols-2 sm:grid-cols-6 gap-3 items-end">
        <div>
          <label className="block text-[11px] text-slate-500 mb-1">Code</label>
          <input
            type="text"
            required
            placeholder="SAVE20"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-xs uppercase outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] text-slate-500 mb-1">Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as 'percent' | 'fixed')}
            className="w-full h-9 px-2 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-xs outline-none"
          >
            <option value="percent">Percent %</option>
            <option value="fixed">Fixed USD</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] text-slate-500 mb-1">Value</label>
          <input
            type="number"
            min="1"
            value={value}
            onChange={(e) => setValue(Number(e.target.value))}
            className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-xs font-mono-num outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] text-slate-500 mb-1">Min Order</label>
          <input
            type="number"
            min="0"
            value={minOrder}
            onChange={(e) => setMinOrder(Number(e.target.value))}
            className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-xs font-mono-num outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] text-slate-500 mb-1">Expiry</label>
          <input
            type="date"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
            className="w-full h-9 px-2 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-xs outline-none"
          />
        </div>
        <button type="submit" className="h-9 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1">
          <Plus className="w-3.5 h-3.5" /> Add
        </button>
      </form>

      <div className="rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 dark:border-[#262636] text-slate-500">
            <tr>
              <th className="p-3">Code</th>
              <th className="p-3">Discount</th>
              <th className="p-3">Min Order</th>
              <th className="p-3">Usage</th>
              <th className="p-3">Expires</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-[#262636]">
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="p-3 font-mono-num font-bold">{c.code}</td>
                <td className="p-3 font-mono-num">{c.type === 'percent' ? `${c.value}%` : formatPrice(c.value)}</td>
                <td className="p-3 font-mono-num">{formatPrice(c.minOrder)}</td>
                <td className="p-3 font-mono-num">{c.usedCount} / {c.maxUses}</td>
                <td className="p-3 text-slate-500">{c.expiresAt}</td>
                <td className="p-3">
                  <button
                    type="button"
                    onClick={() => upsertCoupon({ ...c, active: !c.active })}
                    className={`font-semibold ${c.active ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}
                  >
                    {c.active ? 'Active' : 'Paused'}
                  </button>
                </td>
                <td className="p-3 text-right">
                  <button
                    type="button"
                    onClick={() => deleteCoupon(c.id)}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ======================== BANNERS & CMS ======================== */
export const AdminCmsTab: React.FC = () => {
  const { banners, upsertBanner, deleteBanner, settings, updateSettings, pushToast } = useStore();

  // Top Banner & Announcement Bar state
  const [announcementDraft, setAnnouncementDraft] = useState(settings.announcementText);
  const [showAnnouncementDraft, setShowAnnouncementDraft] = useState(settings.showAnnouncement);
  const [topBannerImgDraft, setTopBannerImgDraft] = useState(settings.topBannerImage ?? '');
  const [topBannerHashDraft, setTopBannerHashDraft] = useState(settings.topBannerHash ?? '#/shop');
  const [flashEndDraft, setFlashEndDraft] = useState(settings.flashSaleEndAt);
  const [savingTopBar, setSavingTopBar] = useState(false);

  // Hero & Side Banner form state
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [placement, setPlacement] = useState<'hero' | 'side'>('hero');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [ctaLabel, setCtaLabel] = useState('Shop Collection');
  const [ctaHash, setCtaHash] = useState('#/shop');
  const [bannerImg, setBannerImg] = useState('');
  const [gradientFrom, setGradientFrom] = useState('#4C1D95');
  const [gradientTo, setGradientTo] = useState('#EA580C');
  const [bannerActive, setBannerActive] = useState(true);
  const [savingBanner, setSavingBanner] = useState(false);

  useEffect(() => {
    setAnnouncementDraft(settings.announcementText);
    setShowAnnouncementDraft(settings.showAnnouncement);
    setTopBannerImgDraft(settings.topBannerImage ?? '');
    setTopBannerHashDraft(settings.topBannerHash ?? '#/shop');
    setFlashEndDraft(settings.flashSaleEndAt);
  }, [
    settings.announcementText,
    settings.showAnnouncement,
    settings.topBannerImage,
    settings.topBannerHash,
    settings.flashSaleEndAt,
  ]);

  const resetBannerForm = () => {
    setEditingBannerId(null);
    setPlacement('hero');
    setTitle('');
    setSubtitle('');
    setCtaLabel('Shop Collection');
    setCtaHash('#/shop');
    setBannerImg('');
    setGradientFrom('#4C1D95');
    setGradientTo('#EA580C');
    setBannerActive(true);
  };

  const loadBannerForEdit = (b: BannerSlide) => {
    setEditingBannerId(b.id);
    setPlacement(b.placement === 'side' ? 'side' : 'hero');
    setTitle(b.title);
    setSubtitle(b.subtitle);
    setCtaLabel(b.ctaLabel);
    setCtaHash(b.ctaHash || '#/shop');
    setBannerImg(b.image ?? '');
    setGradientFrom(b.gradientFrom || '#4C1D95');
    setGradientTo(b.gradientTo || '#EA580C');
    setBannerActive(b.active);
  };

  const handleTopBannerImgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const b64 = await compressImageToBase64(file, 960, 120000);
      setTopBannerImgDraft(b64);
      pushToast('Top banner image ready — click Save Top Banner Settings to publish.');
    } catch {
      pushToast('Could not process top banner image.', 'error');
    }
    e.target.value = '';
  };

  const handleSaveBar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (topBannerImgDraft.trim().length > 150000) {
      pushToast('Top banner image is too large (max ~140KB).', 'error');
      return;
    }
    setSavingTopBar(true);
    await updateSettings({
      ...settings,
      announcementText: announcementDraft,
      showAnnouncement: showAnnouncementDraft,
      topBannerImage: topBannerImgDraft.trim() || undefined,
      topBannerHash: topBannerHashDraft.trim() || '#/shop',
      flashSaleEndAt: flashEndDraft,
    });
    setSavingTopBar(false);
  };

  const handleBannerImgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const b64 = await compressImageToBase64(file, 900, 140000);
      setBannerImg(b64);
      pushToast('Banner image ready');
    } catch {
      pushToast('Could not process banner image.', 'error');
    }
    e.target.value = '';
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (bannerImg.trim().length > 150000) {
      pushToast('Banner image exceeds size limit (~140KB). Upload a smaller file.', 'error');
      return;
    }
    setSavingBanner(true);
    const slide: BannerSlide = {
      id: editingBannerId ?? uid('ban'),
      title: title.trim(),
      subtitle: subtitle.trim(),
      ctaLabel: ctaLabel.trim() || 'Shop Now',
      ctaHash: ctaHash.trim() || '#/shop',
      image: bannerImg.trim() || undefined,
      gradientFrom: gradientFrom || '#4C1D95',
      gradientTo: gradientTo || '#EA580C',
      placement,
      active: bannerActive,
    };
    await upsertBanner(slide);
    setSavingBanner(false);
    resetBannerForm();
  };

  const heroList = banners.filter((b) => b.placement !== 'side');
  const sideList = banners.filter((b) => b.placement === 'side');

  return (
    <div className="space-y-6">
      {/* 1. Top Promotional Banner & Announcement Bar */}
      <form
        onSubmit={handleSaveBar}
        className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-semibold text-base">Top Banner Image &amp; Announcement Bar</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Customize the announcement strip and optional wide top promotional banner above the homepage hero.
            </p>
          </div>
          <button
            type="submit"
            disabled={savingTopBar}
            className="px-4 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            {savingTopBar ? 'Saving...' : 'Save Top Banner Settings'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block text-slate-500 mb-1">Announcement / Banner Text</label>
            <input
              type="text"
              value={announcementDraft}
              onChange={(e) => setAnnouncementDraft(e.target.value)}
              placeholder="Free Cash on Delivery nationwide..."
              className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] outline-none focus:border-violet-500"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">Top Banner Click Link</label>
            <input
              type="text"
              value={topBannerHashDraft}
              onChange={(e) => setTopBannerHashDraft(e.target.value)}
              placeholder="#/shop"
              className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] outline-none focus:border-violet-500"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">Flash Sale End Time</label>
            <input
              type="datetime-local"
              value={flashEndDraft.slice(0, 16)}
              onChange={(e) => setFlashEndDraft(new Date(e.target.value).toISOString())}
              className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] outline-none focus:border-violet-500"
            />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100">Top Promotional Banner Image (Optional)</p>
              <p className="text-[11px] text-slate-500">
                Upload a wide landscape image (PNG, JPG, WebP) to display across the top announcement strip &amp; homepage top banner.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl bg-violet-700 hover:bg-violet-800 text-white font-semibold cursor-pointer whitespace-nowrap shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>{topBannerImgDraft ? 'Change Image' : 'Upload Top Image'}</span>
                <input type="file" accept="image/*" onChange={handleTopBannerImgUpload} className="hidden" />
              </label>
              {topBannerImgDraft && (
                <button
                  type="button"
                  onClick={() => setTopBannerImgDraft('')}
                  className="inline-flex items-center gap-1 px-3 h-9 rounded-xl border border-slate-200 dark:border-[#262636] text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 font-semibold whitespace-nowrap shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              )}
            </div>
          </div>

          <input
            type="text"
            value={topBannerImgDraft.startsWith('data:') ? '' : topBannerImgDraft}
            onChange={(e) => setTopBannerImgDraft(e.target.value)}
            placeholder="Or paste top banner image URL (https://...)"
            className="w-full h-9 px-3 rounded-xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] outline-none focus:border-violet-500"
          />

          {topBannerImgDraft && (
            <div className="relative h-20 rounded-xl overflow-hidden border border-slate-200 dark:border-[#262636] bg-slate-900">
              <img src={topBannerImgDraft} alt="Top banner preview" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent flex items-center px-5">
                <span className="text-white font-semibold truncate">{announcementDraft || settings.storeName}</span>
              </div>
            </div>
          )}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={showAnnouncementDraft}
            onChange={(e) => setShowAnnouncementDraft(e.target.checked)}
          />
          <span>Display top announcement bar across the storefront</span>
        </label>
      </form>

      {/* 2. Hero Carousel & Side Scrollable Banners Editor */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-semibold text-base">
              {editingBannerId ? 'Edit Homepage Banner' : 'Homepage Hero & Side Scrollable Banners'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Edit headlines, button text, links, and upload custom images for the main hero slider ({heroList.length}) and side scrollable banners ({sideList.length}).
            </p>
          </div>
          {editingBannerId && (
            <button
              type="button"
              onClick={resetBannerForm}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-[#262636] text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSaveBanner} className="p-4 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] space-y-3.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-slate-500 mb-1">Placement</label>
              <select
                value={placement}
                onChange={(e) => setPlacement(e.target.value === 'side' ? 'side' : 'hero')}
                className="w-full h-9 px-2.5 rounded-xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] outline-none focus:border-violet-500 font-medium"
              >
                <option value="hero">Main Hero Carousel</option>
                <option value="side">Side Scrollable Banner</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-slate-500 mb-1">Banner Headline *</label>
              <input
                type="text"
                required
                placeholder="e.g. Flash Deals Up to 60% Off"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-9 px-3 rounded-xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="block text-slate-500 mb-1">Button Text</label>
              <input
                type="text"
                placeholder="Shop Collection"
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                className="w-full h-9 px-3 rounded-xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-6">
              <label className="block text-slate-500 mb-1">Subtitle / Promo Text</label>
              <input
                type="text"
                placeholder="Short promo text displayed on the banner"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full h-9 px-3 rounded-xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] outline-none focus:border-violet-500"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-slate-500 mb-1">Target Link</label>
              <input
                type="text"
                placeholder="#/shop or #/shop?filter=flash"
                value={ctaHash}
                onChange={(e) => setCtaHash(e.target.value)}
                className="w-full h-9 px-3 rounded-xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] outline-none focus:border-violet-500"
              />
            </div>
            <div className="sm:col-span-2 flex items-end gap-2">
              <div className="flex-1">
                <label className="block text-slate-500 mb-1">Colors</label>
                <div className="flex items-center gap-1.5 h-9 px-2 rounded-xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636]">
                  <input
                    type="color"
                    value={gradientFrom}
                    onChange={(e) => setGradientFrom(e.target.value)}
                    aria-label="Gradient start color"
                    className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                  />
                  <input
                    type="color"
                    value={gradientTo}
                    onChange={(e) => setGradientTo(e.target.value)}
                    aria-label="Gradient end color"
                    className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl border border-dashed border-violet-500 text-violet-700 dark:text-violet-300 font-semibold cursor-pointer bg-white dark:bg-[#14141D] whitespace-nowrap shrink-0">
              <Upload className="w-3.5 h-3.5" />
              <span>{bannerImg ? 'Change Image' : 'Upload Image'}</span>
              <input type="file" accept="image/*" onChange={handleBannerImgUpload} className="hidden" />
            </label>
            <input
              type="text"
              placeholder="Or paste image URL (optional)"
              value={bannerImg.startsWith('data:') ? '' : bannerImg}
              onChange={(e) => setBannerImg(e.target.value)}
              className="flex-1 min-w-[200px] h-9 px-3 rounded-xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] outline-none focus:border-violet-500"
            />
            {bannerImg && (
              <button
                type="button"
                onClick={() => setBannerImg('')}
                className="inline-flex items-center gap-1 px-3 h-9 rounded-xl border border-slate-200 dark:border-[#262636] text-rose-600 font-semibold bg-white dark:bg-[#14141D]"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear Image</span>
              </button>
            )}
            <button
              type="submit"
              disabled={savingBanner}
              className="px-4 h-9 rounded-xl bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white font-semibold whitespace-nowrap shrink-0"
            >
              {savingBanner ? 'Saving...' : editingBannerId ? 'Update Banner' : 'Add Banner'}
            </button>
          </div>

          {(title || bannerImg) && (
            <div
              className="relative h-28 rounded-xl overflow-hidden border border-slate-200 dark:border-[#262636]"
              style={{ background: `linear-gradient(125deg, ${gradientFrom}, ${gradientTo})` }}
            >
              {bannerImg && <img src={bannerImg} alt="Banner preview" className="w-full h-full object-cover" />}
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent flex items-center px-5">
                <div className="text-white space-y-0.5 max-w-md">
                  <p className="text-[10px] uppercase tracking-wider text-white/70 font-semibold">
                    {placement === 'side' ? 'Side Scrollable Preview' : 'Hero Slide Preview'}
                  </p>
                  <p className="font-display font-bold text-sm truncate">{title || 'Banner Headline'}</p>
                  {subtitle && <p className="text-[11px] text-white/80 truncate">{subtitle}</p>}
                </div>
              </div>
            </div>
          )}
        </form>

        {/* Existing Banners List */}
        <div className="divide-y divide-slate-100 dark:divide-[#262636]">
          {banners.map((b) => {
            const isSide = b.placement === 'side';
            const isEditingThis = editingBannerId === b.id;
            return (
              <div
                key={b.id}
                className={`py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs ${
                  isEditingThis ? 'bg-violet-50/50 dark:bg-violet-950/15 -mx-3 px-3 rounded-xl' : ''
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div
                    className="w-16 h-10 rounded-lg overflow-hidden shrink-0 border border-slate-200 dark:border-[#262636] flex items-center justify-center"
                    style={{ background: `linear-gradient(135deg, ${b.gradientFrom}, ${b.gradientTo})` }}
                  >
                    {b.image ? (
                      <img src={b.image} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-4 h-4 text-white/70" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-slate-900 dark:text-slate-100">{b.title}</span>
                      <span className={`text-[11px] font-semibold ${isSide ? 'text-orange-600 dark:text-orange-400' : 'text-violet-700 dark:text-violet-400'}`}>
                        {isSide ? 'Side Scrollable' : 'Hero Carousel'}
                      </span>
                    </div>
                    <p className="text-slate-500 truncate">
                      {b.subtitle || 'No subtitle'} · <span className="font-mono-num text-[11px]">{b.ctaLabel} → {b.ctaHash}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => loadBannerForEdit(b)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#262636] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void upsertBanner({ ...b, active: !b.active })}
                    className={`px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#262636] font-semibold ${
                      b.active ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                    }`}
                  >
                    {b.active ? 'Visible' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteBanner(b.id)}
                    aria-label="Delete banner"
                    className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ======================== REVIEWS MODERATION ======================== */
export const AdminReviewsTab: React.FC = () => {
  const { reviews, products, questions, approveReview, deleteReview, answerQuestion } = useStore();
  const [replyMap, setReplyMap] = useState<Record<string, string>>({});

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] space-y-4">
        <h3 className="font-display font-semibold text-base">Customer Reviews ({reviews.length})</h3>
        <div className="divide-y divide-slate-100 dark:divide-[#262636]">
          {reviews.map((r) => {
            const prod = products.find((p) => p.id === r.productId);
            return (
              <div key={r.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{r.authorName}</span>
                    <span className="text-slate-400">on {prod?.title ?? r.productId}</span>
                    <span className="inline-flex items-center gap-0.5 text-amber-500 font-semibold">
                      <Star className="w-3 h-3 fill-current" /> {r.rating}
                    </span>
                  </div>
                  <p className="font-medium text-slate-900 dark:text-slate-100">{r.title}</p>
                  <p className="text-slate-500">{r.comment}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => approveReview(r.id, !r.approved)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#262636] font-semibold ${
                      r.approved ? 'text-emerald-600' : 'text-amber-600'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{r.approved ? 'Approved' : 'Approve'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteReview(r.id)}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] space-y-4">
        <h3 className="font-display font-semibold text-base">Product Questions ({questions.length})</h3>
        <div className="divide-y divide-slate-100 dark:divide-[#262636]">
          {questions.map((q) => (
            <div key={q.id} className="py-3 space-y-2 text-xs">
              <p className="font-semibold">{q.question} <span className="text-slate-400 font-normal">· {q.authorName}</span></p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={replyMap[q.id] ?? q.answer ?? ''}
                  onChange={(e) => setReplyMap({ ...replyMap, [q.id]: e.target.value })}
                  placeholder="Write official answer..."
                  className="flex-1 h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] outline-none"
                />
                <button
                  type="button"
                  onClick={() => answerQuestion(q.id, replyMap[q.id] ?? q.answer ?? '')}
                  className="px-4 h-9 rounded-xl bg-violet-700 text-white font-semibold"
                >
                  Save Answer
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ======================== SETTINGS & BACKUP ======================== */
export const AdminSettingsTab: React.FC = () => {
  const {
    settings,
    updateSettings,
    syncStarterCatalogToFirebase,
    exportFullBackup,
    resetDemoData,
    pushToast,
  } = useStore();
  const [form, setForm] = useState<StoreSettings>(settings);
  const [syncingStarter, setSyncingStarter] = useState(false);
  const [savingLogo, setSavingLogo] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.customLogo && form.customLogo.trim().length > 150000) {
      pushToast('Custom Logo image is too large (max ~140KB).', 'error');
      return;
    }
    await updateSettings({
      ...form,
      customLogo: form.customLogo?.trim() || undefined,
    });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSavingLogo(true);
    try {
      const b64 = await compressImageToBase64(file, 320, 140000);
      const next = { ...form, customLogo: b64 };
      setForm(next);
      await updateSettings(next);
    } catch {
      pushToast('Could not process logo image.', 'error');
    } finally {
      setSavingLogo(false);
      e.target.value = '';
    }
  };

  const handleRestoreDefaultLogo = async () => {
    const next = { ...form, customLogo: undefined };
    setForm(next);
    await updateSettings(next);
  };

  const handleDownloadBackup = () => {
    const json = exportFullBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zenova-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Downloaded full JSON backup');
  };

  const handleSyncStarter = async () => {
    setSyncingStarter(true);
    await syncStarterCatalogToFirebase();
    setSyncingStarter(false);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="p-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] space-y-5 text-xs">
        <h3 className="font-display font-semibold text-base">Website Logo &amp; Storefront Settings</h3>

        {/* Website Logo Upload & Live Preview */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-16 h-12 rounded-xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] flex items-center justify-center p-1.5 overflow-hidden">
              {form.customLogo ? (
                <img src={form.customLogo} alt="Store Logo" className="max-h-full max-w-full object-contain" />
              ) : (
                <span className="text-[11px] font-semibold text-slate-400">Default</span>
              )}
            </div>
            <div>
              <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">Website Logo</p>
              <p className="text-[11px] text-slate-500">
                Upload your own PNG, JPG, or WebP logo directly — saves immediately to Firebase.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 text-white font-semibold cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>{savingLogo ? 'Uploading...' : 'Upload Logo'}</span>
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
            </label>
            {form.customLogo && (
              <button
                type="button"
                onClick={() => void handleRestoreDefaultLogo()}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-[#262636] text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 font-semibold"
              >
                Remove Logo
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-slate-500 mb-1">Store Name</label>
            <input
              type="text"
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] outline-none"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">Support Email</label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] outline-none"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">Support Phone</label>
            <input
              type="text"
              value={form.contactPhone}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] outline-none"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">WhatsApp Order Number</label>
            <input
              type="text"
              value={form.whatsappNumber ?? '03367887262'}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              placeholder="03367887262"
              className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] font-mono-num outline-none"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">PKR per 1 USD</label>
            <input
              type="number"
              step="0.1"
              value={form.currencyRates.PKR}
              onChange={(e) =>
                setForm({
                  ...form,
                  currencyRates: { ...form.currencyRates, PKR: Number(e.target.value) },
                })
              }
              className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] font-mono-num outline-none"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">EUR per 1 USD</label>
            <input
              type="number"
              step="0.01"
              value={form.currencyRates.EUR}
              onChange={(e) =>
                setForm({
                  ...form,
                  currencyRates: { ...form.currencyRates, EUR: Number(e.target.value) },
                })
              }
              className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] font-mono-num outline-none"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">Tax %</label>
            <input
              type="number"
              step="0.5"
              value={form.taxPercent}
              onChange={(e) => setForm({ ...form, taxPercent: Number(e.target.value) })}
              className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] font-mono-num outline-none"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">Free Shipping Threshold ($)</label>
            <input
              type="number"
              value={form.freeShippingThreshold}
              onChange={(e) => setForm({ ...form, freeShippingThreshold: Number(e.target.value) })}
              className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] font-mono-num outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-slate-500 mb-1">Or Paste Custom Logo URL (Optional)</label>
            <input
              type="text"
              value={form.customLogo?.startsWith('data:') ? '' : (form.customLogo ?? '')}
              onChange={(e) => setForm({ ...form, customLogo: e.target.value || undefined })}
              placeholder="https://... (or use Upload Logo button above)"
              className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] outline-none"
            />
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-violet-50/70 dark:bg-violet-950/25 border border-violet-200/70 dark:border-violet-900/50 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <ShieldCheck className="w-4 h-4 text-violet-600 shrink-0" />
            <span>
              Primary Admin: <strong className="font-mono-num">{BOOTSTRAPPED_ADMIN_EMAIL}</strong> · Orders: <strong>WhatsApp ({form.whatsappNumber || '03367887262'}) + Cash on Delivery</strong>
            </span>
          </div>
          <span className="text-[11px] text-slate-500">Enforced by Firestore Security Rules</span>
        </div>

        <button type="submit" className="px-5 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 text-white font-semibold">
          Save Settings to Firebase
        </button>
      </form>

      <div className="p-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-semibold text-base">Firebase Cloud Sync &amp; Backup</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Push flagship starter products into your Firestore database, download a JSON snapshot, or restore store defaults.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={syncingStarter}
            onClick={handleSyncStarter}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white text-xs font-semibold"
          >
            <CloudUpload className="w-3.5 h-3.5" />
            <span>{syncingStarter ? 'Syncing...' : 'Sync Starter Products to Firebase'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-[#262636] text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Backup JSON</span>
          </button>
          <button
            type="button"
            onClick={() => void resetDemoData()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Store Defaults</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/* ======================== ADMINS & TEAM ACCESS ======================== */
export const AdminAdminsTab: React.FC = () => {
  const {
    firebaseUser,
    adminMembers,
    adminInvites,
    inviteAdminByEmail,
    revokeAdminInvite,
    removeAdminMember,
  } = useStore();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await inviteAdminByEmail(email, name);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Could not add admin.');
      return;
    }
    setEmail('');
    setName('');
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleInvite}
        className="p-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] space-y-4 text-xs"
      >
        <div>
          <h3 className="font-display font-semibold text-base">Add Another Admin (Gmail &amp; Password Access)</h3>
          <p className="text-slate-500 mt-1 leading-relaxed">
            Grant full Admin Panel access to a team member&apos;s Gmail. Once added here, they open the Admin Panel at the bottom footer, choose{' '}
            <strong>Activate Invited Admin</strong> (or <strong>Sign In</strong> with their Gmail &amp; password), verify their email, and their account activates automatically.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-5">
            <label className="block text-slate-500 mb-1">Admin Gmail Address *</label>
            <input
              type="email"
              required
              placeholder="teammate@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] outline-none focus:border-violet-500"
            />
          </div>
          <div className="sm:col-span-4">
            <label className="block text-slate-500 mb-1">Full Name</label>
            <input
              type="text"
              placeholder="Manager / Partner Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] outline-none focus:border-violet-500"
            />
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-10 px-4 rounded-xl bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <UserPlus className="w-4 h-4" />
              <span>{submitting ? 'Granting...' : 'Make Admin'}</span>
            </button>
          </div>
        </div>

        {error && (
          <p className="text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/30 p-2.5 rounded-lg">{error}</p>
        )}
      </form>

      {/* Active Admin Accounts */}
      <div className="rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] overflow-x-auto">
        <div className="p-4 border-b border-slate-100 dark:border-[#262636]">
          <h3 className="font-display font-semibold text-base">Active Admins ({adminMembers.length})</h3>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 dark:border-[#262636] text-slate-500">
            <tr>
              <th className="p-3">Admin</th>
              <th className="p-3">Role</th>
              <th className="p-3">Added By</th>
              <th className="p-3">Activated</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-[#262636]">
            {adminMembers.map((m) => {
              const isSelf = firebaseUser?.uid === m.uid;
              const isPrimary = m.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
              return (
                <tr key={m.uid}>
                  <td className="p-3">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      {m.name} {isSelf && <span className="text-violet-600 dark:text-violet-400">(You)</span>}
                    </p>
                    <p className="text-[11px] text-slate-400 font-mono-num">{m.email}</p>
                  </td>
                  <td className="p-3 font-medium">
                    {isPrimary ? 'Primary Owner' : 'Admin'}
                  </td>
                  <td className="p-3 text-slate-500">{m.addedBy || 'System'}</td>
                  <td className="p-3 text-slate-500">{formatShortDate(m.createdAt)}</td>
                  <td className="p-3 text-right">
                    {!isSelf && !isPrimary ? (
                      <button
                        type="button"
                        onClick={() => void removeAdminMember(m.uid)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-semibold"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400">Protected</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {adminMembers.length === 0 && (
              <tr>
                <td colSpan={5} className="p-6 text-center text-slate-400">
                  No additional admin accounts activated yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Authorized / Pending Admin Invites */}
      <div className="rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] overflow-x-auto">
        <div className="p-4 border-b border-slate-100 dark:border-[#262636]">
          <h3 className="font-display font-semibold text-base">Invited Admin Emails ({adminInvites.length})</h3>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 dark:border-[#262636] text-slate-500">
            <tr>
              <th className="p-3">Gmail</th>
              <th className="p-3">Name</th>
              <th className="p-3">Invited By</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-[#262636]">
            {adminInvites.map((inv) => {
              const claimed = adminMembers.some(
                (m) => m.email.toLowerCase() === inv.email.toLowerCase()
              );
              return (
                <tr key={inv.id}>
                  <td className="p-3 font-mono-num font-semibold">{inv.email}</td>
                  <td className="p-3">{inv.name}</td>
                  <td className="p-3 text-slate-500">{inv.invitedBy}</td>
                  <td className="p-3">
                    <span className={claimed ? 'text-emerald-600 font-semibold' : 'text-amber-600 font-semibold'}>
                      {claimed ? 'Activated' : 'Awaiting Sign-In'}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <button
                      type="button"
                      onClick={() => void revokeAdminInvite(inv.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Revoke</span>
                    </button>
                  </td>
                </tr>
              );
            })}
            {adminInvites.length === 0 && (
              <tr>
                <td colSpan={5} className="p-6 text-center text-slate-400">
                  No invited admin emails yet. Use the form above to grant admin access to any Gmail.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
