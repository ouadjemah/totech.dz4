import React from 'react';
import { Flame, Laptop, Search, Smartphone, SlidersHorizontal, X } from 'lucide-react';
import type { CategoryFilter, Product } from '../types';
import { ProductCard } from './ProductCard';

interface CatalogSectionProps {
  products: Product[];
  activeCategory: CategoryFilter;
  onCategoryChange: (cat: CategoryFilter) => void;
  deviceFilter: 'Tout' | 'Phone' | 'PC';
  onDeviceFilterChange: (d: 'Tout' | 'Phone' | 'PC') => void;
  promoOnly: boolean;
  onPromoOnlyChange: (v: boolean) => void;
  wishlistOnly: boolean;
  onWishlistOnlyChange: (v: boolean) => void;
  sortBy: 'featured' | 'price_asc' | 'price_desc' | 'rating';
  onSortChange: (s: 'featured' | 'price_asc' | 'price_desc' | 'rating') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onResetFilters: () => void;
}

const CATEGORIES: CategoryFilter[] = [
  'Tout',
  'Téléphone',
  'PC & Setup',
  'Audio',
  'Charge & Câbles',
  'Protection',
];

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  products,
  activeCategory,
  onCategoryChange,
  deviceFilter,
  onDeviceFilterChange,
  promoOnly,
  onPromoOnlyChange,
  wishlistOnly,
  onWishlistOnlyChange,
  sortBy,
  onSortChange,
  searchQuery,
  onSearchChange,
  wishlistIds,
  onToggleWishlist,
  onQuickView,
  onAddToCart,
  onBuyNow,
  onResetFilters,
}) => {
  const hasFilters =
    activeCategory !== 'Tout' ||
    deviceFilter !== 'Tout' ||
    promoOnly ||
    wishlistOnly ||
    searchQuery.trim().length > 0;

  return (
    <section id="catalogue" className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#800B20]">
              Boutique Officielle @totech.dz
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#111317] mt-1">
              Accessoires Phone &amp; PC sélectionnés
            </h2>
            <p className="text-sm text-zinc-500 mt-1">
              {products.length} article{products.length > 1 ? 's' : ''} disponible
              {products.length > 1 ? 's' : ''} • Paiement à la réception dans les 58 wilayas
            </p>
          </div>

          {/* Device Quick Switcher (Phone vs PC) */}
          <div className="inline-flex items-center p-1 rounded-2xl bg-zinc-100 border border-zinc-200/80 self-start">
            <button
              type="button"
              onClick={() => onDeviceFilterChange('Tout')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                deviceFilter === 'Tout'
                  ? 'bg-white text-[#111317] shadow-xs'
                  : 'text-zinc-600 hover:text-[#111317]'
              }`}
            >
              Tous appareils
            </button>
            <button
              type="button"
              onClick={() => onDeviceFilterChange('Phone')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                deviceFilter === 'Phone'
                  ? 'bg-white text-[#800B20] shadow-xs'
                  : 'text-zinc-600 hover:text-[#111317]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Téléphone
            </button>
            <button
              type="button"
              onClick={() => onDeviceFilterChange('PC')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                deviceFilter === 'PC'
                  ? 'bg-white text-[#800B20] shadow-xs'
                  : 'text-zinc-600 hover:text-[#111317]'
              }`}
            >
              <Laptop className="w-3.5 h-3.5" />
              PC &amp; Setup
            </button>
          </div>
        </div>

        {/* Category Pills + Filter Toolbar */}
        <div className="bg-white rounded-2xl border border-zinc-200/80 p-3 sm:p-4 mb-8 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onCategoryChange(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    activeCategory === cat
                      ? 'bg-[#800B20] text-white shadow-sm shadow-[#800B20]/20'
                      : 'bg-zinc-100 hover:bg-zinc-200/80 text-zinc-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onPromoOnlyChange(!promoOnly)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  promoOnly
                    ? 'bg-[#FDF2F4] border-[#800B20] text-[#800B20]'
                    : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                Promos uniquement
              </button>

              <div className="inline-flex items-center gap-1.5 bg-zinc-100 rounded-xl px-3 py-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-500" />
                <select
                  value={sortBy}
                  onChange={(e) =>
                    onSortChange(e.target.value as 'featured' | 'price_asc' | 'price_desc' | 'rating')
                  }
                  aria-label="Trier les produits"
                  className="bg-transparent text-xs font-semibold text-zinc-700 focus:outline-hidden cursor-pointer"
                >
                  <option value="featured">Populaire</option>
                  <option value="price_asc">Prix croissant</option>
                  <option value="price_desc">Prix décroissant</option>
                  <option value="rating">Mieux notés</option>
                </select>
              </div>
            </div>
          </div>

          {/* Mobile Search + Active Filter Reset */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 sm:hidden">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Rechercher un accessoire..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-zinc-100 rounded-xl focus:outline-hidden"
              />
            </div>
          </div>

          {hasFilters && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-100 text-xs">
              <span className="text-zinc-500 font-medium">Filtres actifs :</span>
              {wishlistOnly && (
                <button
                  type="button"
                  onClick={() => onWishlistOnlyChange(false)}
                  className="inline-flex items-center gap-1 bg-rose-50 text-[#800B20] px-2.5 py-1 rounded-full font-semibold cursor-pointer"
                >
                  Favoris <X className="w-3 h-3" />
                </button>
              )}
              {searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="inline-flex items-center gap-1 bg-zinc-100 text-zinc-700 px-2.5 py-1 rounded-full font-semibold cursor-pointer"
                >
                  “{searchQuery}” <X className="w-3 h-3" />
                </button>
              )}
              <button
                type="button"
                onClick={onResetFilters}
                className="text-[#800B20] font-bold hover:underline ml-auto cursor-pointer"
              >
                Tout réinitialiser
              </button>
            </div>
          )}
        </div>

        {/* Grid */}
        {products.length === 0 ? (
          <div className="bg-white rounded-3xl border border-zinc-200 p-12 text-center">
            <div className="text-4xl mb-3">🔍</div>
            <h3 className="text-lg font-bold text-[#111317]">Aucun accessoire trouvé</h3>
            <p className="text-sm text-zinc-500 mt-1 mb-5">
              Essayez un autre mot-clé ou réinitialisez les filtres.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="bg-[#800B20] text-white text-sm font-semibold px-5 py-2.5 rounded-xl cursor-pointer"
            >
              Voir tout le catalogue
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onQuickView={onQuickView}
                onAddToCart={onAddToCart}
                onBuyNow={onBuyNow}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
