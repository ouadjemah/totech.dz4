import React from 'react';
import { Eye, Heart, ShoppingCart, Star, Zap } from 'lucide-react';
import type { Product } from '../types';
import { formatDA, getDiscountPercent } from '../utils/format';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onQuickView,
  onAddToCart,
  onBuyNow,
}) => {
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const outOfStock = product.stock <= 0;

  return (
    <article className="group bg-white rounded-3xl border border-zinc-200/80 hover:border-[#800B20]/30 hover:shadow-xl hover:shadow-zinc-900/5 transition-all duration-200 flex flex-col overflow-hidden">
      {/* Studio Image Container */}
      <div className="relative bg-[#F5F5F7] aspect-square overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          onClick={() => onQuickView(product)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 cursor-pointer"
          loading="lazy"
        />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
          {discount !== null && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#800B20] text-white text-[11px] font-bold shadow-xs">
              -{discount}% PROMO
            </span>
          )}
          {!discount && product.promoTag && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#111317] text-white text-[10px] font-bold uppercase tracking-wider">
              {product.promoTag}
            </span>
          )}
          {product.stock > 0 && product.stock <= 6 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold">
              Plus que {product.stock} en stock
            </span>
          )}
        </div>

        {/* Wishlist & Quick View Buttons */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            aria-label="Ajouter aux favoris"
            className="w-9 h-9 rounded-full bg-white/95 hover:bg-white shadow-sm flex items-center justify-center text-zinc-700 hover:text-[#800B20] transition-colors cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 ${isWishlisted ? 'fill-[#800B20] text-[#800B20]' : ''}`}
            />
          </button>
          <button
            type="button"
            onClick={() => onQuickView(product)}
            aria-label="Aperçu rapide"
            className="w-9 h-9 rounded-full bg-white/95 hover:bg-white shadow-sm flex items-center justify-center text-zinc-700 hover:text-[#111317] transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
          <span>{product.category}</span>
          <span className="inline-flex items-center gap-1 text-amber-600">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {product.rating.toFixed(1)} ({product.reviewCount})
          </span>
        </div>

        <h3
          onClick={() => onQuickView(product)}
          className="font-bold text-[#111317] text-base leading-snug line-clamp-2 group-hover:text-[#800B20] transition-colors cursor-pointer"
        >
          {product.name}
        </h3>

        <p className="text-xs text-zinc-500 line-clamp-2 mt-1.5 leading-relaxed">
          {product.shortDescription}
        </p>

        {/* Compatibility Tags */}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {product.colors.slice(0, 2).map((col) => (
            <span
              key={col}
              className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-600"
            >
              {col}
            </span>
          ))}
          {product.colors.length > 2 && (
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-500">
              +{product.colors.length - 2}
            </span>
          )}
        </div>

        <div className="mt-auto pt-4">
          {/* Price Row */}
          <div className="flex items-baseline justify-between mb-3">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-extrabold text-[#111317] tabular-nums">
                {formatDA(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-xs text-zinc-400 line-through tabular-nums">
                  {formatDA(product.originalPrice)}
                </span>
              )}
            </div>
            <span
              className={`text-[11px] font-semibold ${
                outOfStock ? 'text-rose-600' : 'text-emerald-600'
              }`}
            >
              {outOfStock ? 'Rupture' : 'En stock'}
            </span>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-5 gap-2">
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => onAddToCart(product)}
              className="col-span-3 inline-flex items-center justify-center gap-1.5 bg-[#111317] hover:bg-[#800B20] disabled:bg-zinc-200 disabled:text-zinc-400 text-white text-xs font-semibold py-2.5 px-3 rounded-xl transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              Ajouter
            </button>
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => onBuyNow(product)}
              title="Commander immédiatement"
              className="col-span-2 inline-flex items-center justify-center gap-1 bg-[#FDF2F4] hover:bg-[#800B20] text-[#800B20] hover:text-white disabled:opacity-40 text-xs font-bold py-2.5 px-2 rounded-xl border border-[#800B20]/20 transition-colors cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              Express
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
