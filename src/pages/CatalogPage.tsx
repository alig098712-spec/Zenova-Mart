import React, { useEffect, useMemo, useState } from 'react';
import { LayoutGrid, List, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { useTranslator } from '../i18n';

interface CatalogPageProps {
  queryString: string;
}

type SortOption = 'popularity' | 'price-asc' | 'price-desc' | 'newest' | 'rating';

export const CatalogPage: React.FC<CatalogPageProps> = ({ queryString }) => {
  const { products, categories, brands, language } = useStore();
  const t = useTranslator(language);

  const params = useMemo(() => new URLSearchParams(queryString), [queryString]);

  const [selectedCategory, setSelectedCategory] = useState<string>(params.get('category') || '');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>(params.get('sub') || '');
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    params.get('brand') ? [params.get('brand')!] : []
  );
  const [searchQuery, setSearchQuery] = useState<string>(params.get('q') || '');
  const [specialFilter, setSpecialFilter] = useState<string>(params.get('filter') || '');
  const [maxPrice, setMaxPrice] = useState<number>(1300);
  const [minRating, setMinRating] = useState<number>(0);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [freeShipOnly, setFreeShipOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>((params.get('sort') as SortOption) || 'popularity');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState<number>(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setSelectedCategory(params.get('category') || '');
    setSelectedSubcategory(params.get('sub') || '');
    setSearchQuery(params.get('q') || '');
    setSpecialFilter(params.get('filter') || '');
    if (params.get('sort')) setSortBy(params.get('sort') as SortOption);
    setPage(1);
  }, [params]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory && p.categoryId !== selectedCategory) return false;
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brandId)) return false;
      if (p.price > maxPrice) return false;
      if (p.rating < minRating) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (freeShipOnly && !p.freeShipping) return false;
      if (specialFilter === 'flash' && !p.flashSale) return false;
      if (specialFilter === 'trending' && !p.trending) return false;
      if (specialFilter === 'under10' && p.price >= 10) return false;
      if (q) {
        const catName = categories.find((c) => c.id === p.categoryId)?.name.toLowerCase() || '';
        const brName = brands.find((b) => b.id === p.brandId)?.name.toLowerCase() || '';
        const match =
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          catName.includes(q) ||
          brName.includes(q) ||
          p.tags.some((tg) => tg.includes(q));
        if (!match) return false;
      }
      return true;
    });

    const categoryProducts = list;
    const subTrimmed = selectedSubcategory.trim().toLowerCase();
    const subFiltered =
      subTrimmed && selectedCategory
        ? (() => {
            const tokens = subTrimmed
              .split(/[\s&/,]+/)
              .map((w) => w.replace(/s$/, ''))
              .filter((w) => w.length >= 3);
            const matched = categoryProducts.filter((p) => {
              const hay = `${p.title} ${p.description} ${p.tags.join(' ')}`.toLowerCase();
              return tokens.some((tok) => hay.includes(tok));
            });
            return matched.length > 0 ? matched : categoryProducts;
          })()
        : categoryProducts;

    return [...subFiltered].sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'rating':
          return b.rating - a.rating || b.reviewCount - a.reviewCount;
        case 'popularity':
        default:
          return b.reviewCount - a.reviewCount;
      }
    });
  }, [
    products,
    categories,
    brands,
    selectedCategory,
    selectedSubcategory,
    selectedBrands,
    maxPrice,
    minRating,
    inStockOnly,
    freeShipOnly,
    specialFilter,
    searchQuery,
    sortBy,
  ]);

  const pageSize = 12;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleBrand = (id: string) => {
    setSelectedBrands((prev) => (prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]));
    setPage(1);
  };

  const clearAllFilters = () => {
    setSelectedCategory('');
    setSelectedSubcategory('');
    setSelectedBrands([]);
    setSearchQuery('');
    setSpecialFilter('');
    setMaxPrice(1300);
    setMinRating(0);
    setInStockOnly(false);
    setFreeShipOnly(false);
    setPage(1);
  };

  const activeCategoryObj = categories.find((c) => c.id === selectedCategory);

  const activeChips: Array<{ label: string; clear: () => void }> = [];
  if (selectedCategory) {
    const cName = activeCategoryObj?.name || selectedCategory;
    activeChips.push({
      label: `Category: ${cName}`,
      clear: () => {
        setSelectedCategory('');
        setSelectedSubcategory('');
      },
    });
  }
  if (selectedSubcategory) {
    activeChips.push({ label: `Subcategory: ${selectedSubcategory}`, clear: () => setSelectedSubcategory('') });
  }
  if (searchQuery) {
    activeChips.push({ label: `Search: "${searchQuery}"`, clear: () => setSearchQuery('') });
  }
  if (specialFilter) {
    activeChips.push({ label: `Collection: ${specialFilter}`, clear: () => setSpecialFilter('') });
  }
  if (maxPrice < 1300) {
    activeChips.push({ label: `Max $${maxPrice}`, clear: () => setMaxPrice(1300) });
  }
  if (minRating > 0) {
    activeChips.push({ label: `${minRating}+ Stars`, clear: () => setMinRating(0) });
  }
  if (inStockOnly) {
    activeChips.push({ label: t('inStockOnly'), clear: () => setInStockOnly(false) });
  }
  if (freeShipOnly) {
    activeChips.push({ label: t('freeShippingOnly'), clear: () => setFreeShipOnly(false) });
  }
  selectedBrands.forEach((bId) => {
    const bName = brands.find((b) => b.id === bId)?.name || bId;
    activeChips.push({ label: bName, clear: () => toggleBrand(bId) });
  });

  const filterPanel = (
    <div className="space-y-6">
      <div>
        <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 mb-2.5">
          {t('categories')}
        </h3>
        <div className="space-y-1 max-h-72 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('');
              setSelectedSubcategory('');
              setPage(1);
            }}
            className={`w-full text-start px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              !selectedCategory
                ? 'bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
          >
            All Categories ({products.length})
          </button>
          {categories.map((c) => {
            const count = products.filter((p) => p.categoryId === c.id).length;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(c.id);
                  setSelectedSubcategory('');
                  setPage(1);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  selectedCategory === c.id
                    ? 'bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5'
                }`}
              >
                <span className="truncate">{language === 'ur' ? c.nameUr : c.name}</span>
                <span className="tabular-nums opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-200 dark:border-[#262636]">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
            {t('priceRange')}
          </h3>
          <span className="text-xs font-mono-num text-violet-700 dark:text-violet-400 font-semibold">
            Up to ${maxPrice}
          </span>
        </div>
        <input
          type="range"
          min={10}
          max={1300}
          step={10}
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(Number(e.target.value));
            setPage(1);
          }}
          aria-label="Maximum price"
          className="w-full accent-violet-600 cursor-pointer"
        />
      </div>

      <div className="pt-4 border-t border-slate-200 dark:border-[#262636]">
        <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 mb-2">
          {t('minRating')}
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {[0, 4, 4.5, 4.8].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setMinRating(r);
                setPage(1);
              }}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                minRating === r
                  ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300'
                  : 'border-slate-200 dark:border-[#262636] text-slate-600 dark:text-slate-400'
              }`}
            >
              {r === 0 ? 'All' : `${r}+ ★`}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-200 dark:border-[#262636] space-y-2.5">
        <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => {
              setInStockOnly(e.target.checked);
              setPage(1);
            }}
            className="rounded accent-violet-600"
          />
          <span>{t('inStockOnly')}</span>
        </label>
        <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={freeShipOnly}
            onChange={(e) => {
              setFreeShipOnly(e.target.checked);
              setPage(1);
            }}
            className="rounded accent-violet-600"
          />
          <span>{t('freeShippingOnly')}</span>
        </label>
      </div>

      <div className="pt-4 border-t border-slate-200 dark:border-[#262636]">
        <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 mb-2.5">
          {t('brands')}
        </h3>
        <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
          {brands.map((b) => (
            <label
              key={b.id}
              className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedBrands.includes(b.id)}
                onChange={() => toggleBrand(b.id)}
                className="rounded accent-violet-600"
              />
              <span className="truncate">{b.name}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-page-enter">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-[#262636]">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-slate-100">
            {specialFilter === 'flash'
              ? t('flashSaleTitle')
              : specialFilter === 'under10'
              ? t('under10Title')
              : selectedCategory
              ? categories.find((c) => c.id === selectedCategory)?.name ?? t('allProducts')
              : t('allProducts')}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            Showing {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-[#262636] bg-white dark:bg-[#14141D] text-xs font-medium"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>{t('filters')}</span>
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label={t('sortBy')}
            className="h-9 px-3 rounded-xl border border-slate-200 dark:border-[#262636] bg-white dark:bg-[#14141D] text-xs font-medium text-slate-700 dark:text-slate-200 outline-none"
          >
            <option value="popularity">Sort: Popularity</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="newest">Newest Arrivals</option>
            <option value="rating">Highest Rated</option>
          </select>

          <div className="inline-flex rounded-xl border border-slate-200 dark:border-[#262636] bg-white dark:bg-[#14141D] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'grid'
                  ? 'bg-violet-700 text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'list'
                  ? 'bg-violet-700 text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-4">
          {activeChips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.clear}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#1C1C28] text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
            >
              <span>{chip.label}</span>
              <X className="w-3.5 h-3.5" />
            </button>
          ))}
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-semibold text-violet-700 dark:text-violet-400 hover:underline ms-1"
          >
            {t('clearFilters')}
          </button>
        </div>
      )}

      {/* Subcategories Bar when a Department is Selected */}
      {activeCategoryObj?.subcategories && activeCategoryObj.subcategories.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pt-4 pb-1">
          <button
            type="button"
            onClick={() => {
              setSelectedSubcategory('');
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              !selectedSubcategory
                ? 'bg-violet-700 text-white'
                : 'bg-slate-100 dark:bg-[#1C1C28] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
            }`}
          >
            All {language === 'ur' ? activeCategoryObj.nameUr : activeCategoryObj.name}
          </button>
          {activeCategoryObj.subcategories.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => {
                setSelectedSubcategory(sub);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                selectedSubcategory === sub
                  ? 'bg-violet-700 text-white'
                  : 'bg-slate-100 dark:bg-[#1C1C28] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="p-5 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] sticky top-24">
            {filterPanel}
          </div>
        </aside>

        {/* Product Results */}
        <div className="lg:col-span-9">
          {paginated.length === 0 ? (
            <div className="py-16 px-6 rounded-2xl bg-white dark:bg-[#14141D] border border-slate-200 dark:border-[#262636] text-center">
              <p className="font-display font-semibold text-lg text-slate-900 dark:text-slate-100">
                No matching products found
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Try broadening your price ceiling or clearing active filters.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-5 px-4 py-2 rounded-xl bg-violet-700 text-white text-sm font-medium hover:bg-violet-800"
              >
                {t('clearFilters')}
              </button>
            </div>
          ) : (
            <>
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5'
                    : 'space-y-4'
                }
              >
                {paginated.map((prod) => (
                  <ProductCard key={prod.id} product={prod} layout={viewMode} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-[#262636] text-xs font-medium disabled:opacity-40"
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        setPage(n);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`w-9 h-9 rounded-xl text-xs font-semibold tabular-nums transition-colors ${
                        n === safePage
                          ? 'bg-violet-700 text-white'
                          : 'border border-slate-200 dark:border-[#262636] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-[#262636] text-xs font-medium disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative w-80 max-w-[88vw] h-full bg-white dark:bg-[#14141D] p-5 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200 dark:border-[#262636]">
              <h2 className="font-display font-semibold text-base">{t('filters')}</h2>
              <button type="button" onClick={() => setMobileFiltersOpen(false)} aria-label="Close filters">
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterPanel}
          </div>
        </div>
      )}
    </div>
  );
};
