import React from 'react';
import { Facebook, GraduationCap, Instagram, MapPin, ShieldCheck, Truck } from 'lucide-react';
import { TotechLogo } from './TotechLogo';

interface FooterProps {
  onOpenTrack: () => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenTrack, onOpenAdmin }) => {
  return (
    <footer className="bg-[#111317] text-zinc-300 border-t border-white/10 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 space-y-4">
          <TotechLogo size="md" variant="light" />
          <p className="text-sm text-zinc-400 max-w-md leading-relaxed">
            Boutique algérienne spécialisée dans la vente d’accessoires Téléphone &amp; PC. Commandez en ligne ou par message, payez uniquement à la réception.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="https://www.instagram.com/totech.dz/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-[#800B20] text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors"
            >
              <Instagram className="w-4 h-4" />
              @totech.dz
            </a>
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-[#800B20] text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors"
            >
              <Facebook className="w-4 h-4" />
              Totech Dz
            </a>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <h4 className="font-bold text-white uppercase tracking-wider text-xs">Navigation</h4>
          <ul className="space-y-2 text-zinc-400">
            <li>
              <a href="#catalogue" className="hover:text-white transition-colors">
                Catalogue Phone &amp; PC
              </a>
            </li>
            <li>
              <a href="#livraison" className="hover:text-white transition-colors">
                Prix Livraison 58 Wilayas
              </a>
            </li>
            <li>
              <a href="#avis" className="hover:text-white transition-colors">
                Feed Back Clients
              </a>
            </li>
            <li>
              <button
                type="button"
                onClick={onOpenTrack}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Suivi de commande
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-rose-400" />
                Espace Gérant
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-3 text-sm">
          <h4 className="font-bold text-white uppercase tracking-wider text-xs">Engagements</h4>
          <ul className="space-y-2.5 text-xs text-zinc-400">
            <li className="flex items-start gap-2">
              <Truck className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>Livraison rapide dans les 58 wilayas d’Algérie</span>
            </li>
            <li className="flex items-start gap-2">
              <GraduationCap className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>Livraison 100% gratuite aux universités d’Alger</span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>Alger &amp; Expédition nationale Stop Desk / Domicile</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 px-4 text-center text-xs text-zinc-500">
        © {new Date().getFullYear()} TOTECH.DZ — Accessoires Phone &amp; PC en Algérie. Tous droits réservés.
      </div>
    </footer>
  );
};
