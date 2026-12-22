import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  PackageCheck,
  PackageSearch,
  Search,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import type { Order } from '../types';
import { formatDA, formatDeliveryLabel, ORDER_STATUS_META } from '../utils/format';

interface TrackOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTrack: (ref: string, phone?: string) => Promise<Order>;
}

export const TrackOrderModal: React.FC<TrackOrderModalProps> = ({
  isOpen,
  onClose,
  onTrack,
}) => {
  const [refInput, setRefInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<Order | null>(null);

  if (!isOpen) return null;

  const runSearch = async (refVal: string, phoneVal?: string) => {
    setError('');
    setLoading(true);
    try {
      const result = await onTrack(refVal, phoneVal);
      setOrder(result);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : 'Commande introuvable.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refInput.trim()) return;
    await runSearch(refInput.trim(), phoneInput.trim() || undefined);
  };

  const steps = [
    { label: 'Commande reçue', icon: Clock },
    { label: 'Confirmée', icon: CheckCircle2 },
    { label: 'En livraison', icon: Truck },
    { label: 'Livrée', icon: PackageCheck },
  ];

  const meta = order ? ORDER_STATUS_META[order.status] : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-zinc-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <PackageSearch className="w-5 h-5 text-[#800B20]" />
            <div>
              <h2 className="font-bold text-lg text-[#111317]">Suivi de commande</h2>
              <p className="text-xs text-zinc-500">
                Vérifiez l’état de votre colis TOTECH.DZ en temps réel
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="w-9 h-9 rounded-full hover:bg-zinc-100 flex items-center justify-center text-zinc-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Référence commande *
                </label>
                <input
                  required
                  value={refInput}
                  onChange={(e) => setRefInput(e.target.value.toUpperCase())}
                  placeholder="Ex: TT-2026-1001"
                  className="w-full px-3.5 py-2.5 text-sm font-bold uppercase rounded-xl border border-zinc-200 focus:border-[#800B20] focus:outline-hidden tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Téléphone (optionnel)
                </label>
                <input
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="Ex: 0551489203"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 focus:border-[#800B20] focus:outline-hidden tabular-nums"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setRefInput('TT-2026-1001');
                  setPhoneInput('0551489203');
                  runSearch('TT-2026-1001', '0551489203');
                }}
                className="text-xs font-semibold text-[#800B20] hover:underline cursor-pointer"
              >
                Tester avec la commande exemple (TT-2026-1001)
              </button>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 bg-[#800B20] hover:bg-[#650818] text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                {loading ? 'Recherche...' : 'Rechercher'}
              </button>
            </div>
          </form>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 text-xs font-medium">
              {error}
            </div>
          )}

          {order && meta && (
            <div className="bg-[#FAFAFB] border border-zinc-200 rounded-2xl p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-zinc-500">Commande</div>
                  <div className="text-lg font-extrabold text-[#111317] tabular-nums">
                    {order.ref}
                  </div>
                </div>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${meta.badgeClass}`}
                >
                  {meta.label}
                </span>
              </div>

              {/* Progress Stepper */}
              {order.status === 'cancelled' ? (
                <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3 text-xs font-semibold">
                  <XCircle className="w-4 h-4" />
                  Cette commande a été annulée. Contactez @totech.dz pour toute question.
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  {steps.map((st, idx) => {
                    const Icon = st.icon;
                    const active = idx <= meta.stepIndex;
                    return (
                      <div key={st.label} className="text-center">
                        <div
                          className={`w-9 h-9 rounded-full mx-auto flex items-center justify-center border transition-colors ${
                            active
                              ? 'bg-[#800B20] border-[#800B20] text-white'
                              : 'bg-white border-zinc-200 text-zinc-400'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div
                          className={`text-[11px] mt-1.5 font-semibold ${
                            active ? 'text-[#111317]' : 'text-zinc-400'
                          }`}
                        >
                          {st.label}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-3 text-xs bg-white rounded-xl border border-zinc-200 p-3.5">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#800B20] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-[#111317]">
                      {order.wilayaCode} — {order.wilayaName}
                    </div>
                    <div className="text-zinc-500">
                      {order.universityName || formatDeliveryLabel(order.deliveryMode)}
                    </div>
                  </div>
                </div>
                <div className="sm:text-right">
                  <div className="text-zinc-500">Total à la livraison</div>
                  <div className="text-base font-extrabold text-[#800B20] tabular-nums">
                    {formatDA(order.total)}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                {order.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between text-xs bg-white rounded-xl border border-zinc-100 px-3 py-2"
                  >
                    <span>
                      {item.quantity}x <strong>{item.name}</strong> ({item.color})
                    </span>
                    <span className="font-bold tabular-nums">
                      {formatDA(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
