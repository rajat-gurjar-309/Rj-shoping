import { useState, useEffect, FormEvent } from 'react';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  getDocs, 
  addDoc, 
  writeBatch 
} from 'firebase/firestore';
import { 
  Product, 
  CartItem, 
  Order, 
  UserProfile, 
  ADMOB_CONFIG 
} from './types';
import { CATEGORIES, PRESET_PRODUCTS } from './presets';
import { t, Language, formatPrice, translateCategory } from './i18n';

// Modular Views
import AndroidFrame from './components/AndroidFrame';
import AdMobBanner from './components/AdMobBanner';
import AdMobInterstitial from './components/AdMobInterstitial';
import AuthView from './components/AuthView';
import AdminPanel from './components/AdminPanel';
import UserProfileView from './components/UserProfileView';
import ProductDetailModal from './components/ProductDetailModal';
import SplashScreen from './components/SplashScreen';

// Lucide Icons
import { 
  Search, SlidersHorizontal, ShoppingCart, Heart, Trash2, 
  Plus, Minus, CreditCard, MapPin, CheckCircle2, ShoppingBag, ArrowRight,
  AlertTriangle
} from 'lucide-react';

// Helper to dynamically load Razorpay script
const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (Object.prototype.hasOwnProperty.call(window, 'Razorpay')) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSplash, setShowSplash] = useState(true);

  // App Navigation & Triggers
  const [activeTab, setActiveTab] = useState<string>('home');
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [navTransitionCount, setNavTransitionCount] = useState(0);
  const [showInterstitial, setShowInterstitial] = useState(false);

  // Store data states
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);

  // Bilingual Language State
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('rj_lang');
    return (saved === 'hi' || saved === 'en') ? saved : 'en';
  });

  // Sync language with state if updated externally (like from AuthView or other widgets)
  useEffect(() => {
    const handleLangChange = () => {
      const saved = localStorage.getItem('rj_lang');
      if (saved === 'hi' || saved === 'en') {
        setLang(saved);
      }
    };
    window.addEventListener('rj_language_changed', handleLangChange);
    return () => window.removeEventListener('rj_language_changed', handleLangChange);
  }, []);

  const handleLanguageToggle = (selectedLang: Language) => {
    setLang(selectedLang);
    localStorage.setItem('rj_lang', selectedLang);
  };

  // Checkout flow states
  const [checkoutAddress, setCheckoutAddress] = useState('');
  const [checkoutPayment, setCheckoutPayment] = useState('UPI / GPay');
  const [isProcessingCheckout, setIsProcessingCheckout] = useState(false);
  const [lastOrderReference, setLastOrderReference] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<{ type: 'cancelled' | 'failed'; message: string } | null>(null);

  // Monitor Auth Changes & Load User Profiles
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      if (authUser) {
        setUser(authUser);
        await syncUserProfile(authUser.uid, authUser.email || '', authUser.displayName || 'Guest User');
      } else {
        setUser(null);
        setProfile(null);
        setCart([]);
        setWishlist([]);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Sync profile document, loading cart & wishlist
  const syncUserProfile = async (uid: string, email: string, defaultName: string) => {
    try {
      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        setProfile({
          uid: data.uid,
          email: data.email,
          name: data.name,
          role: data.role || 'user',
          createdAt: data.createdAt || Date.now()
        });
        
        // Load cloud-synced cart and wishlist
        if (data.cart) setCart(data.cart);
        if (data.wishlist) setWishlist(data.wishlist);
      } else {
        // If profile doesn't exist, check user count to see if first
        const usersSnapshot = await getDocs(collection(db, 'users'));
        const isFirstUser = usersSnapshot.empty;
        const assignedRole = isFirstUser ? 'admin' : 'user';

        const newProfile: UserProfile = {
          uid,
          email,
          name: defaultName,
          role: assignedRole,
          createdAt: Date.now()
        };
        await setDoc(docRef, { ...newProfile, cart: [], wishlist: [] });
        setProfile(newProfile);
      }
    } catch (err) {
      console.error("Error syncing profile doc:", err);
    }
  };

  // Trigger Firestore writes on cart updates for cloud persistence
  const updateCloudCart = async (newCart: CartItem[]) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), { cart: newCart });
    } catch (err) {
      console.warn("Cart cloud sync delay:", err);
    }
  };

  // Trigger Firestore writes on wishlist updates for cloud persistence
  const updateCloudWishlist = async (newWish: Product[]) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), { wishlist: newWish });
    } catch (err) {
      console.warn("Wishlist cloud sync delay:", err);
    }
  };

  // Fetch products catalog & auto-seed if empty
  const loadProductsCatalog = async () => {
    try {
      let productsSnapshot;
      try {
        productsSnapshot = await getDocs(collection(db, 'products'));
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, 'products');
        return;
      }
      
      if (productsSnapshot.empty) {
        // ONLY auto-seed if the current user is logged in as an admin!
        if (profile?.role === 'admin') {
          // Auto-seed database if empty so user has beautiful initial products!
          const batch = writeBatch(db);
          const seededList: Product[] = [];
          
          PRESET_PRODUCTS.forEach((p) => {
            const productRef = doc(db, 'products', p.id);
            const fullProduct = { ...p, createdAt: Date.now() };
            batch.set(productRef, fullProduct);
            seededList.push(fullProduct as Product);
          });
          
          try {
            await batch.commit();
          } catch (err) {
            handleFirestoreError(err, OperationType.WRITE, 'products');
            return;
          }
          setProducts(seededList);
          console.log("Database auto-seeded successfully with catalog presets!");
        } else {
          setProducts([]);
          console.log("Products catalog is currently empty. Sign in as Admin to auto-seed.");
        }
      } else {
        const productsList: Product[] = [];
        productsSnapshot.forEach((docSnap) => {
          productsList.push({ id: docSnap.id, ...docSnap.data() } as Product);
        });
        setProducts(productsList);
      }
    } catch (err) {
      console.error("Error loading product catalog:", err);
    }
  };

  useEffect(() => {
    loadProductsCatalog();
  }, [activeTab, isAdminOpen, profile]);

  // Handle interstitial triggers on navigating screens
  const triggerNavigationCount = () => {
    const nextCount = navTransitionCount + 1;
    // Interstitial displays every 3 to 5 screen transitions
    if (nextCount >= 4) {
      setShowInterstitial(true);
      setNavTransitionCount(0);
    } else {
      setNavTransitionCount(nextCount);
    }
  };

  // Navigation tab change handler
  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    triggerNavigationCount();
    // Reset order references when switching away from checkout
    if (tabId !== 'cart') {
      setLastOrderReference(null);
      setPaymentError(null);
    }
  };

  // Add item to cart
  const handleAddToCart = (product: Product) => {
    const existingIndex = cart.findIndex(item => item.product.id === product.id);
    let updatedCart = [...cart];

    if (existingIndex > -1) {
      updatedCart[existingIndex].quantity += 1;
    } else {
      updatedCart.push({ product, quantity: 1 });
    }

    setCart(updatedCart);
    updateCloudCart(updatedCart);
  };

  // Remove or decrease quantity in cart
  const handleDecreaseQuantity = (productId: string) => {
    const existingIndex = cart.findIndex(item => item.product.id === productId);
    if (existingIndex === -1) return;

    let updatedCart = [...cart];
    if (updatedCart[existingIndex].quantity > 1) {
      updatedCart[existingIndex].quantity -= 1;
    } else {
      updatedCart.splice(existingIndex, 1);
    }

    setCart(updatedCart);
    updateCloudCart(updatedCart);
  };

  // Increase quantity in cart
  const handleIncreaseQuantity = (productId: string) => {
    const existingIndex = cart.findIndex(item => item.product.id === productId);
    if (existingIndex === -1) return;

    let updatedCart = [...cart];
    if (updatedCart[existingIndex].quantity < updatedCart[existingIndex].product.stock) {
      updatedCart[existingIndex].quantity += 1;
      setCart(updatedCart);
      updateCloudCart(updatedCart);
    } else {
      alert(lang === 'hi' ? "स्टोर में उपलब्ध इन्वेंट्री स्टॉक सीमा से अधिक नहीं हो सकता।" : "Cannot exceed available store inventory stock limit.");
    }
  };

  // Remove completely from cart
  const handleRemoveFromCart = (productId: string) => {
    const updatedCart = cart.filter(item => item.product.id !== productId);
    setCart(updatedCart);
    updateCloudCart(updatedCart);
  };

  // Toggle Wishlist item
  const handleToggleWishlist = (product: Product) => {
    const isSaved = wishlist.some(p => p.id === product.id);
    let updatedWish;
    if (isSaved) {
      updatedWish = wishlist.filter(p => p.id !== product.id);
    } else {
      updatedWish = [...wishlist, product];
    }
    setWishlist(updatedWish);
    updateCloudWishlist(updatedWish);
  };

  // Perform checkout and place order in Firestore
  const handleCheckoutSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;
    if (!checkoutAddress.trim()) {
      alert(lang === 'hi' ? "कृपया शिपिंग पता दर्ज करें।" : "Please enter a shipping destination address.");
      return;
    }

    setPaymentError(null);
    setIsProcessingCheckout(true);
    const orderAmount = cart.reduce((acc, curr) => acc + (curr.product.price * curr.quantity), 0);

    // CASH ON DELIVERY PATH (Instantly place order)
    if (checkoutPayment === 'Cash on Delivery') {
      try {
        const newOrderPayload = {
          userId: user.uid,
          userName: profile.name,
          userEmail: profile.email,
          items: cart,
          totalAmount: orderAmount,
          shippingAddress: checkoutAddress,
          paymentMethod: checkoutPayment,
          status: 'pending' as const,
          createdAt: Date.now()
        };

        // 1. Post Order Document to Firestore
        let orderRef;
        try {
          orderRef = await addDoc(collection(db, 'orders'), newOrderPayload);
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, 'orders');
          return;
        }

        // 2. Adjust remaining inventory stocks in Firestore database!
        const batch = writeBatch(db);
        for (const item of cart) {
          const prodRef = doc(db, 'products', item.product.id);
          const newStock = Math.max(0, item.product.stock - item.quantity);
          batch.update(prodRef, { stock: newStock });
        }
        
        try {
          await batch.commit();
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, 'products');
          return;
        }

        // 3. Reset states & Cloud Cart
        setCart([]);
        await updateCloudCart([]);
        setCheckoutAddress('');
        
        // Save order reference ID for dynamic transaction screen
        setLastOrderReference(orderRef.id);
        triggerNavigationCount();
      } catch (err) {
        alert(`Checkout failed: ${err}`);
      } finally {
        setIsProcessingCheckout(false);
      }
      return;
    }

    // RAZORPAY ONLINE PAYMENT PATH
    try {
      // 1. Load Razorpay script dynamically
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        setPaymentError({
          type: 'failed',
          message: lang === 'hi' 
            ? "रेज़रपे भुगतान गेटवे लोड करने में विफल।" 
            : "Failed to load Razorpay payment gateway. Please check your internet connection."
        });
        setIsProcessingCheckout(false);
        return;
      }

      // 2. Fetch Razorpay key configuration
      const configRes = await fetch('/api/razorpay/config');
      if (!configRes.ok) {
        throw new Error("Could not retrieve Razorpay configuration from the server.");
      }
      const configData = await configRes.json();
      if (!configData.keyId) {
        setPaymentError({
          type: 'failed',
          message: lang === 'hi' 
            ? "सर्वर पर रेज़रपे की-आईडी कॉन्फ़िगर नहीं है।" 
            : "Razorpay key is not configured on the server. Please check environment variables."
        });
        setIsProcessingCheckout(false);
        return;
      }

      // 3. Create order on server side
      const createOrderRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ amount: orderAmount }),
      });
      if (!createOrderRes.ok) {
        const errorJson = await createOrderRes.json();
        throw new Error(errorJson.error || "Failed to create Razorpay order.");
      }
      const orderData = await createOrderRes.json();
      const { orderId } = orderData;

      // 4. Configure Razorpay modal
      const options = {
        key: configData.keyId,
        amount: Math.round(orderAmount * 100),
        currency: "INR",
        name: "RJ Shopping",
        description: "Secure Shopping Payment",
        order_id: orderId,
        handler: async (response: any) => {
          setIsProcessingCheckout(true);
          try {
            // 5. Verify signature on server
            const verifyRes = await fetch('/api/razorpay/verify-payment', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            
            if (!verifyRes.ok) {
              const errorJson = await verifyRes.json();
              throw new Error(errorJson.error || "Payment verification failed.");
            }
            
            const verifyData = await verifyRes.json();
            if (!verifyData.success) {
              throw new Error("Verification response status was invalid.");
            }

            // 6. Signature verified! Post Order to Firestore
            const newOrderPayload = {
              userId: user.uid,
              userName: profile.name,
              userEmail: profile.email,
              items: cart,
              totalAmount: orderAmount,
              shippingAddress: checkoutAddress,
              paymentMethod: checkoutPayment,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              status: 'pending' as const,
              createdAt: Date.now()
            };

            let orderRef;
            try {
              orderRef = await addDoc(collection(db, 'orders'), newOrderPayload);
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, 'orders');
              return;
            }

            // 7. Deduct inventory stocks in Firestore
            const batch = writeBatch(db);
            for (const item of cart) {
              const prodRef = doc(db, 'products', item.product.id);
              const newStock = Math.max(0, item.product.stock - item.quantity);
              batch.update(prodRef, { stock: newStock });
            }
            
            try {
              await batch.commit();
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, 'products');
              return;
            }

            // 8. Clear state & Cloud Cart
            setCart([]);
            await updateCloudCart([]);
            setCheckoutAddress('');
            
            setLastOrderReference(orderRef.id);
            triggerNavigationCount();
          } catch (err: any) {
            const errMsg = err.message || err;
            setPaymentError({
              type: 'failed',
              message: lang === 'hi' 
                ? `भुगतान पुष्टिकरण विफल: ${errMsg}` 
                : `Payment verification failed: ${errMsg}`
            });
          } finally {
            setIsProcessingCheckout(false);
          }
        },
        prefill: {
          name: profile.name,
          email: profile.email,
        },
        theme: {
          color: "#10b981", // Emerald style
        },
        modal: {
          ondismiss: () => {
            setIsProcessingCheckout(false);
            setPaymentError({
              type: 'cancelled',
              message: lang === 'hi' 
                ? "आपने भुगतान प्रक्रिया रद्द कर दी है।" 
                : "You cancelled the payment process."
            });
          },
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', function (response: any) {
        setIsProcessingCheckout(false);
        setPaymentError({
          type: 'failed',
          message: response.error?.description || (lang === 'hi' ? "भुगतान प्रक्रिया विफल रही।" : "Payment processing failed.")
        });
      });
      rzp.open();
    } catch (err: any) {
      const errMsg = err.message || err;
      setPaymentError({
        type: 'failed',
        message: lang === 'hi' 
          ? `भुगतान प्रक्रिया शुरू करने में असमर्थ: ${errMsg}` 
          : `Unable to initiate payment process: ${errMsg}`
      });
      setIsProcessingCheckout(false);
    }
  };

  // Log Out Account
  const handleLogout = async () => {
    if (confirm(t('logOutConfirm', lang))) {
      await signOut(auth);
    }
  };

  // Total cart amount
  const cartTotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

  // Filter products based on search query and selected category
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // 1. Splash Screen displayed immediately on app open
  if (showSplash) {
    return (
      <AndroidFrame activeTab="home" setActiveTab={() => {}} cartCount={0} hideNav={true}>
        <SplashScreen onComplete={() => setShowSplash(false)} />
      </AndroidFrame>
    );
  }

  // Loading indicator for startup initialization
  if (loading) {
    return (
      <AndroidFrame activeTab="home" setActiveTab={() => {}} cartCount={0} hideNav={true}>
        <div className="flex-1 flex flex-col justify-center items-center bg-[#F5F5F5] text-[#212121] font-sans">
          <div className="text-center space-y-4">
            <div className="w-8 h-8 border-3 border-[#E53935] border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest animate-pulse">{t('initializing', lang)}</p>
          </div>
        </div>
      </AndroidFrame>
    );
  }

  // Auth Gate: User must be logged in to view shopping app
  if (!user) {
    return (
      <AndroidFrame activeTab="profile" setActiveTab={() => {}} cartCount={0}>
        <AuthView onAuthSuccess={() => handleTabChange('home')} />
      </AndroidFrame>
    );
  }

  return (
    <div className="relative">
      
      {/* -------------------- ADMOB INTERSTITIAL AD OVERLAY -------------------- */}
      {showInterstitial && (
        <AndroidFrame activeTab={activeTab} setActiveTab={handleTabChange} cartCount={cart.length}>
          <AdMobInterstitial onClose={() => setShowInterstitial(false)} />
        </AndroidFrame>
      )}

      {/* -------------------- CORE APPLICATION CONTENT -------------------- */}
      {!showInterstitial && (
        <AndroidFrame activeTab={activeTab} setActiveTab={handleTabChange} cartCount={cart.length}>
          
          {/* 1. ADMIN PANEL MODULE (OVERLAY FULL VIEW) */}
          {isAdminOpen ? (
            <AdminPanel 
              onBack={() => { setIsAdminOpen(false); triggerNavigationCount(); }} 
              currentUserProfile={profile} 
              lang={lang}
            />
          ) : (
            <>
              {/* TAB VIEWS */}

              {/* 🏠 TAB A: HOME PAGE */}
              {activeTab === 'home' && (
                <div className="flex-1 flex flex-col space-y-4 select-none bg-[#F5F5F5] min-h-full pb-6">
                  
                  {/* Brand Welcome Banner */}
                  <div className="px-4 pt-4 flex justify-between items-center">
                    <div>
                      <h1 className="text-xl font-black text-[#E53935] font-display tracking-tight">{t('appName', lang)}</h1>
                      <p className="text-[10px] text-zinc-500">{t('welcomeBack', lang)} <span className="text-[#E53935] font-bold">{profile?.name || 'Shopper'}</span>!</p>
                    </div>
                    
                    {/* Language switch button & profile circle */}
                    <div className="flex items-center gap-2">
                      <div className="bg-white border border-slate-200 rounded-xl p-0.5 flex items-center gap-0.5 shadow-sm">
                        <button
                          onClick={() => handleLanguageToggle('en')}
                          className={`px-1.5 py-0.5 rounded-lg text-[9px] font-bold transition-all duration-200 ${
                            lang === 'en' ? 'bg-[#E53935] text-white font-black' : 'text-zinc-400'
                          }`}
                        >
                          EN
                        </button>
                        <button
                          onClick={() => handleLanguageToggle('hi')}
                          className={`px-1.5 py-0.5 rounded-lg text-[9px] font-bold transition-all duration-200 ${
                            lang === 'hi' ? 'bg-[#E53935] text-white font-black' : 'text-zinc-400'
                          }`}
                        >
                          HI
                        </button>
                      </div>

                      <div 
                        onClick={() => handleTabChange('profile')}
                        className="w-8 h-8 rounded-full bg-red-50 border border-red-100/80 flex items-center justify-center font-bold text-[10px] text-[#E53935] cursor-pointer active:scale-95 shadow-sm"
                      >
                        {profile?.name?.slice(0, 2).toUpperCase() || 'RJ'}
                      </div>
                    </div>
                  </div>

                  {/* Search Bar Input */}
                  <div className="px-4">
                    <div className="relative">
                      <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder={t('searchPlaceholder', lang)}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-2xl pl-10 pr-10 py-3 text-xs text-[#212121] placeholder:text-zinc-400 focus:outline-none focus:border-[#E53935]/80 transition-all duration-200 shadow-sm"
                      />
                      <button className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-zinc-50 rounded-lg text-zinc-400 hover:text-zinc-600">
                        <SlidersHorizontal className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* AdMob Banner for Home Page */}
                  <div className="px-1">
                    <AdMobBanner adUnitId={ADMOB_CONFIG.BANNER_HOME_ID} />
                  </div>

                  {/* Category Filter Chips Horizontal List */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-black text-zinc-500 uppercase tracking-wider px-4">{t('categories', lang)}</span>
                    <div className="flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none">
                      {CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => { setSelectedCategory(cat); triggerNavigationCount(); }}
                          className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 border transition-all duration-200 ${
                            selectedCategory === cat
                              ? 'bg-[#E53935] text-white border-[#E53935] shadow-sm'
                              : 'bg-white border-slate-200 text-zinc-600 hover:text-[#E53935] hover:border-red-200 shadow-sm'
                          }`}
                        >
                          {translateCategory(cat, lang)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Products Grid */}
                  <div className="px-4 space-y-3 flex-1">
                    <div className="flex justify-between items-center pb-1">
                      <h3 className="text-xs font-black text-zinc-500 uppercase tracking-wider">{t('storeCatalog', lang)}</h3>
                      <span className="text-[10px] text-zinc-400 font-bold">{filteredProducts.length} {t('itemsFound', lang)}</span>
                    </div>

                    {filteredProducts.length === 0 ? (
                      <div className="bg-white border border-slate-200 p-8 rounded-3xl text-center text-zinc-500 shadow-sm">
                        <p className="text-xs">{t('noProductsMatch', lang)}</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-3 pb-8 font-sans">
                        {filteredProducts.map((p) => {
                          const isSaved = wishlist.some(item => item.id === p.id);
                          return (
                            <div 
                              key={p.id} 
                              onClick={() => { setSelectedProduct(p); triggerNavigationCount(); }}
                              className="bg-white border border-slate-200/60 hover:border-[#E53935]/40 rounded-[20px] overflow-hidden flex flex-col justify-between group cursor-pointer transition-all duration-200 shadow-sm hover:shadow-md hover:scale-[1.01]"
                            >
                              {/* Product Thumbnail */}
                              <div className="relative h-32 bg-zinc-50 overflow-hidden shrink-0">
                                <img 
                                  src={p.imageUrl} 
                                  alt={p.name} 
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300';
                                  }}
                                />
                                {/* Quick Wishlist overlay button */}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleWishlist(p);
                                    triggerNavigationCount();
                                  }}
                                  className="absolute top-2.5 right-2.5 w-7 h-7 bg-white/90 hover:bg-white border border-slate-200/80 rounded-full flex items-center justify-center text-[#E53935] active:scale-90 shadow-sm z-10"
                                >
                                  <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#E53935] text-[#E53935]' : 'text-zinc-400'}`} />
                                </button>
                              </div>

                              {/* Title, price, details */}
                              <div className="p-3 flex-1 flex flex-col justify-between space-y-1.5">
                                <div className="space-y-0.5">
                                  <span className="text-[8px] font-bold text-[#E53935] uppercase tracking-wide bg-red-50 border border-red-100/70 px-1.5 py-0.5 rounded">
                                    {translateCategory(p.category, lang)}
                                  </span>
                                  <h4 className="text-xs font-bold text-[#212121] truncate mt-1">{p.name}</h4>
                                  <p className="text-[10px] text-zinc-500 line-clamp-1 leading-normal">{p.description}</p>
                                </div>
                                <div className="space-y-1">
                                  {p.originalPrice && p.originalPrice > p.price ? (
                                    <div className="flex flex-col gap-0.5">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="text-[9px] text-zinc-400 line-through leading-none">{formatPrice(p.originalPrice)}</span>
                                        <span className="text-[8px] font-bold text-green-600 bg-green-50 border border-green-100 px-1 py-0.5 rounded leading-none shrink-0">
                                          {Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)}% OFF
                                        </span>
                                      </div>
                                      <div className="text-xs font-black text-[#E53935] leading-none">{formatPrice(p.price)}</div>
                                    </div>
                                  ) : (
                                    <div className="text-xs font-black text-[#E53935] leading-none">{formatPrice(p.price)}</div>
                                  )}

                                  <div className="flex justify-between items-center text-[8px] leading-none pt-0.5">
                                    {p.stock > 0 ? (
                                      <span className="text-zinc-400">{lang === 'hi' ? 'स्टॉक' : 'Stock'}: {p.stock}</span>
                                    ) : (
                                      <span className="text-red-500 font-bold">{t('soldOut', lang)}</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 🔍 TAB B: SEARCH PAGE */}
              {activeTab === 'search' && (
                <div className="flex-1 flex flex-col space-y-4 p-4 select-none bg-[#F5F5F5] min-h-full pb-6">
                  <div>
                    <h1 className="text-base font-black text-[#212121]">{t('advancedSearch', lang)}</h1>
                    <p className="text-[10px] text-zinc-500">{t('advancedSearchSub', lang)}</p>
                  </div>

                  <div className="relative">
                    <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder={t('searchPlaceholderAdvanced', lang)}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-xs text-[#212121] placeholder:text-zinc-400 focus:outline-none focus:border-[#E53935] shadow-sm"
                    />
                  </div>

                  {/* Horizontal Quick categories */}
                  <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    {CATEGORIES.map(cat => (
                      <button
                        key={cat}
                        onClick={() => { setSelectedCategory(cat); triggerNavigationCount(); }}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-all duration-200 shrink-0 ${
                          selectedCategory === cat 
                            ? 'bg-[#E53935] text-white border-[#E53935] shadow-sm' 
                            : 'bg-white border-slate-200 text-zinc-600 hover:text-[#E53935] hover:border-red-200 shadow-sm'
                        }`}
                      >
                        {translateCategory(cat, lang)}
                      </button>
                    ))}
                  </div>

                  {/* Advanced list */}
                  <div className="space-y-2.5 flex-1 max-h-[500px] overflow-y-auto pr-1">
                    {filteredProducts.length === 0 ? (
                      <p className="text-xs text-zinc-500 text-center py-10">{t('noItemsMatchFilters', lang)}</p>
                    ) : (
                      filteredProducts.map(p => (
                        <div
                          key={p.id}
                          onClick={() => { setSelectedProduct(p); triggerNavigationCount(); }}
                          className="bg-white border border-slate-200/80 p-2.5 rounded-xl flex gap-3 items-center justify-between cursor-pointer hover:border-[#E53935]/50 transition-all duration-200 shadow-sm"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img src={p.imageUrl} alt={p.name} className="w-10 h-10 object-cover rounded-lg bg-zinc-50 border border-slate-100 shrink-0" />
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold text-[#212121] truncate">{p.name}</h4>
                              <p className="text-[9px] text-zinc-500 flex items-center gap-1.5 flex-wrap">
                                <span>{translateCategory(p.category, lang)}</span>
                                <span>•</span>
                                <span className="text-[#E53935] font-black">{formatPrice(p.price)}</span>
                                {p.originalPrice && p.originalPrice > p.price && (
                                  <>
                                    <span className="text-zinc-400 line-through text-[8px]">{formatPrice(p.originalPrice)}</span>
                                    <span className="text-[8px] font-bold text-green-600 bg-green-50 px-1 py-0.2 rounded border border-green-100">
                                      {Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)}% OFF
                                    </span>
                                  </>
                                )}
                              </p>
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-zinc-400" />
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* ❤️ TAB C: WISHLIST */}
              {activeTab === 'wishlist' && (
                <div className="flex-1 flex flex-col space-y-4 p-4 select-none bg-[#F5F5F5] min-h-full pb-6">
                  <div>
                    <h1 className="text-base font-black text-[#212121] flex items-center gap-1.5">
                      <Heart className="w-5 h-5 text-[#E53935] fill-[#E53935]" /> {t('wishlistTitle', lang)}
                    </h1>
                    <p className="text-[10px] text-zinc-500">{t('wishlistSub', lang)}</p>
                  </div>

                  {wishlist.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-zinc-500 space-y-2">
                      <Heart className="w-10 h-10 text-zinc-300 stroke-dasharray" />
                      <p className="text-xs">{t('wishlistEmpty', lang)}</p>
                      <button 
                        onClick={() => handleTabChange('home')}
                        className="px-4 py-2 bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-black rounded-xl cursor-pointer shadow-md"
                      >
                        {t('browseCatalog', lang)}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5 flex-1 max-h-[520px] overflow-y-auto pr-1">
                      {wishlist.map(p => (
                        <div
                          key={p.id}
                          className="bg-white border border-slate-200/80 p-2.5 rounded-xl flex items-center justify-between gap-3 shadow-sm"
                        >
                          <div 
                            onClick={() => { setSelectedProduct(p); triggerNavigationCount(); }}
                            className="flex items-center gap-3 min-w-0 cursor-pointer flex-1"
                          >
                            <img src={p.imageUrl} alt={p.name} className="w-11 h-11 object-cover rounded-xl bg-zinc-50 border border-slate-100 shrink-0" />
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold text-[#212121] truncate">{p.name}</h4>
                              <p className="text-[10px] text-[#E53935] font-black flex items-center gap-1.5 flex-wrap">
                                <span>{formatPrice(p.price)}</span>
                                {p.originalPrice && p.originalPrice > p.price && (
                                  <>
                                    <span className="text-zinc-400 line-through text-[8px] font-normal">{formatPrice(p.originalPrice)}</span>
                                    <span className="text-[8px] font-bold text-green-600 bg-green-50 px-1 rounded border border-green-100">
                                      {Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)}% OFF
                                    </span>
                                  </>
                                )}
                              </p>
                            </div>
                          </div>

                          <div className="flex gap-1.5 shrink-0">
                            <button
                              onClick={() => {
                                handleAddToCart(p);
                                triggerNavigationCount();
                                alert(lang === 'hi' ? `"${p.name}" को कार्ट में जोड़ा गया!` : `Added "${p.name}" to cart!`);
                              }}
                              disabled={p.stock <= 0}
                              className="px-2.5 py-1.5 bg-[#E53935] hover:bg-[#C62828] disabled:bg-zinc-100 disabled:text-zinc-400 text-white font-black text-[9px] uppercase tracking-wide rounded-md active:scale-95 transition-all duration-200 cursor-pointer shadow-sm"
                            >
                              {lang === 'hi' ? 'कार्ट' : 'Add to Cart'}
                            </button>
                            <button
                              onClick={() => { handleToggleWishlist(p); triggerNavigationCount(); }}
                              className="p-1.5 bg-red-50 hover:bg-red-100 text-[#E53935] border border-red-100 rounded-lg active:scale-95 transition-all duration-200 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 🛍️ TAB D: SHOPPING CART & CHECKOUT PAGE */}
              {activeTab === 'cart' && (
                <div className="flex-1 flex flex-col space-y-4 p-4 select-none bg-[#F5F5F5] min-h-full pb-6">
                  
                  {/* checkout references screen */}
                  {lastOrderReference ? (
                    <div className="flex-1 flex flex-col justify-center items-center text-center p-4 space-y-6 animate-fade-in">
                      <div className="w-16 h-16 rounded-full bg-green-50 border border-green-200 flex items-center justify-center text-green-600">
                        <CheckCircle2 className="w-10 h-10 animate-bounce" />
                      </div>
                      <div className="space-y-2">
                        <h2 className="text-lg font-black text-[#212121]">{t('orderPlacedSuccess', lang)}</h2>
                        <p className="text-xs text-zinc-500">{t('orderPlacedSub', lang)}</p>
                      </div>

                      <div className="bg-white p-4 rounded-2xl border border-slate-200 w-full text-left space-y-2 font-mono text-[10px] text-zinc-500 shadow-sm">
                        <div><span className="font-bold text-zinc-700">{t('transactionId', lang)}</span> {lastOrderReference}</div>
                        <div><span className="font-bold text-zinc-700">{t('estimatedDelivery', lang)}</span> {t('estimatedDeliveryVal', lang)}</div>
                        <div><span className="font-bold text-zinc-700">{t('method', lang)}</span> {checkoutPayment}</div>
                      </div>

                      <button
                        onClick={() => handleTabChange('home')}
                        className="w-full py-3.5 bg-[#E53935] hover:bg-[#C62828] text-white font-black text-xs rounded-xl shadow-lg transition-all duration-200 active:scale-98 cursor-pointer"
                      >
                        {t('continueShopping', lang)}
                      </button>
                    </div>
                  ) : paymentError ? (
                    <div className="flex-1 flex flex-col justify-center items-center text-center p-4 space-y-6 animate-fade-in">
                      <div className="w-16 h-16 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-[#E53935]">
                        <AlertTriangle className="w-10 h-10 animate-pulse" />
                      </div>
                      <div className="space-y-2">
                        <h2 className="text-lg font-black text-[#212121]">
                          {paymentError.type === 'cancelled' 
                            ? (lang === 'hi' ? "भुगतान रद्द कर दिया गया" : "Payment Cancelled") 
                            : (lang === 'hi' ? "भुगतान विफल रहा" : "Payment Failed")}
                        </h2>
                        <p className="text-xs text-zinc-500 px-4">{paymentError.message}</p>
                      </div>

                      <div className="flex flex-col gap-2 w-full">
                        <button
                          onClick={() => {
                            setPaymentError(null);
                          }}
                          className="w-full py-3.5 bg-[#E53935] hover:bg-[#C62828] text-white font-black text-xs rounded-xl shadow-lg transition-all duration-200 active:scale-98 cursor-pointer"
                        >
                          {lang === 'hi' ? "फिर से प्रयास करें" : "Retry Payment"}
                        </button>
                        <button
                          onClick={() => {
                            setPaymentError(null);
                            handleTabChange('home');
                          }}
                          className="w-full py-3.5 bg-white border border-slate-200 text-zinc-700 font-bold text-xs rounded-xl transition-all duration-200 active:scale-98 cursor-pointer"
                        >
                          {lang === 'hi' ? "होम पर जाएं" : "Go to Home"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* Main Cart and form checkout lists */
                    <>
                      <div>
                        <h1 className="text-base font-black text-[#212121]">{t('cartTitle', lang)}</h1>
                        <p className="text-[10px] text-zinc-500">{t('cartSub', lang)}</p>
                      </div>

                      {cart.length === 0 ? (
                        <div className="flex-1 flex flex-col items-center justify-center py-12 text-center text-zinc-500 space-y-2">
                          <ShoppingCart className="w-10 h-10 text-zinc-300" />
                          <p className="text-xs">{t('cartEmpty', lang)}</p>
                          <button 
                            onClick={() => handleTabChange('home')}
                            className="px-4 py-2 bg-[#E53935] hover:bg-[#C62828] text-white text-xs font-black rounded-xl cursor-pointer shadow-md"
                          >
                            {t('exploreStore', lang)}
                          </button>
                        </div>
                      ) : (
                        <div className="flex-1 flex flex-col space-y-4 max-h-[580px] overflow-y-auto pr-1">
                          {/* Cart items list */}
                          <div className="space-y-2.5">
                            {cart.map((item) => (
                              <div key={item.product.id} className="bg-white border border-slate-200/80 p-2.5 rounded-xl flex items-center justify-between gap-3 shadow-sm">
                                <img src={item.product.imageUrl} alt={item.product.name} className="w-10 h-10 object-cover rounded-lg bg-zinc-50 border border-slate-100 shrink-0" />
                                
                                <div className="min-w-0 flex-1">
                                  <h4 className="text-xs font-bold text-zinc-800 truncate">{item.product.name}</h4>
                                  <p className="text-[10px] text-[#E53935] font-black flex items-center gap-1.5 flex-wrap">
                                    <span>{formatPrice(item.product.price)}</span>
                                    {item.product.originalPrice && item.product.originalPrice > item.product.price && (
                                      <>
                                        <span className="text-zinc-400 line-through text-[8px] font-normal">{formatPrice(item.product.originalPrice)}</span>
                                        <span className="text-[8px] font-bold text-green-600 bg-green-50 px-1 rounded border border-green-100">
                                          {Math.round(((item.product.originalPrice - item.product.price) / item.product.originalPrice) * 100)}% OFF
                                        </span>
                                      </>
                                    )}
                                  </p>
                                </div>

                                {/* Controls */}
                                <div className="flex items-center gap-2">
                                  <div className="flex items-center bg-zinc-50 border border-slate-200 rounded-lg">
                                    <button
                                      onClick={() => { handleDecreaseQuantity(item.product.id); triggerNavigationCount(); }}
                                      className="p-1.5 hover:text-[#E53935] text-zinc-500 cursor-pointer"
                                    >
                                      <Minus className="w-3 h-3" />
                                    </button>
                                    <span className="text-[11px] font-bold text-zinc-800 px-1">{item.quantity}</span>
                                    <button
                                      onClick={() => { handleIncreaseQuantity(item.product.id); triggerNavigationCount(); }}
                                      className="p-1.5 hover:text-[#E53935] text-zinc-500 cursor-pointer"
                                    >
                                      <Plus className="w-3 h-3" />
                                    </button>
                                  </div>
                                  <button
                                    onClick={() => { handleRemoveFromCart(item.product.id); triggerNavigationCount(); }}
                                    className="p-1.5 hover:bg-red-50 text-[#E53935] rounded-lg cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Sum invoice card */}
                          <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 space-y-1.5 shadow-sm">
                            <div className="flex justify-between text-xs text-zinc-500">
                              <span>{t('subtotal', lang)}</span>
                              <span>{formatPrice(cartTotal)}</span>
                            </div>
                            <div className="flex justify-between text-xs text-zinc-500">
                              <span>{t('shippingDelivery', lang)}</span>
                              <span className="text-green-600 font-bold uppercase text-[10px]">{t('free', lang)}</span>
                            </div>
                            <div className="flex justify-between text-xs font-bold text-zinc-800 border-t border-slate-100 pt-2 mt-1">
                              <span>{t('totalInvoice', lang)}</span>
                              <span className="text-[#E53935] font-black">{formatPrice(cartTotal)}</span>
                            </div>
                          </div>

                          {/* CHECKOUT INFORMATION FORM */}
                          <form onSubmit={handleCheckoutSubmit} className="bg-white p-4 rounded-2xl border border-slate-200/80 space-y-3 shadow-sm">
                            <h3 className="text-xs font-bold text-[#212121] flex items-center gap-1.5 uppercase tracking-wide">
                              <MapPin className="w-4 h-4 text-[#E53935]" /> {t('shippingPayments', lang)}
                            </h3>

                            <div className="space-y-1">
                              <label className="block text-[9px] text-zinc-500 font-bold uppercase">{t('shippingAddress', lang)}</label>
                              <input
                                type="text"
                                placeholder={t('shippingAddressPlaceholder', lang)}
                                value={checkoutAddress}
                                onChange={(e) => setCheckoutAddress(e.target.value)}
                                className="w-full bg-zinc-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-zinc-800 focus:outline-none focus:border-[#E53935]"
                                required
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="block text-[9px] text-zinc-500 font-bold uppercase">{t('paymentMode', lang)}</label>
                              <select
                                value={checkoutPayment}
                                onChange={(e) => setCheckoutPayment(e.target.value)}
                                className="w-full bg-zinc-50 border border-slate-200 rounded-xl px-2 py-2 text-xs text-zinc-800 focus:outline-none focus:border-[#E53935]"
                              >
                                <option value="UPI / GPay">{t('upiGpay', lang)}</option>
                                <option value="Credit / Debit Card">{t('card', lang)}</option>
                                <option value="Cash on Delivery">{t('cod', lang)}</option>
                              </select>
                            </div>

                            <button
                              type="submit"
                              disabled={isProcessingCheckout}
                              className="w-full mt-2 py-3 bg-[#FFC107] hover:bg-[#FFB300] disabled:bg-zinc-100 disabled:text-zinc-400 text-[#212121] border border-[#FFC107] font-black text-xs rounded-xl shadow-md uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all duration-200 active:scale-98 cursor-pointer"
                            >
                              {isProcessingCheckout ? (
                                <div className="w-4 h-4 border-2 border-[#212121] border-t-transparent rounded-full animate-spin"></div>
                              ) : (
                                <>
                                  <CreditCard className="w-4 h-4" /> {t('authorizePayment', lang)}
                                </>
                              )}
                            </button>
                          </form>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* 👤 TAB E: PROFILE VIEW */}
              {activeTab === 'profile' && (
                <UserProfileView 
                  profile={profile} 
                  onLogout={handleLogout} 
                  onOpenAdmin={() => { setIsAdminOpen(true); triggerNavigationCount(); }} 
                  lang={lang}
                />
              )}

            </>
          )}

          {/* -------------------- PRODUCT DETAIL MODAL SHEET -------------------- */}
          {selectedProduct && (
            <ProductDetailModal
              product={selectedProduct}
              onClose={() => setSelectedProduct(null)}
              onAddToCart={handleAddToCart}
              onToggleWishlist={handleToggleWishlist}
              isWishlisted={wishlist.some(item => item.id === selectedProduct.id)}
              onNavigate={triggerNavigationCount}
              lang={lang}
            />
          )}

        </AndroidFrame>
      )}

    </div>
  );
}
