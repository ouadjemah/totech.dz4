import React, { useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import type { CartItem } from '../types';
import { formatDA } from '../utils/format';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  promoCode: string | null;
  promoDiscount: number;
  onClose: () => void;
  onUpdateQty: (productId: string, color: string, delta: number) => void;
  onRemoveItem: (productId: string, color: string) => void;
  onApplyPromo: (code: string) => Promise<{ valid: boolean; message: string }>;
  onClearPromo: () => void;
  onCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  promoCode,
  promoDiscount,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onApplyPromo,
  onClearPromo,
  onCheckout,
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [promoStatus, setPromoStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [checkingPromo, setCheckingPromo] = useState(false);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const netSubtotal = Math.max(0, subtotal - promoDiscount);

  const handlePromoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    setCheckingPromo(true);
    try {
      const res = await onApplyPromo(promoInput.trim());
      setPromoStatus({ type: res.valid ? 'ok' : 'err', text: res.message });
    } finally {
      setCheckingPromo(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#800B20]" />
            <h2 className="font-bold text-lg text-[#111317]">Votre Panier</h2>
            <span className="text-xs font-bold bg-zinc-100 text-zinc-700 px-2 py-0.5 rounded-full">
              {items.reduce((s, i) => s + i.quantity, 0)}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le panier"
            className="w-9 h-9 rounded-full hover:bg-zinc-100 flex items-center justify-center text-zinc-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-[#FDF2F4] flex items-center justify-center text-[#800B20] mb-4">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-base text-[#111317]">Votre panier est vide</h3>
              <p className="text-xs text-zinc-500 mt-1 max-w-xs">
                Découvrez nos accessoires Phone &amp; PC avec livraison gratuite aux universités d’Alger.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 bg-[#800B20] text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer"
              >
                Parcourir le catalogue
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.product.id}-${item.color}`}
                className="flex gap-3.5 p-3 rounded-2xl border border-zinc-200/80 bg-[#FAFAFB]"
              >
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-20 h-20 rounded-xl object-cover bg-[#F5F5F7] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs sm:text-sm font-bold text-[#111317] line-clamp-2">
                      {item.product.name}
                    </h4>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.product.id, item.color)}
                      aria-label="Retirer"
                      className="text-zinc-400 hover:text-rose-600 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-0.5">{item.color}</div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center rounded-lg bg-white border border-zinc-200">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.product.id, item.color, -1)}
                        className="p-1.5 text-zinc-600 hover:text-[#111317] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-bold tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.product.id, item.color, 1)}
                        className="p-1.5 text-zinc-600 hover:text-[#111317] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-extrabold text-[#111317] tabular-nums">
                      {formatDA(item.product.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer / Promo + Checkout */}
        {items.length > 0 && (
          <div className="border-t border-zinc-200 p-5 bg-white space-y-4">
            <form onSubmit={handlePromoSubmit} className="space-y-2">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder="Code promo (ex: FINANNEE)"
                    className="w-full pl-8 pr-3 py-2 text-xs font-semibold uppercase rounded-xl border border-zinc-200 focus:border-[#800B20] focus:outline-hidden"
                  />
                </div>
                <button
                  type="submit"
                  disabled={checkingPromo}
                  className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-[#800B20] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Appliquer
                </button>
              </div>
              {promoStatus && (
                <p
                  className={`text-[11px] font-medium ${
                    promoStatus.type === 'ok' ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {promoStatus.text}
                </p>
              )}
              {promoCode && (
                <div className="flex items-center justify-between text-xs bg-[#FDF2F4] text-[#800B20] px-3 py-1.5 rounded-lg font-semibold">
                  <span>Code actif : {promoCode}</span>
                  <button
                    type="button"
                    onClick={() => {
                      onClearPromo();
                      setPromoStatus(null);
                      setPromoInput('');
                    }}
                    className="underline text-[11px] cursor-pointer"
                  >
                    Retirer
                  </button>
                </div>
              )}
            </form>

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-zinc-600">
                <span>Sous-total</span>
                <span className="font-semibold tabular-nums">{formatDA(subtotal)}</span>
              </div>
              {promoDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Remise ({promoCode})</span>
                  <span className="font-bold tabular-nums">-{formatDA(promoDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-extrabold text-[#111317] pt-2 border-t border-zinc-100">
                <span>Total articles</span>
                <span className="tabular-nums">{formatDA(netSubtotal)}</span>
              </div>
              <p className="text-[11px] text-zinc-500">
                Frais de livraison calculés à l’étape suivante (0 DA Universités d’Alger).
              </p>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#800B20] hover:bg-[#650818] text-white font-bold text-sm py-3.5 rounded-2xl shadow-md shadow-[#800B20]/20 transition-all cursor-pointer"
            >
              Finaliser la commande
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
