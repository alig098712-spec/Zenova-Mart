import React, { useMemo, useState } from 'react';
import { Download, Edit3, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ArtworkKind, Product } from '../../types';
import { ProductVisual } from '../ProductVisual';
import { PRODUCT_STUDIO_IMAGES } from '../../data/seed';
import { compressImageToBase64, escapeCsvCell, parseCsvRows, uid } from '../../utils/format';

const ARTWORK_OPTIONS: ArtworkKind[] = [
  'headphones', 'earbuds', 'speaker', 'watch', 'laptop', 'keyboard', 'camera',
  'charger', 'phone', 'lamp', 'chair', 'vase', 'coffee', 'blender', 'pan', 'appliance',
  'dress', 'shirt', 'jacket', 'hoodie', 'sunglasses', 'sneakers', 'boots', 'heels', 'ring',
  'serum', 'perfume', 'cream', 'dumbbell', 'yogamat', 'backpack', 'luggage', 'notebook',
  'deskmat', 'wrench', 'gamepad', 'car', 'paw', 'leaf', 'guitar', 'baby', 'scissors',
  'shield', 'heart',
];

export const AdminProductsTab: React.FC = () => {
  const {
    products,
    categories,
    brands,
    upsertProduct,
    deleteProducts,
    importProductsBulk,
    formatPrice,
    pushToast,
  } = useStore();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editing, setEditing] = useState<Product | null>(null);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [newVarColor, setNewVarColor] = useState('');
  const [newVarHex, setNewVarHex] = useState('#6D28D9');
  const [newVarSize, setNewVarSize] = useState('Standard');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter && p.categoryId !== catFilter) return false;
      if (q && !p.title.toLowerCase().includes(q) && !p.id.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, search, catFilter]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const openNewModal = () => {
    setEditing({
      id: uid('zm_prod'),
      title: '',
      slug: '',
      description: '',
      specs: { Material: 'Standard', Warranty: '1 Year' },
      categoryId: categories[0]?.id || 'cat_elec',
      brandId: brands[0]?.id || 'br_aether',
      price: 49.0,
      compareAtPrice: undefined,
      discountPercent: undefined,
      stock: 25,
      rating: 4.8,
      reviewCount: 0,
      images: [],
      artworkKind: 'headphones',
      artworkAccent: '#6D28D9',
      variants: [
        {
          id: uid('v'),
          colorName: 'Standard',
          colorHex: '#6D28D9',
          size: 'Standard',
          priceDelta: 0,
          stock: 25,
          sku: `ZM-${Math.floor(1000 + Math.random() * 9000)}`,
        },
      ],
      tags: [],
      featured: false,
      flashSale: false,
      trending: false,
      newArrival: true,
      bestSeller: false,
      freeShipping: true,
      createdAt: new Date().toISOString(),
    });
  };

  const handleExportCsv = () => {
    const headers = ['id', 'title', 'categoryId', 'brandId', 'price', 'compareAtPrice', 'stock', 'featured', 'flashSale'];
    const lines = [
      headers.join(','),
      ...products.map((p) =>
        [
          escapeCsvCell(p.id),
          escapeCsvCell(p.title),
          escapeCsvCell(p.categoryId),
          escapeCsvCell(p.brandId),
          escapeCsvCell(p.price),
          escapeCsvCell(p.compareAtPrice ?? ''),
          escapeCsvCell(p.stock),
          escapeCsvCell(p.featured),
          escapeCsvCell(p.flashSale),
        ].join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zenova-products.csv';
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Exported products CSV');
  };

  const handleImportCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const rows = parseCsvRows(text);
      if (rows.length < 2) {
        pushToast('CSV file contains no data rows.', 'error');
        return;
      }
      const imported: Product[] = rows.slice(1).map((cols) => ({
        id: cols[0] || uid('zm_csv'),
        title: cols[1] || 'Imported Product',
        slug: (cols[1] || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: 'Imported via Admin CSV.',
        specs: { Origin: 'Catalog Import' },
        categoryId: categories.some((c) => c.id === cols[2]) ? cols[2] : categories[0]?.id || 'cat_elec',
        brandId: brands.some((b) => b.id === cols[3]) ? cols[3] : brands[0]?.id || 'br_aether',
        price: Number(cols[4]) || 29.99,
        compareAtPrice: cols[5] ? Number(cols[5]) : undefined,
        stock: Number(cols[6]) || 10,
        rating: 4.7,
        reviewCount: 1,
        images: [],
        artworkKind: 'laptop',
        artworkAccent: '#6D28D9',
        variants: [],
        tags: ['imported'],
        featured: cols[7] === 'true',
        flashSale: cols[8] === 'true',
        trending: false,
        newArrival: true,
        bestSeller: false,
        freeShipping: true,
        createdAt: new Date().toISOString(),
      }));
      await importProductsBulk(imported);
    } catch {
      pushToast('Failed to parse CSV file.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!editing || !e.target.files) return;
    const remaining = Math.max(0, 5 - editing.images.length);
    if (remaining === 0) {
      pushToast('Maximum 5 images allowed per product.', 'info');
      e.target.value = '';
      return;
    }
    const files = Array.from(e.target.files).slice(0, remaining);
    try {
      const converted = await Promise.all(files.map((f) => compressImageToBase64(f, 640, 140000)));
      setEditing({ ...editing, images: [...editing.images, ...converted].slice(0, 5) });
      pushToast(`Added ${converted.length} image(s)`);
    } catch {
      pushToast('Could not process selected image(s).', 'error');
    }
    e.target.value = '';
  };

  const handleAddImageUrl = (urlOverride?: string) => {
    if (!editing) return;
    const raw = (urlOverride ?? imageUrlInput).trim();
    if (!raw) return;
    if (raw.length > 140000) {
      pushToast('Image is too large for Firebase sync.', 'error');
      return;
    }
    if (editing.images.includes(raw)) {
      pushToast('Image already added.', 'info');
      return;
    }
    setEditing({ ...editing, images: [...editing.images, raw].slice(0, 5) });
    if (!urlOverride) setImageUrlInput('');
  };

  const handleAddVariant = () => {
    if (!editing || !newVarColor.trim()) return;
    setEditing({
      ...editing,
      variants: [
        ...editing.variants,
        {
          id: uid('v'),
          colorName: newVarColor.trim(),
          colorHex: newVarHex || '#6D28D9',
          size: newVarSize.trim() || 'Standard',
          priceDelta: 0,
          stock: editing.stock,
          sku: `ZM-${Math.floor(1000 + Math.random() * 9000)}`,
        },
      ],
    });
    setNewVarColor('');
    setNewVarSize('Standard');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    setSaving(true);
    const discountPercent =
      editing.compareAtPrice && editing.compareAtPrice > editing.price
        ? Math.round(((editing.compareAtPrice - editing.price) / editing.compareAtPrice) * 100)
        : undefined;

    await upsertProduct({
      ...editing,
      title: editing.title.trim(),
      slug: editing.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      discountPercent,
    });
    setSaving(false);
    setEditing(null);
    setImageUrlInput('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute start-3 top-2.5" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full h-9 ps-9 pe-3 rounded-xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] text-xs outline-none"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="h-9 px-3 rounded-xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] text-xs outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => {
                deleteProducts(selectedIds);
                setSelectedIds([]);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete ({selectedIds.length})</span>
            </button>
          )}
          <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#262636] bg-white dark:bg-[#14141D] text-xs font-semibold cursor-pointer hover:bg-slate-50 dark:hover:bg-white/5">
            <Upload className="w-3.5 h-3.5" />
            <span>Import CSV</span>
            <input type="file" accept=".csv" onChange={handleImportCsv} className="hidden" />
          </label>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#262636] bg-white dark:bg-[#14141D] text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={openNewModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 dark:border-[#262636] text-slate-500">
            <tr>
              <th className="p-3 w-8">
                <input
                  type="checkbox"
                  checked={filtered.length > 0 && selectedIds.length === filtered.length}
                  onChange={(e) => setSelectedIds(e.target.checked ? filtered.map((p) => p.id) : [])}
                />
              </th>
              <th className="p-3">Product</th>
              <th className="p-3">Category</th>
              <th className="p-3 text-right">Price</th>
              <th className="p-3 text-right">Stock</th>
              <th className="p-3">Flags</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-[#262636]">
            {filtered.map((p) => {
              const cat = categories.find((c) => c.id === p.categoryId);
              return (
                <tr key={p.id} className="hover:bg-slate-50/60 dark:hover:bg-white/5">
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(p.id)}
                      onChange={() => toggleSelect(p.id)}
                    />
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-8 rounded-lg overflow-hidden bg-slate-100 dark:bg-zinc-900 shrink-0">
                        <ProductVisual
                          src={p.images[0]}
                          alt={p.title}
                          artworkKind={p.artworkKind}
                          accent={p.artworkAccent}
                        />
                      </div>
                      <span className="font-medium text-slate-900 dark:text-slate-100 line-clamp-1 max-w-[220px]">
                        {p.title}
                      </span>
                    </div>
                  </td>
                  <td className="p-3 text-slate-500">{cat?.name ?? p.categoryId}</td>
                  <td className="p-3 text-right font-mono-num font-semibold">{formatPrice(p.price)}</td>
                  <td className="p-3 text-right font-mono-num">
                    <span className={p.stock <= 5 ? 'text-rose-600 font-semibold' : ''}>{p.stock}</span>
                  </td>
                  <td className="p-3 text-slate-500">
                    {[
                      p.featured ? 'Featured' : null,
                      p.flashSale ? 'Flash' : null,
                    ]
                      .filter(Boolean)
                      .join(' · ') || 'Standard'}
                  </td>
                  <td className="p-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setEditing(p)}
                        aria-label="Edit product"
                        className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProducts([p.id])}
                        aria-label="Delete product"
                        className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600"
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

      {/* Add/Edit Product Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-[#262636]">
              <h3 className="font-display font-bold text-lg">
                {products.some((p) => p.id === editing.id) ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button type="button" onClick={() => setEditing(null)} aria-label="Close modal">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 mt-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-500 mb-1">Product Title *</label>
                  <input
                    type="text"
                    required
                    value={editing.title}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Category</label>
                  <select
                    value={editing.categoryId}
                    onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Brand</label>
                  <select
                    value={editing.brandId}
                    onChange={(e) => setEditing({ ...editing, brandId: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] outline-none"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Price (USD) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={editing.price}
                    onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] outline-none font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Compare-at Price (Optional)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={editing.compareAtPrice ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        compareAtPrice: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] outline-none font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Stock Count *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editing.stock}
                    onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })}
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] outline-none font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Studio Fallback Icon</label>
                  <select
                    value={editing.artworkKind}
                    onChange={(e) => setEditing({ ...editing, artworkKind: e.target.value as ArtworkKind })}
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] outline-none"
                  >
                    {ARTWORK_OPTIONS.map((k) => (
                      <option key={k} value={k}>{k}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-500 mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={editing.description}
                    onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] outline-none"
                  />
                </div>
                <div className="sm:col-span-2 space-y-2.5">
                  <label className="block text-xs text-slate-500">Product Images (Upload from device or paste URL, up to 5 images)</label>
                  <div className="flex flex-wrap gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl border border-dashed border-violet-400 dark:border-violet-700 bg-violet-50/50 dark:bg-violet-950/20 text-violet-700 dark:text-violet-300 text-xs font-semibold cursor-pointer hover:bg-violet-50 dark:hover:bg-violet-950/40 shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Image</span>
                      <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
                    </label>
                    <input
                      type="text"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      placeholder="Or paste image URL (https://...)"
                      className="flex-1 min-w-[180px] h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddImageUrl()}
                      className="px-3.5 h-9 rounded-xl bg-slate-900 dark:bg-violet-700 text-white text-xs font-semibold shrink-0"
                    >
                      Add URL
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="text-slate-400">Studio presets:</span>
                    {[
                      { label: 'Headphones', url: PRODUCT_STUDIO_IMAGES.headset },
                      { label: 'Smart Watch', url: PRODUCT_STUDIO_IMAGES.watch },
                      { label: 'Serum', url: PRODUCT_STUDIO_IMAGES.serum },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => handleAddImageUrl(preset.url)}
                        className="px-2 py-1 rounded-lg border border-slate-200 dark:border-[#262636] hover:bg-slate-100 dark:hover:bg-white/5 font-medium"
                      >
                        + {preset.label}
                      </button>
                    ))}
                  </div>
                  {editing.images.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      {editing.images.map((img, i) => (
                        <div key={i} className="relative w-16 h-14 rounded-lg overflow-hidden border border-slate-200 dark:border-[#262636]">
                          <img src={img} alt="" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() =>
                              setEditing({
                                ...editing,
                                images: editing.images.filter((_, idx) => idx !== i),
                              })
                            }
                            className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/70 text-white flex items-center justify-center text-[10px]"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Variants & Tags */}
                <div className="sm:col-span-2 space-y-2.5 pt-1">
                  <label className="block text-xs text-slate-500">Color / Size Variants</label>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={newVarColor}
                      onChange={(e) => setNewVarColor(e.target.value)}
                      placeholder="Color (e.g. Matte Black)"
                      className="flex-1 min-w-[130px] h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-xs outline-none"
                    />
                    <input
                      type="color"
                      value={newVarHex}
                      onChange={(e) => setNewVarHex(e.target.value)}
                      title="Color swatch"
                      className="w-10 h-9 p-1 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] cursor-pointer"
                    />
                    <input
                      type="text"
                      value={newVarSize}
                      onChange={(e) => setNewVarSize(e.target.value)}
                      placeholder="Size (e.g. M, L, Standard)"
                      className="w-32 h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#1C1C28] border border-slate-200 dark:border-[#262636] text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddVariant}
                      className="px-3 h-9 rounded-xl border border-slate-200 dark:border-[#262636] text-xs font-semibold hover:bg-slate-100 dark:hover:bg-white/5"
                    >
                      + Variant
                    </button>
                  </div>
                  {editing.variants.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {editing.variants.map((v) => (
                        <span
                          key={v.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#1C1C28] text-xs"
                        >
                          <span className="w-2.5 h-2.5 rounded-full border border-black/15" style={{ backgroundColor: v.colorHex }} />
                          <span>{v.colorName}{v.size !== 'Standard' ? ` / ${v.size}` : ''}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setEditing({
                                ...editing,
                                variants: editing.variants.filter((item) => item.id !== v.id),
                              })
                            }
                            className="text-slate-400 hover:text-rose-500 ms-1"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="sm:col-span-2 flex flex-wrap gap-4 pt-1 text-xs font-medium">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editing.featured}
                      onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                    />
                    <span>Featured</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editing.flashSale}
                      onChange={(e) => setEditing({ ...editing, flashSale: e.target.checked })}
                    />
                    <span>Flash Deal</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editing.trending}
                      onChange={(e) => setEditing({ ...editing, trending: e.target.checked })}
                    />
                    <span>Trending</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editing.newArrival}
                      onChange={(e) => setEditing({ ...editing, newArrival: e.target.checked })}
                    />
                    <span>New Arrival</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editing.freeShipping}
                      onChange={(e) => setEditing({ ...editing, freeShipping: e.target.checked })}
                    />
                    <span>Free Shipping</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#262636]">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#262636] text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white text-xs font-semibold"
                >
                  {saving ? 'Saving to Firebase...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
