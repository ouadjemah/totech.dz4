import React from 'react';
import {
  Heart,
  PackageSearch,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { TotechLogo } from './TotechLogo';
import { formatDA } from '../utils/format';

interface NavbarProps {
  cartCount: number;
  cartSubtotal: number;
  wishlistCount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenCart: () => void;
  onOpenTrack: () => void;
  onOpenAdmin: () => void;
  onFilterPromo: () => void;
  onShowWishlist: () => void;
  wishlistOnly: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  cartSubtotal,
  wishlistCount,
  searchQuery,
  onSearchChange,
  onOpenCart,
  onOpenTrack,
  onOpenAdmin,
  onFilterPromo,
  onShowWishlist,
  wishlistOnly,
}) => {
  return (
    <header className="sticky top-0 z-40 no-print">
      {/* Top Promo Ticker */}
      <div className="bg-[#111317] text-white text-xs py-2 px-4 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#800B20] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3 h-3" /> Promo Fin d’Année
            </span>
            <span className="text-zinc-200">
              Casque Studio Max à{' '}
              <strong className="text-white">2 700 DA</strong>{' '}
              <span className="line-through text-zinc-400 text-[11px]">3 400 DA</span>{' '}
              • Code <code className="bg-white/10 px-1.5 py-0.5 rounded text-rose-200 font-semibold">FINANNEE</code> (-15%)
            </span>
          </div>
          <div className="hidden md:flex items-center gap-4 text-zinc-300">
            <span>🎓 Livraison <strong>GRATUITE</strong> Universités d’Alger</span>
            <span>📦 Paiement à la livraison (58 Wilayas)</span>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <div className="bg-white/95 backdrop-blur-md border-b border-zinc-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-4">
          <a href="#top" className="shrink-0" aria-label="Accueil TOTECH.DZ">
            <TotechLogo size="md" />
          </a>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-zinc-700">
            <a href="#catalogue" className="hover:text-[#800B20] transition-colors">
              Catalogue
            </a>
            <button
              type="button"
              onClick={onFilterPromo}
              className="hover:text-[#800B20] transition-colors inline-flex items-center gap-1 cursor-pointer"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#800B20]" />
              Promos
            </button>
            <a href="#livraison" className="hover:text-[#800B20] transition-colors">
              Livraison 58 Wilayas
            </a>
            <a href="#avis" className="hover:text-[#800B20] transition-colors">
              Feed Back
            </a>
            <button
              type="button"
              onClick={onOpenTrack}
              className="hover:text-[#800B20] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <PackageSearch className="w-4 h-4 text-[#800B20]" />
              Suivi Commande
            </button>
          </nav>

          {/* Search & Actions */}
          <div className="flex items-center gap-2 sm:gap-3 flex-1 lg:flex-initial justify-end">
            <div className="relative hidden sm:block w-48 md:w-64">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (e.target.value.trim()) {
                    document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                placeholder="Casque, MagSafe, PC..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-zinc-100 hover:bg-zinc-100/80 focus:bg-white rounded-xl border border-transparent focus:border-[#800B20]/40 focus:outline-hidden transition-all"
              />
            </div>

            <button
              type="button"
              onClick={onOpenTrack}
              title="Suivre ma commande"
              className="lg:hidden p-2.5 rounded-xl border border-zinc-200 hover:border-[#800B20]/40 hover:bg-rose-50/40 text-zinc-700 transition-colors cursor-pointer"
            >
              <PackageSearch className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onShowWishlist}
              title="Favoris"
              className={`relative p-2.5 rounded-xl border transition-colors cursor-pointer ${
                wishlistOnly
                  ? 'bg-[#FDF2F4] border-[#800B20] text-[#800B20]'
                  : 'border-zinc-200 hover:border-zinc-300 text-zinc-700'
              }`}
            >
              <Heart className={`w-4 h-4 ${wishlistOnly ? 'fill-[#800B20]' : ''}`} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#111317] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenAdmin}
              title="Espace Gérant (@totech.dz)"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-200 hover:border-[#800B20]/40 text-xs font-semibold text-zinc-700 hover:text-[#800B20] transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              Gérant
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2.5 bg-[#800B20] hover:bg-[#650818] text-white px-3.5 sm:px-4 py-2.5 rounded-xl font-semibold text-sm shadow-sm shadow-[#800B20]/20 transition-all cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Panier</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-md bg-white text-[#800B20] text-xs font-bold tabular-nums">
                {cartCount}
              </span>
              {cartSubtotal > 0 && (
                <span className="hidden xl:inline text-xs font-medium text-rose-100 tabular-nums border-l border-white/25 pl-2">
                  {formatDA(cartSubtotal)}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
