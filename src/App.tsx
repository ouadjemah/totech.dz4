import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ShoppingBag } from 'lucide-react';
import type {
  CartItem,
  CategoryFilter,
  DeliveryMode,
  Order,
  Product,
  Review,
  StorefrontPayload,
  University,
  Wilaya,
} from './types';
import { formatDA } from './utils/format';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CatalogSection } from './components/CatalogSection';
import { PromoSpotlight } from './components/PromoSpotlight';
import { DeliverySection } from './components/DeliverySection';
import { FeedbackSection } from './components/FeedbackSection';
import { Footer } from './components/Footer';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { TrackOrderModal } from './components/TrackOrderModal';
import { AdminModal } from './components/AdminModal';

const CART_STORAGE_KEY = 'totech_dz_cart_v1';
const WISHLIST_STORAGE_KEY = 'totech_dz_wishlist_v1';

export function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [wilayas, setWilayas] = useState<Wilaya[]>([]);
  const [universities, setUniversities] = useState<University[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [promoHints, setPromoHints] = useState<{ code: string; label: string }[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('Tout');
  const [deviceFilter, setDeviceFilter] = useState<'Tout' | 'Phone' | 'PC'>('Tout');
  const [promoOnly, setPromoOnly] = useState(false);
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'rating'>('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWilayaCode, setSelectedWilayaCode] = useState('16');

  // Persistent Cart & Wishlist
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Promo state
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [promoDiscount, setPromoDiscount] = useState(0);

  // Modals / Drawers
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isTrackOpen, setIsTrackOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2800);
  }, []);

  const fetchStorefront = useCallback(async () => {
    try {
      const res = await fetch('/api/storefront');
      if (!res.ok) throw new Error('Erreur réseau');
      const data: StorefrontPayload = await res.json();
      setProducts(data.products);
      setWilayas(data.wilayas);
      setUniversities(data.universities);
      setReviews(data.reviews);
      setPromoHints(data.promoHints);
    } catch {
      showToast('Impossible de charger le catalogue serveur.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchStorefront();
  }, [fetchStorefront]);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart]
  );

  // Re-evaluate promo discount automatically if cart subtotal changes
  useEffect(() => {
    if (!promoCode || cartSubtotal === 0) {
      if (cartSubtotal === 0) setPromoDiscount(0);
      return;
    }
    fetch('/api/promo/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: promoCode, subtotal: cartSubtotal }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.valid) {
          setPromoDiscount(data.discount);
        } else {
          setPromoCode(null);
          setPromoDiscount(0);
        }
      })
      .catch(() => {});
  }, [cartSubtotal, promoCode]);

  const filteredProducts = useMemo(() => {
    let list = [...products];
    if (activeCategory !== 'Tout') {
      list = list.filter((p) => p.category === activeCategory);
    }
    if (deviceFilter !== 'Tout') {
      list = list.filter((p) => p.deviceGroup.includes(deviceFilter));
    }
    if (promoOnly) {
      list = list.filter((p) => Boolean(p.originalPrice && p.originalPrice > p.price));
    }
    if (wishlistOnly) {
      list = list.filter((p) => wishlistIds.includes(p.id));
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.compatibility.some((c) => c.toLowerCase().includes(q))
      );
    }

    if (sortBy === 'price_asc') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price_desc') list.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating);
    else list.sort((a, b) => Number(b.featured) - Number(a.featured) || b.reviewCount - a.reviewCount);

    return list;
  }, [products, activeCategory, deviceFilter, promoOnly, wishlistOnly, wishlistIds, searchQuery, sortBy]);

  const addToCart = (product: Product, color?: string, quantity = 1) => {
    const resolvedColor = color || product.colors[0] || 'Standard';
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.product.id === product.id && item.color === resolvedColor
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [...prev, { product, color: resolvedColor, quantity }];
    });
    showToast(`${product.name} ajouté au panier`);
  };

  const buyNow = (product: Product, color?: string, quantity = 1) => {
    addToCart(product, color, quantity);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const updateCartQty = (productId: string, color: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId && item.color === color
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeCartItem = (productId: string, color: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.product.id === productId && item.color === color))
    );
  };

  const toggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleApplyPromo = async (code: string) => {
    const res = await fetch('/api/promo/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, subtotal: cartSubtotal }),
    });
    const data = await res.json();
    if (res.ok && data.valid) {
      setPromoCode(data.promo.code);
      setPromoDiscount(data.discount);
      return { valid: true, message: data.message };
    }
    return { valid: false, message: data.message || 'Code invalide.' };
  };

  const handleSubmitOrder = async (payload: {
    customerName: string;
    phone: string;
    wilayaCode: string;
    deliveryMode: DeliveryMode;
    universityId: string | null;
    address: string;
    items: { productId: string; color: string; quantity: number }[];
    promoCode: string | null;
    notes: string;
  }): Promise<Order> => {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Erreur lors de la création de la commande.');
    }
    return data;
  };

  const handleOrderSuccess = () => {
    setCart([]);
    setPromoCode(null);
    setPromoDiscount(0);
    fetchStorefront();
  };

  const handleTrackOrder = async (ref: string, phone?: string): Promise<Order> => {
    const params = new URLSearchParams({ ref });
    if (phone) params.set('phone', phone);
    const res = await fetch(`/api/orders/track?${params.toString()}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Commande introuvable.');
    return data;
  };

  const handleSubmitReview = async (payload: {
    author: string;
    wilaya: string;
    productName: string;
    rating: number;
    comment: string;
  }) => {
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Erreur lors de l’envoi.');
    setReviews((prev) => [data, ...prev]);
  };

  const handleHighlight = (
    action: 'promo' | 'phone' | 'pc' | 'audio' | 'charge' | 'shipping' | 'reviews'
  ) => {
    if (action === 'shipping') {
      document.getElementById('livraison')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (action === 'reviews') {
      document.getElementById('avis')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    setWishlistOnly(false);
    if (action === 'promo') {
      setActiveCategory('Tout');
      setDeviceFilter('Tout');
      setPromoOnly(true);
    } else if (action === 'phone') {
      setPromoOnly(false);
      setActiveCategory('Tout');
      setDeviceFilter('Phone');
    } else if (action === 'pc') {
      setPromoOnly(false);
      setActiveCategory('PC & Setup');
      setDeviceFilter('PC');
    } else if (action === 'audio') {
      setPromoOnly(false);
      setDeviceFilter('Tout');
      setActiveCategory('Audio');
    } else if (action === 'charge') {
      setPromoOnly(false);
      setDeviceFilter('Tout');
      setActiveCategory('Charge & Câbles');
    }
    document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
  };

  const resetFilters = () => {
    setActiveCategory('Tout');
    setDeviceFilter('Tout');
    setPromoOnly(false);
    setWishlistOnly(false);
    setSearchQuery('');
    setSortBy('featured');
  };

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
  const featuredPromoProduct = products.find((p) => p.id === 'prod-casque-max') || products[0];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        cartCount={cartCount}
        cartSubtotal={cartSubtotal}
        wishlistCount={wishlistIds.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenTrack={() => setIsTrackOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onFilterPromo={() => handleHighlight('promo')}
        onShowWishlist={() => {
          setWishlistOnly((v) => !v);
          document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
        }}
        wishlistOnly={wishlistOnly}
      />

      <main className="flex-1">
        <HeroSection
          featuredPromoProduct={featuredPromoProduct}
          onExploreCatalog={() =>
            document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' })
          }
          onSelectHighlight={handleHighlight}
          onQuickView={setQuickViewProduct}
          activeCategory={activeCategory}
        />

        {loading ? (
          <div className="max-w-7xl mx-auto px-4 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-80 rounded-3xl bg-zinc-200/70 animate-pulse" />
            ))}
          </div>
        ) : (
          <CatalogSection
            products={filteredProducts}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            deviceFilter={deviceFilter}
            onDeviceFilterChange={setDeviceFilter}
            promoOnly={promoOnly}
            onPromoOnlyChange={setPromoOnly}
            wishlistOnly={wishlistOnly}
            onWishlistOnlyChange={setWishlistOnly}
            sortBy={sortBy}
            onSortChange={setSortBy}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            wishlistIds={wishlistIds}
            onToggleWishlist={toggleWishlist}
            onQuickView={setQuickViewProduct}
            onAddToCart={(p) => addToCart(p)}
            onBuyNow={(p) => buyNow(p)}
            onResetFilters={resetFilters}
          />
        )}

        <PromoSpotlight
          products={products}
          promoHints={promoHints}
          onQuickView={setQuickViewProduct}
          onBuyNow={(p) => buyNow(p)}
        />

        <DeliverySection
          wilayas={wilayas}
          universities={universities}
          selectedWilayaCode={selectedWilayaCode}
          onSelectWilaya={setSelectedWilayaCode}
        />

        <FeedbackSection
          reviews={reviews}
          products={products}
          onSubmitReview={handleSubmitReview}
        />
      </main>

      <Footer
        onOpenTrack={() => setIsTrackOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />

      {/* Mobile Floating Cart Pill */}
      {cartCount > 0 && !isCartOpen && !isCheckoutOpen && (
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-4 right-4 sm:hidden z-40 inline-flex items-center gap-2.5 bg-[#800B20] text-white font-bold text-xs px-4 py-3 rounded-full shadow-xl"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>{cartCount} article(s)</span>
          <span className="border-l border-white/30 pl-2 tabular-nums">
            {formatDA(cartSubtotal)}
          </span>
        </button>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-[#111317] text-white text-xs sm:text-sm font-semibold px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 border border-white/10">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Modals & Drawers */}
      {quickViewProduct && (
        <ProductModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onAddToCart={addToCart}
          onBuyNow={buyNow}
        />
      )}

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        promoCode={promoCode}
        promoDiscount={promoDiscount}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeCartItem}
        onApplyPromo={handleApplyPromo}
        onClearPromo={() => {
          setPromoCode(null);
          setPromoDiscount(0);
        }}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        items={cart}
        wilayas={wilayas}
        universities={universities}
        initialWilayaCode={selectedWilayaCode}
        promoCode={promoCode}
        promoDiscount={promoDiscount}
        onClose={() => setIsCheckoutOpen(false)}
        onSubmitOrder={handleSubmitOrder}
        onOrderSuccess={handleOrderSuccess}
      />

      <TrackOrderModal
        isOpen={isTrackOpen}
        onClose={() => setIsTrackOpen(false)}
        onTrack={handleTrackOrder}
      />

      <AdminModal
        isOpen={isAdminOpen}
        products={products}
        wilayas={wilayas}
        onClose={() => setIsAdminOpen(false)}
        onRefreshStorefront={fetchStorefront}
      />
    </div>
  );
}

export default App;
