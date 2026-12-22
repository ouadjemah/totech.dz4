import React, { useMemo, useState } from 'react';
import {
  Building2,
  Clock,
  GraduationCap,
  Home,
  MapPin,
  Search,
  Truck,
} from 'lucide-react';
import type { University, Wilaya } from '../types';
import { formatDA } from '../utils/format';

interface DeliverySectionProps {
  wilayas: Wilaya[];
  universities: University[];
  selectedWilayaCode: string;
  onSelectWilaya: (code: string) => void;
}

export const DeliverySection: React.FC<DeliverySectionProps> = ({
  wilayas,
  universities,
  selectedWilayaCode,
  onSelectWilaya,
}) => {
  const [zoneFilter, setZoneFilter] = useState<'Toutes' | 'Centre' | 'Est' | 'Ouest' | 'Sud'>('Toutes');
  const [wilayaSearch, setWilayaSearch] = useState('');

  const activeWilaya = useMemo(
    () => wilayas.find((w) => w.code === selectedWilayaCode) || wilayas.find((w) => w.code === '16') || wilayas[0],
    [wilayas, selectedWilayaCode]
  );

  const filteredWilayas = useMemo(() => {
    return wilayas.filter((w) => {
      const matchesZone = zoneFilter === 'Toutes' || w.zone === zoneFilter;
      const q = wilayaSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        w.name.toLowerCase().includes(q) ||
        w.code.includes(q) ||
        w.arabic.includes(q);
      return matchesZone && matchesQuery;
    });
  }, [wilayas, zoneFilter, wilayaSearch]);

  if (!activeWilaya) return null;

  return (
    <section id="livraison" className="py-12 sm:py-16 bg-white border-y border-zinc-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#800B20]">
              <Truck className="w-4 h-4" /> Highlight “Prix Livraison”
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#111317] mt-1">
              Livraison 58 Wilayas &amp; Gratuite aux Universités d’Alger
            </h2>
            <p className="text-sm text-zinc-500 mt-1 max-w-2xl">
              Vérifiez instantanément le tarif Stop Desk ou À Domicile pour votre wilaya. Paiement en espèces à la réception du colis.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Left: Interactive Wilaya Calculator + Free Algiers Universities */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-[#FAFAFB] border border-zinc-200/90 rounded-3xl p-5 sm:p-6">
              <label
                htmlFor="wilaya-calc-select"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2"
              >
                Simulez votre wilaya (01 – 58)
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#800B20] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="wilaya-calc-select"
                  value={activeWilaya.code}
                  onChange={(e) => onSelectWilaya(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-zinc-200 text-sm font-bold text-[#111317] focus:border-[#800B20] focus:outline-hidden cursor-pointer"
                >
                  {wilayas.map((w) => (
                    <option key={w.code} value={w.code}>
                      {w.code} — {w.name} ({w.arabic})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="bg-white rounded-2xl border border-zinc-200 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-500">
                    <Building2 className="w-3.5 h-3.5 text-[#800B20]" />
                    Stop Desk (Bureau)
                  </div>
                  <div className="text-xl font-extrabold text-[#111317] mt-1 tabular-nums">
                    {formatDA(activeWilaya.stopDeskPrice)}
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-zinc-200 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-500">
                    <Home className="w-3.5 h-3.5 text-[#800B20]" />
                    À Domicile
                  </div>
                  <div className="text-xl font-extrabold text-[#111317] mt-1 tabular-nums">
                    {formatDA(activeWilaya.homeDeliveryPrice)}
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-xs text-zinc-600 bg-white rounded-xl border border-zinc-200 px-3.5 py-2.5">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Clock className="w-3.5 h-3.5 text-[#800B20]" />
                  Délai estimé ({activeWilaya.zone})
                </span>
                <strong className="text-[#111317]">{activeWilaya.delay}</strong>
              </div>
            </div>

            {/* Free Algiers University Card */}
            <div className="bg-[#FDF2F4] border border-[#800B20]/25 rounded-3xl p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 bg-[#800B20] text-white px-2.5 py-1 rounded-full text-[11px] font-bold">
                    <GraduationCap className="w-3.5 h-3.5" />
                    0 DA — التوصيل باطل للجامعات
                  </span>
                  <h3 className="text-lg font-bold text-[#111317] mt-2">
                    Livraison 100% gratuite aux Universités d’Alger
                  </h3>
                </div>
              </div>
              <p className="text-xs text-zinc-700 mt-1.5 leading-relaxed">
                Étudiant(e) à Alger ? Sélectionnez la Wilaya <strong>16 - Alger</strong> puis votre pôle universitaire au checkout pour payer <strong>0 DA</strong> de livraison :
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mt-3">
                {universities.map((uni) => (
                  <div
                    key={uni.id}
                    className="bg-white/90 border border-[#800B20]/15 rounded-xl px-2.5 py-2 text-[11px] font-semibold text-[#111317]"
                  >
                    <div>{uni.name}</div>
                    <div className="text-[10px] text-zinc-500 font-normal">{uni.commune}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Searchable 58 Wilayas Table */}
          <div className="lg:col-span-7 bg-[#FAFAFB] border border-zinc-200/90 rounded-3xl p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={wilayaSearch}
                  onChange={(e) => setWilayaSearch(e.target.value)}
                  placeholder="Rechercher une wilaya (ex: Oran, 16, تيزي وزو)..."
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-zinc-200 rounded-xl focus:border-[#800B20] focus:outline-hidden"
                />
              </div>

              <div className="flex flex-wrap gap-1">
                {(['Toutes', 'Centre', 'Est', 'Ouest', 'Sud'] as const).map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => setZoneFilter(z)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      zoneFilter === z
                        ? 'bg-[#800B20] text-white'
                        : 'bg-white border border-zinc-200 text-zinc-600 hover:text-[#111317]'
                    }`}
                  >
                    {z}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden">
              <div className="max-h-[420px] overflow-y-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead className="sticky top-0 bg-zinc-50 border-b border-zinc-200 text-[11px] uppercase tracking-wider text-zinc-500">
                    <tr>
                      <th className="py-3 px-4 font-bold">Wilaya</th>
                      <th className="py-3 px-3 font-bold">Stop Desk</th>
                      <th className="py-3 px-3 font-bold">Domicile</th>
                      <th className="py-3 px-4 font-bold hidden sm:table-cell">Délai</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {filteredWilayas.map((w) => {
                      const isSelected = w.code === activeWilaya.code;
                      return (
                        <tr
                          key={w.code}
                          onClick={() => onSelectWilaya(w.code)}
                          className={`cursor-pointer transition-colors ${
                            isSelected ? 'bg-[#FDF2F4]' : 'hover:bg-zinc-50'
                          }`}
                        >
                          <td className="py-2.5 px-4 font-semibold text-[#111317]">
                            <span className="inline-block w-6 font-bold text-[#800B20] tabular-nums">
                              {w.code}
                            </span>
                            {w.name}
                            {w.freeUniversityDelivery && (
                              <span className="ml-2 inline-block text-[10px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">
                                0 DA Univ.
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 font-bold text-[#111317] tabular-nums">
                            {formatDA(w.stopDeskPrice)}
                          </td>
                          <td className="py-2.5 px-3 text-zinc-600 font-medium tabular-nums">
                            {formatDA(w.homeDeliveryPrice)}
                          </td>
                          <td className="py-2.5 px-4 text-zinc-500 hidden sm:table-cell">
                            {w.delay}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
