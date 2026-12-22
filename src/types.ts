export type CategoryFilter =
  | 'Tout'
  | 'Téléphone'
  | 'PC & Setup'
  | 'Audio'
  | 'Charge & Câbles'
  | 'Protection';

export type DeliveryMode = 'stopdesk' | 'home' | 'university';

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: Exclude<CategoryFilter, 'Tout'>;
  deviceGroup: string;
  price: number;
  originalPrice: number | null;
  promoTag: string | null;
  badge: string | null;
  image: string;
  stock: number;
  featured: boolean;
  rating: number;
  reviewCount: number;
  colors: string[];
  compatibility: string[];
  shortDescription: string;
  specs: string[];
}

export interface Wilaya {
  code: string;
  name: string;
  arabic: string;
  zone: 'Centre' | 'Est' | 'Ouest' | 'Sud';
  stopDeskPrice: number;
  homeDeliveryPrice: number;
  delay: string;
  freeUniversityDelivery?: boolean;
}

export interface University {
  id: string;
  name: string;
  arabic: string;
  commune: string;
}

export interface Review {
  id: string;
  author: string;
  wilaya: string;
  productName: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
}

export interface CartItem {
  product: Product;
  color: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  color: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  ref: string;
  customerName: string;
  phone: string;
  wilayaCode: string;
  wilayaName: string;
  deliveryMode: DeliveryMode;
  universityId: string | null;
  universityName: string | null;
  address: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  promoCode: string | null;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  notes?: string;
  createdAt: string;
}

export interface StoreInfo {
  storeName: string;
  instagramHandle: string;
  facebookPage: string;
  followersCount: number;
  postsCount: number;
}

export interface StorefrontPayload {
  products: Product[];
  wilayas: Wilaya[];
  universities: University[];
  reviews: Review[];
  store: StoreInfo;
  promoHints: { code: string; label: string }[];
}

export interface AdminStats {
  totalRevenue: number;
  ordersCount: number;
  pendingCount: number;
  universityDeliveries: number;
  productsCount: number;
  lowStockCount: number;
  topWilayas: { name: string; count: number }[];
}
