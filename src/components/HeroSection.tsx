import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Instagram,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import type { CategoryFilter, Product } from '../types';
import { formatDA } from '../utils/format';

interface HeroSectionProps {
  featuredPromoProduct?: Product;
  onExploreCatalog: () => void;
  onSelectHighlight: (action: 'promo' | 'phone' | 'pc' | 'audio' | 'charge' | 'shipping' | 'reviews') => void;
  onQuickView: (product: Product) => void;
  activeCategory: CategoryFilter;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  featuredPromoProduct,
  onExploreCatalog,
  onSelectHighlight,
  onQuickView,
}) => {
  const highlights: {
    id: 'promo' | 'phone' | 'pc' | 'audio' | 'charge' | 'shipping' | 'reviews';
    label: string;
    emoji: string;
    ring: string;
    sub: string;
  }[] = [
    { id: 'promo', label: 'Promos', emoji: '🔥', ring: 'from-[#800B20] to-rose-500', sub: 'Fin d’année' },
    { id: 'phone', label: 'Phone', emoji: '📱', ring: 'from-zinc-800 to-[#800B20]', sub: 'Coques & Supports' },
    { id: 'pc', label: 'PC & Setup', emoji: '💻', ring: 'from-[#800B20] to-amber-500', sub: 'Hubs, Claviers' },
    { id: 'audio', label: 'Audio', emoji: '🎧', ring: 'from-zinc-900 to-zinc-600', sub: 'Casques & TWS' },
    { id: 'charge', label: 'Charge', emoji: '⚡', ring: 'from-[#800B20] to-rose-400', sub: 'MagSafe & GaN' },
    { id: 'shipping', label: 'Prix Livraison', emoji: '🚚', ring: 'from-[#800B20] to-[#650818]', sub: '58 Wilayas' },
    { id: 'reviews', label: 'Feed Back', emoji: '⭐', ring: 'from-amber-500 to-[#800B20]', sub: 'Avis vérifiés' },
  ];

  return (
    <section id="top" className="relative overflow-hidden bg-white border-b border-zinc-200/70">
      {/* Subtle Studio Glow */}
      <div
        className="absolute -top-32 right-0 w-[620px] h-[620px] rounded-full opacity-35 pointer-events-none blur-3xl"
        style={{ background: 'radial-gradient(circle, #F9DDE2 0%, rgba(255,255,255,0) 70%)' }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-10 lg:pt-12 lg:pb-14">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full bg-[#FDF2F4] border border-[#800B20]/20 px-3.5 py-1.5 text-xs font-semibold text-[#800B20]">
              <Instagram className="w-3.5 h-3.5" />
              <span>@totech.dz • 1 037+ abonnés</span>
              <span className="text-zinc-400">•</span>
              <span className="text-zinc-700">Facebook : Totech Dz</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#111317] leading-[1.08]">
              Accessoires{' '}
              <span className="text-[#800B20]">Phone &amp; PC</span>{' '}
              livrés partout en Algérie.
            </h1>

            <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl">
              Commandez directement en ligne avec{' '}
              <strong className="text-[#111317]">paiement à la livraison dans les 58 wilayas</strong>{' '}
              ou profitez de la{' '}
              <strong className="text-[#800B20]">livraison gratuite aux universités d’Alger</strong>.
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onExploreCatalog}
                className="inline-flex items-center gap-2 bg-[#800B20] hover:bg-[#650818] text-white font-semibold px-6 py-3.5 rounded-2xl shadow-md shadow-[#800B20]/20 transition-all cursor-pointer"
              >
                Découvrir le catalogue
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#livraison"
                className="inline-flex items-center gap-2 bg-zinc-100 hover:bg-zinc-200/80 text-[#111317] font-semibold px-5 py-3.5 rounded-2xl transition-colors"
              >
                <Truck className="w-4 h-4 text-[#800B20]" />
                Tarifs 58 Wilayas
              </a>
            </div>

            {/* Trust Grid matching Instagram Bio */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="rounded-2xl bg-[#FAFAFB] border border-zinc-200/80 p-3">
                <Truck className="w-4 h-4 text-[#800B20] mb-1.5" />
                <div className="text-xs font-bold text-[#111317]">58 Wilayas</div>
                <div className="text-[11px] text-zinc-500">Stop Desk &amp; Domicile</div>
              </div>
              <div className="rounded-2xl bg-[#FDF2F4]/70 border border-[#800B20]/15 p-3">
                <GraduationCap className="w-4 h-4 text-[#800B20] mb-1.5" />
                <div className="text-xs font-bold text-[#800B20]">0 DA Universités</div>
                <div className="text-[11px] text-zinc-600">Gratuit à Alger</div>
              </div>
              <div className="rounded-2xl bg-[#FAFAFB] border border-zinc-200/80 p-3">
                <ShieldCheck className="w-4 h-4 text-[#800B20] mb-1.5" />
                <div className="text-xs font-bold text-[#111317]">Cash Delivery</div>
                <div className="text-[11px] text-zinc-500">Payez à réception</div>
              </div>
              <div className="rounded-2xl bg-[#FAFAFB] border border-zinc-200/80 p-3">
                <MessageCircle className="w-4 h-4 text-[#800B20] mb-1.5" />
                <div className="text-xs font-bold text-[#111317]">Web ou DM</div>
                <div className="text-[11px] text-zinc-500">Commande rapide</div>
              </div>
            </div>
          </div>

          {/* Right Editorial Studio Showcase */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl bg-[#F5F5F7] border border-zinc-200/80 overflow-hidden shadow-lg shadow-zinc-900/5">
              <img
                src="/images/hero-studio.jpg"
                alt="Collection d'accessoires Phone & PC TOTECH.DZ"
                className="w-full h-[300px] sm:h-[380px] object-cover"
              />

              {/* Floating Free University Delivery Badge */}
              <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md border border-zinc-200 rounded-2xl px-3.5 py-2 shadow-sm flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-[#111317]">
                  Livraison gratuite universités d’Alger
                </span>
              </div>

              {/* Floating Promo Deal Card from @totech.dz */}
              {featuredPromoProduct && (
                <button
                  type="button"
                  onClick={() => onQuickView(featuredPromoProduct)}
                  className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-[310px] text-left bg-white/95 hover:bg-white backdrop-blur-md border border-zinc-200 rounded-2xl p-3 shadow-lg transition-transform hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={featuredPromoProduct.image}
                      alt={featuredPromoProduct.name}
                      className="w-16 h-16 rounded-xl object-cover bg-[#F5F5F7] border border-zinc-100 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#800B20] bg-[#FDF2F4] px-2 py-0.5 rounded-full mb-1">
                        <Sparkles className="w-2.5 h-2.5" /> Promo Fin d’Année
                      </div>
                      <div className="text-xs font-bold text-[#111317] truncate">
                        {featuredPromoProduct.name}
                      </div>
                      <div className="flex items-baseline gap-2 mt-0.5">
                        <span className="text-sm font-extrabold text-[#800B20] tabular-nums">
                          {formatDA(featuredPromoProduct.price)}
                        </span>
                        {featuredPromoProduct.originalPrice && (
                          <span className="text-xs text-zinc-400 line-through tabular-nums">
                            {formatDA(featuredPromoProduct.originalPrice)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Instagram Story Highlights Strip */}
        <div className="mt-10 pt-7 border-t border-zinc-100">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              À la une @totech.dz
            </span>
            <span className="text-xs text-zinc-500 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#800B20]" />
              Cliquez pour accéder directement
            </span>
          </div>
          <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto pb-2">
            {highlights.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectHighlight(item.id)}
                className="group flex flex-col items-center shrink-0 cursor-pointer"
              >
                <div
                  className={`w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full p-[2.5px] bg-gradient-to-tr ${item.ring} group-hover:scale-105 transition-transform`}
                >
                  <div className="w-full h-full rounded-full bg-white flex items-center justify-center border-2 border-white shadow-inner text-2xl">
                    {item.emoji}
                  </div>
                </div>
                <span className="mt-2 text-xs font-bold text-[#111317] group-hover:text-[#800B20] transition-colors">
                  {item.label}
                </span>
                <span className="text-[10px] text-zinc-500">{item.sub}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
