import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Box,
  GraduationCap,
  Lock,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import type { AdminStats, Order, OrderStatus, Product, Wilaya } from '../types';
import { formatDA, formatDeliveryLabel, ORDER_STATUS_META } from '../utils/format';

interface AdminModalProps {
  isOpen: boolean;
  products: Product[];
  wilayas: Wilaya[];
  onClose: () => void;
  onRefreshStorefront: () => Promise<void>;
}

export const AdminModal: React.FC<AdminModalProps> = ({
  isOpen,
  products,
  wilayas,
  onClose,
  onRefreshStorefront,
}) => {
  const [pin, setPin] = useState('');
  const [authedPin, setAuthedPin] = useState<string | null>(null);
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<'stats' | 'orders' | 'products' | 'wilayas'>('stats');

  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [actionMsg, setActionMsg] = useState('');

  // New Product form
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<Product['category']>('Téléphone');
  const [newDevice, setNewDevice] = useState('Phone');
  const [newPrice, setNewPrice] = useState('');
  const [newOrigPrice, setNewOrigPrice] = useState('');
  const [newStock, setNewStock] = useState('15');
  const [newDesc, setNewDesc] = useState('');

  const loadAdminData = async (validPin: string) => {
    const headers = { 'x-admin-pin': validPin };
    const [ordersRes, statsRes] = await Promise.all([
      fetch('/api/orders', { headers }),
      fetch('/api/stats', { headers }),
    ]);
    if (ordersRes.ok) setOrders(await ordersRes.json());
    if (statsRes.ok) setStats(await statsRes.json());
  };

  useEffect(() => {
    if (isOpen && authedPin) {
      loadAdminData(authedPin);
    }
  }, [isOpen, authedPin]);

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const res = await fetch('/api/admin/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin }),
    });
    if (res.ok) {
      setAuthedPin(pin);
      await loadAdminData(pin);
    } else {
      const data = await res.json();
      setAuthError(data.error || 'Code PIN incorrect.');
    }
  };

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    if (!authedPin) return;
    const res = await fetch(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-pin': authedPin,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadAdminData(authedPin);
      setActionMsg('Statut de commande mis à jour.');
      setTimeout(() => setActionMsg(''), 2500);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authedPin) return;
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-pin': authedPin,
      },
      body: JSON.stringify({
        name: newName,
        category: newCategory,
        deviceGroup: newDevice,
        price: Number(newPrice),
        originalPrice: newOrigPrice ? Number(newOrigPrice) : null,
        stock: Number(newStock),
        shortDescription: newDesc,
        featured: true,
      }),
    });
    if (res.ok) {
      setNewName('');
      setNewPrice('');
      setNewOrigPrice('');
      setNewDesc('');
      setShowAddProduct(false);
      await Promise.all([onRefreshStorefront(), loadAdminData(authedPin)]);
      setActionMsg('Produit ajouté au catalogue en direct !');
      setTimeout(() => setActionMsg(''), 3000);
    }
  };

  const handleQuickStockOrPrice = async (
    productId: string,
    patch: { stock?: number; price?: number }
  ) => {
    if (!authedPin) return;
    const res = await fetch(`/api/products/${productId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-pin': authedPin,
      },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await Promise.all([onRefreshStorefront(), loadAdminData(authedPin)]);
      setActionMsg('Produit mis à jour.');
      setTimeout(() => setActionMsg(''), 2000);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!authedPin) return;
    const res = await fetch(`/api/products/${productId}`, {
      method: 'DELETE',
      headers: { 'x-admin-pin': authedPin },
    });
    if (res.ok) {
      await Promise.all([onRefreshStorefront(), loadAdminData(authedPin)]);
    }
  };

  const handleWilayaPriceChange = async (
    code: string,
    field: 'stopDeskPrice' | 'homeDeliveryPrice',
    value: number
  ) => {
    if (!authedPin) return;
    const res = await fetch(`/api/wilayas/${code}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-pin': authedPin,
      },
      body: JSON.stringify({ [field]: value }),
    });
    if (res.ok) {
      await onRefreshStorefront();
      setActionMsg(`Tarif wilaya ${code} enregistré.`);
      setTimeout(() => setActionMsg(''), 2000);
    }
  };

  const filteredOrders =
    statusFilter === 'all' ? orders : orders.filter((o) => o.status === statusFilter);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-6xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-zinc-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#111317] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#800B20] flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-base sm:text-lg">Espace Gérant — TOTECH.DZ</h2>
              <p className="text-xs text-zinc-400">
                Gestion des commandes, catalogue Phone &amp; PC et tarifs 58 Wilayas
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!authedPin ? (
          <form onSubmit={handleLogin} className="p-8 sm:p-12 max-w-md mx-auto w-full text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#FDF2F4] text-[#800B20] flex items-center justify-center mx-auto">
              <Lock className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-[#111317]">Accès Gérant @totech.dz</h3>
            <p className="text-xs text-zinc-500">
              Saisissez le code PIN administrateur pour gérer votre boutique.{' '}
              <span className="font-bold text-[#800B20]">(Code démo : 2026)</span>
            </p>
            {authError && (
              <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-2.5">
                {authError}
              </div>
            )}
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Code PIN (2026)"
              className="w-full text-center tracking-widest font-bold text-lg px-4 py-3 rounded-xl border border-zinc-200 focus:border-[#800B20] focus:outline-hidden"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPin('2026')}
                className="flex-1 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-bold py-3 rounded-xl cursor-pointer"
              >
                Remplir 2026
              </button>
              <button
                type="submit"
                className="flex-1 bg-[#800B20] hover:bg-[#650818] text-white text-xs font-bold py-3 rounded-xl cursor-pointer"
              >
                Déverrouiller
              </button>
            </div>
          </form>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Tabs */}
            <div className="px-6 py-3 border-b border-zinc-200 bg-zinc-50 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'stats', label: 'Tableau de bord', icon: BarChart3 },
                  { id: 'orders', label: `Commandes (${orders.length})`, icon: ShoppingBag },
                  { id: 'products', label: `Produits (${products.length})`, icon: Box },
                  { id: 'wilayas', label: 'Tarifs 58 Wilayas', icon: Truck },
                ].map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id as typeof activeTab)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                        activeTab === t.id
                          ? 'bg-[#800B20] text-white'
                          : 'bg-white border border-zinc-200 text-zinc-700 hover:text-[#111317]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {t.label}
                    </button>
                  );
                })}
              </div>
              {actionMsg && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                  {actionMsg}
                </span>
              )}
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === 'stats' && stats && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-[#FAFAFB] border border-zinc-200 rounded-2xl p-4">
                      <div className="text-xs text-zinc-500">Chiffre d’affaires validé</div>
                      <div className="text-2xl font-extrabold text-[#111317] mt-1 tabular-nums">
                        {formatDA(stats.totalRevenue)}
                      </div>
                    </div>
                    <div className="bg-[#FAFAFB] border border-zinc-200 rounded-2xl p-4">
                      <div className="text-xs text-zinc-500">Commandes en attente</div>
                      <div className="text-2xl font-extrabold text-[#800B20] mt-1 tabular-nums">
                        {stats.pendingCount}
                      </div>
                    </div>
                    <div className="bg-[#FAFAFB] border border-zinc-200 rounded-2xl p-4">
                      <div className="text-xs text-zinc-500">Livraisons Universités Alger</div>
                      <div className="text-2xl font-extrabold text-emerald-700 mt-1 tabular-nums flex items-center gap-2">
                        <GraduationCap className="w-5 h-5" />
                        {stats.universityDeliveries}
                      </div>
                    </div>
                    <div className="bg-[#FAFAFB] border border-zinc-200 rounded-2xl p-4">
                      <div className="text-xs text-zinc-500">Alertes stock faible (≤ 10)</div>
                      <div className="text-2xl font-extrabold text-amber-600 mt-1 tabular-nums">
                        {stats.lowStockCount}
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border border-zinc-200 rounded-2xl p-5">
                    <h4 className="font-bold text-sm text-[#111317] mb-3">
                      Top Wilayas par volume de commandes
                    </h4>
                    <div className="space-y-2">
                      {stats.topWilayas.map((tw) => (
                        <div key={tw.name} className="flex items-center justify-between text-sm">
                          <span className="font-medium text-zinc-700">{tw.name}</span>
                          <span className="font-bold text-[#800B20] tabular-nums">
                            {tw.count} commande{tw.count > 1 ? 's' : ''}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'orders' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {(['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setStatusFilter(st)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                            statusFilter === st
                              ? 'bg-[#111317] text-white border-[#111317]'
                              : 'bg-white border-zinc-200 text-zinc-600'
                          }`}
                        >
                          {st === 'all' ? 'Toutes' : ORDER_STATUS_META[st].label}
                        </button>
                      )
                    )}
                  </div>

                  <div className="space-y-3">
                    {filteredOrders.map((ord) => {
                      const meta = ORDER_STATUS_META[ord.status];
                      return (
                        <div
                          key={ord.id}
                          className="bg-[#FAFAFB] border border-zinc-200 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-extrabold text-sm text-[#111317] tabular-nums">
                                {ord.ref}
                              </span>
                              <span
                                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${meta.badgeClass}`}
                              >
                                {meta.label}
                              </span>
                              <span className="text-xs text-zinc-500">
                                {new Date(ord.createdAt).toLocaleDateString('fr-DZ')}
                              </span>
                            </div>
                            <div className="text-xs sm:text-sm font-semibold text-zinc-800">
                              {ord.customerName} •{' '}
                              <span className="text-[#800B20] tabular-nums">{ord.phone}</span> •{' '}
                              {ord.wilayaCode} {ord.wilayaName}
                            </div>
                            <div className="text-xs text-zinc-600">
                              {ord.universityName || formatDeliveryLabel(ord.deliveryMode)} — {ord.address}
                            </div>
                            <div className="text-xs text-zinc-700 pt-1">
                              {ord.items.map((i) => `${i.quantity}x ${i.name} (${i.color})`).join(' • ')}
                            </div>
                          </div>

                          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
                            <div className="text-left sm:text-right">
                              <div className="text-xs text-zinc-500">Total</div>
                              <div className="text-base font-extrabold text-[#111317] tabular-nums">
                                {formatDA(ord.total)}
                              </div>
                            </div>
                            <select
                              value={ord.status}
                              onChange={(e) =>
                                handleStatusChange(ord.id, e.target.value as OrderStatus)
                              }
                              className="px-3 py-2 text-xs font-bold rounded-xl border border-zinc-200 bg-white focus:border-[#800B20] cursor-pointer"
                            >
                              <option value="pending">En attente</option>
                              <option value="confirmed">Confirmée</option>
                              <option value="shipped">En livraison</option>
                              <option value="delivered">Livrée</option>
                              <option value="cancelled">Annulée</option>
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'products' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-base text-[#111317]">Gestion du catalogue</h3>
                    <button
                      type="button"
                      onClick={() => setShowAddProduct((v) => !v)}
                      className="inline-flex items-center gap-1.5 bg-[#800B20] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Ajouter un produit
                    </button>
                  </div>

                  {showAddProduct && (
                    <form
                      onSubmit={handleCreateProduct}
                      className="bg-[#FAFAFB] border border-zinc-200 rounded-2xl p-4 grid sm:grid-cols-3 gap-3"
                    >
                      <input
                        required
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="Nom du produit *"
                        className="px-3 py-2 text-xs rounded-xl border border-zinc-200 bg-white"
                      />
                      <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value as Product['category'])}
                        className="px-3 py-2 text-xs rounded-xl border border-zinc-200 bg-white"
                      >
                        <option value="Téléphone">Téléphone</option>
                        <option value="PC & Setup">PC &amp; Setup</option>
                        <option value="Audio">Audio</option>
                        <option value="Charge & Câbles">Charge &amp; Câbles</option>
                        <option value="Protection">Protection</option>
                      </select>
                      <select
                        value={newDevice}
                        onChange={(e) => setNewDevice(e.target.value)}
                        className="px-3 py-2 text-xs rounded-xl border border-zinc-200 bg-white"
                      >
                        <option value="Phone">Phone</option>
                        <option value="PC">PC</option>
                        <option value="Phone & PC">Phone &amp; PC</option>
                      </select>
                      <input
                        required
                        type="number"
                        value={newPrice}
                        onChange={(e) => setNewPrice(e.target.value)}
                        placeholder="Prix (DA) *"
                        className="px-3 py-2 text-xs rounded-xl border border-zinc-200 bg-white"
                      />
                      <input
                        type="number"
                        value={newOrigPrice}
                        onChange={(e) => setNewOrigPrice(e.target.value)}
                        placeholder="Ancien prix (optionnel)"
                        className="px-3 py-2 text-xs rounded-xl border border-zinc-200 bg-white"
                      />
                      <input
                        required
                        type="number"
                        value={newStock}
                        onChange={(e) => setNewStock(e.target.value)}
                        placeholder="Stock *"
                        className="px-3 py-2 text-xs rounded-xl border border-zinc-200 bg-white"
                      />
                      <input
                        value={newDesc}
                        onChange={(e) => setNewDesc(e.target.value)}
                        placeholder="Courte description"
                        className="sm:col-span-2 px-3 py-2 text-xs rounded-xl border border-zinc-200 bg-white"
                      />
                      <button
                        type="submit"
                        className="bg-[#111317] hover:bg-[#800B20] text-white text-xs font-bold rounded-xl py-2 px-4 cursor-pointer"
                      >
                        Enregistrer
                      </button>
                    </form>
                  )}

                  <div className="space-y-2.5">
                    {products.map((p) => (
                      <div
                        key={p.id}
                        className="flex flex-wrap items-center justify-between gap-3 bg-white border border-zinc-200 rounded-2xl p-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-12 h-12 rounded-xl object-cover bg-[#F5F5F7]"
                          />
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-bold text-[#111317] truncate">
                              {p.name}
                            </div>
                            <div className="text-[11px] text-zinc-500">
                              {p.category} • {p.deviceGroup}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 ml-auto">
                          <label className="text-[11px] text-zinc-500">
                            Prix DA
                            <input
                              type="number"
                              defaultValue={p.price}
                              onBlur={(e) =>
                                Number(e.target.value) !== p.price &&
                                handleQuickStockOrPrice(p.id, { price: Number(e.target.value) })
                              }
                              className="ml-1.5 w-20 px-2 py-1 text-xs font-bold border border-zinc-200 rounded-lg tabular-nums"
                            />
                          </label>
                          <label className="text-[11px] text-zinc-500">
                            Stock
                            <input
                              type="number"
                              defaultValue={p.stock}
                              onBlur={(e) =>
                                Number(e.target.value) !== p.stock &&
                                handleQuickStockOrPrice(p.id, { stock: Number(e.target.value) })
                              }
                              className="ml-1.5 w-16 px-2 py-1 text-xs font-bold border border-zinc-200 rounded-lg tabular-nums"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p.id)}
                            aria-label="Supprimer produit"
                            className="p-2 text-zinc-400 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'wilayas' && (
                <div className="space-y-3">
                  <p className="text-xs text-zinc-500">
                    Modifiez un montant et quittez le champ pour sauvegarder instantanément le tarif de la wilaya.
                  </p>
                  <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-zinc-50 border-b border-zinc-200">
                        <tr>
                          <th className="py-2.5 px-4 font-bold">Wilaya</th>
                          <th className="py-2.5 px-3 font-bold">Stop Desk (DA)</th>
                          <th className="py-2.5 px-3 font-bold">Domicile (DA)</th>
                          <th className="py-2.5 px-4 font-bold">Délai</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100">
                        {wilayas.map((w) => (
                          <tr key={w.code}>
                            <td className="py-2 px-4 font-semibold">
                              {w.code} — {w.name}
                            </td>
                            <td className="py-2 px-3">
                              <input
                                type="number"
                                defaultValue={w.stopDeskPrice}
                                onBlur={(e) =>
                                  Number(e.target.value) !== w.stopDeskPrice &&
                                  handleWilayaPriceChange(
                                    w.code,
                                    'stopDeskPrice',
                                    Number(e.target.value)
                                  )
                                }
                                className="w-20 px-2 py-1 border border-zinc-200 rounded-lg font-bold tabular-nums"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <input
                                type="number"
                                defaultValue={w.homeDeliveryPrice}
                                onBlur={(e) =>
                                  Number(e.target.value) !== w.homeDeliveryPrice &&
                                  handleWilayaPriceChange(
                                    w.code,
                                    'homeDeliveryPrice',
                                    Number(e.target.value)
                                  )
                                }
                                className="w-20 px-2 py-1 border border-zinc-200 rounded-lg font-bold tabular-nums"
                              />
                            </td>
                            <td className="py-2 px-4 text-zinc-500">{w.delay}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
