import React, { useState } from 'react';
import { Check, Copy, Flame, Sparkles, Tag, Zap } from 'lucide-react';
import type { Product } from '../types';
import { formatDA, getDiscountPercent } from '../utils/format';

interface PromoSpotlightProps {
  products: Product[];
  promoHints: { code: string; label: string }[];
  onQuickView: (p: Product) => void;
  onBuyNow: (p: Product) => void;
}

export const PromoSpotlight: React.FC<PromoSpotlightProps> = ({
  products,
  promoHints,
  onQuickView,
  onBuyNow,
}) => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const spotlightProducts = products
    .filter((p) => p.originalPrice && p.originalPrice > p.price)
    .slice(0, 3);

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section className="py-10 sm:py-14 bg-[#111317] text-white relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-25 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 18% 25%, #800B20 0%, transparent 45%), radial-gradient(circle at 85% 75%, #800B20 0%, transparent 42%)',
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 bg-[#800B20] text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
              <Flame className="w-3.5 h-3.5" />
              Offres Spéciales Instagram @totech.dz
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
              Promo Fin d’Année — Stocks Limités
            </h2>
            <p className="text-sm sm:text-base text-zinc-300 mt-2 max-w-2xl">
              Retrouvez nos meilleures remises vues sur Instagram, cumulables avec un code promo directement dans votre panier.
            </p>
          </div>

          {/* Copyable Promo Codes */}
          <div className="flex flex-wrap gap-2">
            {promoHints.map((hint) => (
              <button
                key={hint.code}
                type="button"
                onClick={() => copyCode(hint.code)}
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/15 rounded-xl px-3.5 py-2 text-xs transition-colors cursor-pointer"
              >
                <Tag className="w-3.5 h-3.5 text-rose-400" />
                <span className="font-bold text-white tracking-wider">{hint.code}</span>
                <span className="text-zinc-300 hidden sm:inline">({hint.label})</span>
                {copiedCode === hint.code ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-zinc-400" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {spotlightProducts.map((product) => {
            const discount = getDiscountPercent(product.price, product.originalPrice);
            return (
              <div
                key={product.id}
                className="bg-white/6 backdrop-blur-sm border border-white/10 hover:border-rose-400/40 rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row md:flex-col lg:flex-row gap-4 items-center transition-all"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  onClick={() => onQuickView(product)}
                  className="w-28 h-28 rounded-2xl object-cover bg-[#F5F5F7] shrink-0 cursor-pointer"
                />
                <div className="flex-1 min-w-0 text-center sm:text-left md:text-center lg:text-left">
                  <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-rose-300 bg-[#800B20]/40 px-2.5 py-0.5 rounded-full">
                    <Sparkles className="w-2.5 h-2.5" /> -{discount}%
                  </div>
                  <h3
                    onClick={() => onQuickView(product)}
                    className="font-bold text-white text-base mt-1.5 line-clamp-2 cursor-pointer hover:text-rose-200"
                  >
                    {product.name}
                  </h3>
                  <div className="flex items-baseline justify-center sm:justify-start md:justify-center lg:justify-start gap-2 mt-2">
                    <span className="text-xl font-extrabold text-white tabular-nums">
                      {formatDA(product.price)}
                    </span>
                    {product.originalPrice && (
                      <span className="text-xs text-zinc-400 line-through tabular-nums">
                        {formatDA(product.originalPrice)}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onBuyNow(product)}
                    className="mt-3 w-full inline-flex items-center justify-center gap-1.5 bg-[#800B20] hover:bg-[#9E132C] text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    Profiter de l’offre
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
