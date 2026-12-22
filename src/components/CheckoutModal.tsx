import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  GraduationCap,
  Home,
  Instagram,
  Printer,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { CartItem, DeliveryMode, Order, University, Wilaya } from '../types';
import { buildInstagramOrderMessage, formatDA, formatDeliveryLabel } from '../utils/format';

interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  wilayas: Wilaya[];
  universities: University[];
  initialWilayaCode: string;
  promoCode: string | null;
  promoDiscount: number;
  onClose: () => void;
  onSubmitOrder: (payload: {
    customerName: string;
    phone: string;
    wilayaCode: string;
    deliveryMode: DeliveryMode;
    universityId: string | null;
    address: string;
    items: { productId: string; color: string; quantity: number }[];
    promoCode: string | null;
    notes: string;
  }) => Promise<Order>;
  onOrderSuccess: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  items,
  wilayas,
  universities,
  initialWilayaCode,
  promoCode,
  promoDiscount,
  onClose,
  onSubmitOrder,
  onOrderSuccess,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [wilayaCode, setWilayaCode] = useState(initialWilayaCode || '16');
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>(
    (initialWilayaCode || '16') === '16' ? 'university' : 'stopdesk'
  );
  const [universityId, setUniversityId] = useState(universities[0]?.id || 'usthb');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setWilayaCode(initialWilayaCode || '16');
      setDeliveryMode((initialWilayaCode || '16') === '16' ? 'university' : 'stopdesk');
      setError('');
    } else {
      setConfirmedOrder(null);
    }
  }, [isOpen, initialWilayaCode]);

  const selectedWilaya = useMemo(
    () => wilayas.find((w) => w.code === wilayaCode) || wilayas[0],
    [wilayas, wilayaCode]
  );

  const selectedUniversity = useMemo(
    () => universities.find((u) => u.id === universityId),
    [universities, universityId]
  );

  if (!isOpen) return null;

  const isAlgiers = wilayaCode === '16';
  const effectiveMode: DeliveryMode = !isAlgiers && deliveryMode === 'university' ? 'stopdesk' : deliveryMode;

  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const deliveryFee =
    effectiveMode === 'university' && isAlgiers
      ? 0
      : effectiveMode === 'home'
        ? selectedWilaya?.homeDeliveryPrice ?? 600
        : selectedWilaya?.stopDeskPrice ?? 450;

  const grandTotal = Math.max(0, subtotal - promoDiscount + deliveryFee);

  const handleWilayaChange = (newCode: string) => {
    setWilayaCode(newCode);
    if (newCode !== '16' && deliveryMode === 'university') {
      setDeliveryMode('stopdesk');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const order = await onSubmitOrder({
        customerName,
        phone,
        wilayaCode,
        deliveryMode: effectiveMode,
        universityId: effectiveMode === 'university' ? universityId : null,
        address:
          effectiveMode === 'university' && !address.trim() && selectedUniversity
            ? `Remise campus ${selectedUniversity.name}`
            : address,
        items: items.map((i) => ({
          productId: i.product.id,
          color: i.color,
          quantity: i.quantity,
        })),
        promoCode,
        notes,
      });
      setConfirmedOrder(order);
      onOrderSuccess(order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la validation.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyInstagramOrder = async () => {
    const text = buildInstagramOrderMessage({
      items,
      customerName,
      phone,
      wilayaLabel: `${selectedWilaya.code} - ${selectedWilaya.name}`,
      deliveryMode: effectiveMode,
      universityName: selectedUniversity?.name,
      address,
      subtotal,
      discount: promoDiscount,
      deliveryFee,
      total: grandTotal,
      promoCode,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-4xl w-full max-h-[93vh] overflow-y-auto shadow-2xl border border-zinc-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Confirmed Receipt Screen */}
        {confirmedOrder ? (
          <div className="p-6 sm:p-10">
            <div className="max-w-xl mx-auto text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#800B20]">
                Commande enregistrée avec succès
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#111317] mt-1">
                Merci {confirmedOrder.customerName} !
              </h2>
              <p className="text-sm text-zinc-600 mt-2">
                Conservez votre numéro de suivi pour vérifier l’avancement de votre colis à tout moment :
              </p>

              <div className="mt-4 inline-flex items-center gap-3 bg-[#FDF2F4] border border-[#800B20]/25 rounded-2xl px-6 py-3">
                <span className="text-xs font-semibold text-zinc-600">Référence :</span>
                <span className="text-xl font-extrabold text-[#800B20] tracking-wider tabular-nums">
                  {confirmedOrder.ref}
                </span>
              </div>
            </div>

            <div className="mt-8 bg-[#FAFAFB] border border-zinc-200 rounded-2xl p-5 space-y-3 text-sm max-w-2xl mx-auto">
              <div className="flex flex-wrap justify-between gap-2 pb-3 border-b border-zinc-200">
                <div>
                  <span className="text-xs text-zinc-500">Destination</span>
                  <div className="font-bold text-[#111317]">
                    {confirmedOrder.wilayaCode} — {confirmedOrder.wilayaName}
                  </div>
                  <div className="text-xs text-zinc-600">{confirmedOrder.address}</div>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-xs text-zinc-500">Mode &amp; Paiement</span>
                  <div className="font-bold text-[#800B20]">
                    {formatDeliveryLabel(confirmedOrder.deliveryMode)}
                  </div>
                  <div className="text-xs text-zinc-600">Paiement en espèces à réception</div>
                </div>
              </div>

              <div className="space-y-2">
                {confirmedOrder.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between text-xs sm:text-sm">
                    <span>
                      {it.quantity}x <strong>{it.name}</strong> ({it.color})
                    </span>
                    <span className="font-bold tabular-nums">{formatDA(it.price * it.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-zinc-200 space-y-1">
                <div className="flex justify-between text-xs text-zinc-600">
                  <span>Livraison</span>
                  <span className="font-semibold">
                    {confirmedOrder.deliveryFee === 0 ? 'GRATUITE (0 DA)' : formatDA(confirmedOrder.deliveryFee)}
                  </span>
                </div>
                {confirmedOrder.discount > 0 && (
                  <div className="flex justify-between text-xs text-emerald-700">
                    <span>Remise ({confirmedOrder.promoCode})</span>
                    <span className="font-semibold">-{formatDA(confirmedOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-extrabold text-[#111317] pt-1">
                  <span>Total à payer à la livraison</span>
                  <span className="text-[#800B20] tabular-nums">{formatDA(confirmedOrder.total)}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 hover:bg-zinc-50 text-xs font-bold text-[#111317] cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Imprimer le reçu
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  onClose();
                }}
                className="bg-[#800B20] hover:bg-[#650818] text-white text-xs font-bold px-6 py-2.5 rounded-xl cursor-pointer"
              >
                Retour à la boutique
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-[#111317]">
                  Finaliser votre commande TOTECH.DZ
                </h2>
                <p className="text-xs text-zinc-500">
                  Paiement à la livraison dans les 58 wilayas • Aucune carte bancaire requise
                </p>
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

            <form onSubmit={handleSubmit} className="grid md:grid-cols-12 gap-6 p-6">
              {/* Form Left */}
              <div className="md:col-span-7 space-y-4">
                {error && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 text-xs font-medium">
                    {error}
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      Nom et Prénom *
                    </label>
                    <input
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ex: Amine Khelifi"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 focus:border-[#800B20] focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      Numéro de téléphone (Algérie) *
                    </label>
                    <input
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0550 12 34 56"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 focus:border-[#800B20] focus:outline-hidden tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    Wilaya (58 Wilayas) *
                  </label>
                  <select
                    value={wilayaCode}
                    onChange={(e) => handleWilayaChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-semibold rounded-xl border border-zinc-200 focus:border-[#800B20] focus:outline-hidden cursor-pointer"
                  >
                    {wilayas.map((w) => (
                      <option key={w.code} value={w.code}>
                        {w.code} — {w.name} ({w.arabic})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Delivery Mode Picker */}
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-2">
                    Mode de livraison *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {isAlgiers && (
                      <button
                        type="button"
                        onClick={() => setDeliveryMode('university')}
                        className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                          effectiveMode === 'university'
                            ? 'bg-[#FDF2F4] border-[#800B20] ring-1 ring-[#800B20]'
                            : 'bg-white border-zinc-200 hover:border-zinc-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <GraduationCap className="w-4 h-4 text-[#800B20]" />
                          <span className="text-[11px] font-extrabold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                            0 DA
                          </span>
                        </div>
                        <div className="text-xs font-bold text-[#111317] mt-1.5">
                          Université d’Alger
                        </div>
                        <div className="text-[10px] text-zinc-500">Livraison gratuite</div>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setDeliveryMode('stopdesk')}
                      className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                        effectiveMode === 'stopdesk'
                          ? 'bg-[#FDF2F4] border-[#800B20] ring-1 ring-[#800B20]'
                          : 'bg-white border-zinc-200 hover:border-zinc-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <Building2 className="w-4 h-4 text-[#800B20]" />
                        <span className="text-xs font-extrabold text-[#111317] tabular-nums">
                          {formatDA(selectedWilaya?.stopDeskPrice ?? 450)}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-[#111317] mt-1.5">Stop Desk</div>
                      <div className="text-[10px] text-zinc-500">Retrait bureau</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeliveryMode('home')}
                      className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                        effectiveMode === 'home'
                          ? 'bg-[#FDF2F4] border-[#800B20] ring-1 ring-[#800B20]'
                          : 'bg-white border-zinc-200 hover:border-zinc-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <Home className="w-4 h-4 text-[#800B20]" />
                        <span className="text-xs font-extrabold text-[#111317] tabular-nums">
                          {formatDA(selectedWilaya?.homeDeliveryPrice ?? 650)}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-[#111317] mt-1.5">À Domicile</div>
                      <div className="text-[10px] text-zinc-500">{selectedWilaya?.delay}</div>
                    </button>
                  </div>
                </div>

                {effectiveMode === 'university' && isAlgiers && (
                  <div>
                    <label className="block text-xs font-bold text-[#800B20] mb-1">
                      Choisissez votre Université / Campus à Alger *
                    </label>
                    <select
                      value={universityId}
                      onChange={(e) => setUniversityId(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm font-semibold rounded-xl border border-[#800B20]/40 bg-[#FDF2F4]/40 focus:border-[#800B20] focus:outline-hidden cursor-pointer"
                    >
                      {universities.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} — ({u.commune})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    {effectiveMode === 'university'
                      ? 'Précision rendez-vous campus (facultatif)'
                      : effectiveMode === 'home'
                        ? 'Commune & Adresse complète *'
                        : 'Commune souhaitée (facultatif)'}
                  </label>
                  <input
                    required={effectiveMode === 'home'}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={
                      effectiveMode === 'university'
                        ? 'Ex: Portail principal / Bibliothèque centrale'
                        : 'Ex: Bab Ezzouar, Cité 5 Juillet...'
                    }
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 focus:border-[#800B20] focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    Note ou modèle de téléphone (facultatif)
                  </label>
                  <input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ex: iPhone 14 Pro, disponible après 14h..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 focus:border-[#800B20] focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Order Summary Right */}
              <div className="md:col-span-5">
                <div className="bg-[#FAFAFB] border border-zinc-200 rounded-2xl p-5 space-y-4 sticky top-4">
                  <h3 className="font-bold text-base text-[#111317]">Récapitulatif</h3>

                  <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
                    {items.map((item) => (
                      <div
                        key={`${item.product.id}-${item.color}`}
                        className="flex items-center gap-3 text-xs"
                      >
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-11 h-11 rounded-lg object-cover bg-[#F5F5F7] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-[#111317] truncate">
                            {item.quantity}x {item.product.name}
                          </div>
                          <div className="text-zinc-500">{item.color}</div>
                        </div>
                        <span className="font-bold tabular-nums">
                          {formatDA(item.product.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-zinc-200 pt-3 space-y-2 text-xs sm:text-sm">
                    <div className="flex justify-between text-zinc-600">
                      <span>Sous-total articles</span>
                      <span className="font-semibold tabular-nums">{formatDA(subtotal)}</span>
                    </div>
                    {promoDiscount > 0 && (
                      <div className="flex justify-between text-emerald-700 font-semibold">
                        <span>Code {promoCode}</span>
                        <span className="tabular-nums">-{formatDA(promoDiscount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-zinc-600">
                      <span>Livraison ({selectedWilaya?.name})</span>
                      <span
                        className={`font-bold tabular-nums ${
                          deliveryFee === 0 ? 'text-emerald-700' : 'text-[#111317]'
                        }`}
                      >
                        {deliveryFee === 0 ? 'GRATUITE (0 DA)' : formatDA(deliveryFee)}
                      </span>
                    </div>
                    <div className="flex justify-between text-base sm:text-lg font-extrabold text-[#111317] pt-2 border-t border-zinc-200">
                      <span>Total à payer</span>
                      <span className="text-[#800B20] tabular-nums">{formatDA(grandTotal)}</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || items.length === 0}
                    className="w-full inline-flex items-center justify-center gap-2 bg-[#800B20] hover:bg-[#650818] disabled:bg-zinc-300 text-white font-bold text-sm py-3.5 px-4 rounded-xl shadow-md shadow-[#800B20]/20 transition-all cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    {submitting ? 'Validation en cours...' : 'Confirmer la commande'}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyInstagramOrder}
                    className="w-full inline-flex items-center justify-center gap-2 bg-white hover:bg-zinc-100 border border-zinc-200 text-[#111317] text-xs font-semibold py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
                  >
                    {copiedSummary ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" />
                        Commande copiée ! Collez en DM @totech.dz
                      </>
                    ) : (
                      <>
                        <Instagram className="w-4 h-4 text-[#800B20]" />
                        <Copy className="w-3.5 h-3.5 text-zinc-400" />
                        Commander par message Instagram
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
