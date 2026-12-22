import type { CartItem, DeliveryMode, OrderStatus } from '../types';

export function formatDA(amount: number): string {
  const rounded = Math.round(amount);
  return `${rounded.toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ')} DA`;
}

export function getDiscountPercent(price: number, originalPrice: number | null): number | null {
  if (!originalPrice || originalPrice <= price) return null;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string; stepIndex: number }
> = {
  pending: {
    label: 'En attente de confirmation',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    stepIndex: 0,
  },
  confirmed: {
    label: 'Confirmée',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
    stepIndex: 1,
  },
  shipped: {
    label: 'En livraison',
    badgeClass: 'bg-purple-50 text-purple-800 border-purple-200',
    stepIndex: 2,
  },
  delivered: {
    label: 'Livrée',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    stepIndex: 3,
  },
  cancelled: {
    label: 'Annulée',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
    stepIndex: -1,
  },
};

export function formatDeliveryLabel(mode: DeliveryMode): string {
  if (mode === 'university') return 'Université d’Alger (Gratuit — 0 DA)';
  if (mode === 'home') return 'Livraison à domicile';
  return 'Bureau Stop Desk';
}

export function buildInstagramOrderMessage(params: {
  items: CartItem[];
  customerName: string;
  phone: string;
  wilayaLabel: string;
  deliveryMode: DeliveryMode;
  universityName?: string;
  address: string;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  promoCode?: string | null;
}): string {
  const lines = [
    'Salam TOTECH.DZ 👋 Je souhaite passer une commande :',
    '',
    ...params.items.map(
      (i) =>
        `• ${i.quantity}x ${i.product.name} (${i.color}) — ${formatDA(i.product.price * i.quantity)}`
    ),
    '',
    `👤 Nom : ${params.customerName || 'À préciser'}`,
    `📞 Téléphone : ${params.phone || 'À préciser'}`,
    `📍 Wilaya : ${params.wilayaLabel}`,
    `🚚 Mode : ${
      params.deliveryMode === 'university' && params.universityName
        ? `Université d'Alger (${params.universityName}) - GRATUIT`
        : formatDeliveryLabel(params.deliveryMode)
    }`,
    params.address ? `🏠 Adresse / Détails : ${params.address}` : '',
    '',
    `Sous-total : ${formatDA(params.subtotal)}`,
    params.discount > 0 ? `Remise (${params.promoCode}) : -${formatDA(params.discount)}` : '',
    `Livraison : ${params.deliveryFee === 0 ? 'GRATUITE (0 DA)' : formatDA(params.deliveryFee)}`,
    `💰 TOTAL À PAYER : ${formatDA(params.total)}`,
  ].filter(Boolean);
  return lines.join('\n');
}
