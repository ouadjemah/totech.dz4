import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  GraduationCap,
  Minus,
  Plus,
  ShoppingCart,
  Star,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import type { Product } from '../types';
import { formatDA, getDiscountPercent } from '../utils/format';

interface ProductModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product, color: string, quantity: number) => void;
  onBuyNow: (product: Product, color: string, quantity: number) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onBuyNow,
}) => {
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || 'Standard');
  const [quantity, setQuantity] = useState(1);
  const [copiedDm, setCopiedDm] = useState(false);

  const discount = getDiscountPercent(product.price, product.originalPrice);

  const handleCopyDm = async () => {
    const text = `Salam @totech.dz 👋 Je veux commander : ${quantity}x ${product.name} (${selectedColor}) à ${formatDA(
      product.price * quantity
    )}.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedDm(true);
      setTimeout(() => setCopiedDm(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-zinc-200 grid md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Image */}
        <div className="bg-[#F5F5F7] relative flex items-center justify-center p-6 sm:p-8 min-h-[300px]">
          <img
            src={product.image}
            alt={product.name}
            className="w-full max-h-[380px] object-contain rounded-2xl"
          />
          {discount && (
            <span className="absolute top-4 left-4 bg-[#800B20] text-white text-xs font-bold px-3 py-1 rounded-full">
              -{discount}% PROMO FIN D’ANNÉE
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="md:hidden absolute top-4 right-4 w-9 h-9 rounded-full bg-white shadow-sm flex items-center justify-center text-zinc-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Right Details */}
        <div className="p-6 sm:p-8 flex flex-col">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#800B20]">
                <span>{product.category}</span>
                <span className="text-zinc-300">•</span>
                <span className="text-zinc-500">{product.deviceGroup}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#111317] mt-1">
                {product.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer"
              className="hidden md:flex w-9 h-9 rounded-full bg-zinc-100 hover:bg-zinc-200 items-center justify-center text-zinc-700 shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-3 mt-3">
            <div className="inline-flex items-center gap-1 text-sm font-bold text-amber-600">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              {product.rating.toFixed(1)}
            </div>
            <span className="text-xs text-zinc-500">{product.reviewCount} avis clients</span>
            <span className="text-xs font-semibold text-emerald-600 ml-auto">
              {product.stock > 0 ? `${product.stock} en stock` : 'Rupture de stock'}
            </span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 mt-4 pb-4 border-b border-zinc-100">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#111317] tabular-nums">
              {formatDA(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-base text-zinc-400 line-through tabular-nums">
                {formatDA(product.originalPrice)}
              </span>
            )}
          </div>

          <p className="text-sm text-zinc-600 leading-relaxed mt-4">{product.shortDescription}</p>

          {/* Colors / Variants */}
          <div className="mt-5">
            <div className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">
              Variante / Couleur : <span className="text-[#111317]">{selectedColor}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    selectedColor === color
                      ? 'bg-[#800B20] border-[#800B20] text-white'
                      : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400'
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          {/* Compatibility */}
          <div className="mt-4">
            <div className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-1.5">
              Compatibilité
            </div>
            <div className="flex flex-wrap gap-1.5">
              {product.compatibility.map((comp) => (
                <span
                  key={comp}
                  className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-zinc-100 text-zinc-700"
                >
                  {comp}
                </span>
              ))}
            </div>
          </div>

          {/* Specs */}
          <ul className="mt-4 space-y-1.5 text-xs text-zinc-600">
            {product.specs.map((spec) => (
              <li key={spec} className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#800B20] shrink-0 mt-0.5" />
                <span>{spec}</span>
              </li>
            ))}
          </ul>

          {/* Quantity + Buttons */}
          <div className="mt-6 pt-4 border-t border-zinc-100 space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center rounded-xl border border-zinc-200 bg-zinc-50">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-zinc-600 hover:text-[#111317] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-3 text-sm font-bold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                  className="p-2.5 text-zinc-600 hover:text-[#111317] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => {
                  onAddToCart(product, selectedColor, quantity);
                  onClose();
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-[#111317] hover:bg-zinc-800 disabled:bg-zinc-200 text-white font-semibold text-sm py-3 px-4 rounded-xl transition-colors cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                Ajouter ({formatDA(product.price * quantity)})
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => {
                  onBuyNow(product, selectedColor, quantity);
                  onClose();
                }}
                className="inline-flex items-center justify-center gap-2 bg-[#800B20] hover:bg-[#650818] disabled:bg-zinc-200 text-white font-bold text-sm py-3 px-4 rounded-xl shadow-sm transition-colors cursor-pointer"
              >
                <Zap className="w-4 h-4" />
                Commander maintenant
              </button>

              <button
                type="button"
                onClick={handleCopyDm}
                className="inline-flex items-center justify-center gap-2 bg-zinc-100 hover:bg-zinc-200 text-[#111317] font-semibold text-xs py-3 px-4 rounded-xl transition-colors cursor-pointer"
              >
                {copiedDm ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    Message copié !
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#800B20]" />
                    Copier pour DM @totech.dz
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500 pt-1">
              <span className="inline-flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5 text-[#800B20]" />
                0 DA Universités d’Alger
              </span>
              <span className="inline-flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-[#800B20]" />
                Paiement à la livraison (58 Wilayas)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
