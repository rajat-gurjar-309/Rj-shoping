// i18n Translation and Indian Rupees Formatting Utility

export type Language = 'en' | 'hi';

export const TRANSLATIONS: Record<string, Record<Language, string>> = {
  appName: {
    en: 'RJ Shopping',
    hi: 'आरजे शॉपिंग',
  },
  welcomeBack: {
    en: 'Welcome back,',
    hi: 'स्वागत है आपका,',
  },
  initializing: {
    en: 'Initializing RJ Shopping...',
    hi: 'आरजे शॉपिंग लोड हो रहा है...',
  },
  searchPlaceholder: {
    en: 'Search products, brands, collections...',
    hi: 'उत्पाद, ब्रांड, संग्रह खोजें...',
  },
  advancedSearch: {
    en: 'Advanced Search',
    hi: 'उन्नत खोज',
  },
  advancedSearchSub: {
    en: 'Find products in stock across multiple parameters',
    hi: 'विभिन्न मापदंडों में उपलब्ध उत्पाद खोजें',
  },
  searchPlaceholderAdvanced: {
    en: 'Type keywords, category names...',
    hi: 'मुख्य शब्द, श्रेणी का नाम लिखें...',
  },
  noProductsMatch: {
    en: 'No products match your search/category.',
    hi: 'आपकी खोज/श्रेणी से कोई उत्पाद मेल नहीं खाता।',
  },
  noItemsMatchFilters: {
    en: 'No items match filters.',
    hi: 'फ़िल्टर से कोई उत्पाद मेल नहीं खाता।',
  },
  storeCatalog: {
    en: 'Store Catalog',
    hi: 'स्टोर कैटलॉग',
  },
  itemsFound: {
    en: 'items found',
    hi: 'उत्पाद मिले',
  },
  categories: {
    en: 'Categories',
    hi: 'श्रेणियाँ',
  },
  inStock: {
    en: 'In Stock',
    hi: 'स्टॉक में',
  },
  outOfStock: {
    en: 'Out of Stock',
    hi: 'स्टॉक में नहीं',
  },
  soldOut: {
    en: 'SOLD OUT',
    hi: 'बिक चुका है',
  },
  buyerProtectionText: {
    en: 'Buyer Protection Secured',
    hi: 'खरीदार सुरक्षा सुनिश्चित',
  },
  aboutThisItem: {
    en: 'About this item',
    hi: 'इस उत्पाद के बारे में',
  },
  noDescription: {
    en: 'No description provided for this item yet.',
    hi: 'इस उत्पाद के लिए अभी तक कोई विवरण उपलब्ध नहीं है।',
  },
  addToCart: {
    en: 'Add to Cart',
    hi: 'कार्ट में जोड़ें',
  },
  addToShoppingCart: {
    en: 'Add to Shopping Cart',
    hi: 'शॉपिंग कार्ट में जोड़ें',
  },
  addedToCartAlert: {
    en: 'added to cart!',
    hi: 'कार्ट में जोड़ा गया!',
  },
  wishlistTitle: {
    en: 'Your Wishlist',
    hi: 'आपकी विशलिस्ट',
  },
  wishlistSub: {
    en: 'Items saved for checkout later',
    hi: 'बाद में खरीदने के लिए सहेजे गए उत्पाद',
  },
  wishlistEmpty: {
    en: 'Your wishlist is empty.',
    hi: 'आपकी विशलिस्ट खाली है।',
  },
  browseCatalog: {
    en: 'Browse Catalog',
    hi: 'कैटलॉग देखें',
  },
  exploreStore: {
    en: 'Explore Store',
    hi: 'स्टोर देखें',
  },
  cartTitle: {
    en: 'Your Shopping Cart',
    hi: 'आपकी शॉपिंग कार्ट',
  },
  cartSub: {
    en: 'Manage item quantities and checkout safely',
    hi: 'उत्पाद मात्रा प्रबंधित करें और सुरक्षित रूप से खरीदें',
  },
  cartEmpty: {
    en: 'Your shopping cart is empty.',
    hi: 'आपकी शॉपिंग कार्ट खाली है।',
  },
  subtotal: {
    en: 'Subtotal',
    hi: 'उप-योग (सबटोटल)',
  },
  shippingDelivery: {
    en: 'Shipping Delivery',
    hi: 'डिलिवरी शुल्क',
  },
  free: {
    en: 'Free',
    hi: 'मुफ़्त',
  },
  totalInvoice: {
    en: 'Total Invoice',
    hi: 'कुल देय राशि',
  },
  shippingPayments: {
    en: 'Shipping & Payments',
    hi: 'शिपिंग और भुगतान',
  },
  shippingAddress: {
    en: 'Shipping Address *',
    hi: 'शिपिंग का पता *',
  },
  shippingAddressPlaceholder: {
    en: 'Street, Apt, City, Pincode',
    hi: 'गली, मकान नंबर, शहर, पिनकोड',
  },
  paymentMode: {
    en: 'Payment Mode',
    hi: 'भुगतान का तरीका',
  },
  upiGpay: {
    en: 'UPI / Google Pay',
    hi: 'UPI / गूगल पे',
  },
  card: {
    en: 'Credit / Debit Card',
    hi: 'क्रेडिट / डेबिट कार्ड',
  },
  cod: {
    en: 'Cash on Delivery (COD)',
    hi: 'कैश ऑन डिलीवरी (COD)',
  },
  authorizePayment: {
    en: 'AUTHORIZE PAYMENT & ORDER',
    hi: 'भुगतान और ऑर्डर अधिकृत करें',
  },
  orderPlacedSuccess: {
    en: 'Order Placed Successfully!',
    hi: 'ऑर्डर सफलतापूर्वक पूरा हुआ!',
  },
  orderPlacedSub: {
    en: 'Thank you for your purchase. Your payment has been authorized.',
    hi: 'खरीदारी के लिए धन्यवाद। आपका भुगतान अधिकृत कर दिया गया है।',
  },
  transactionId: {
    en: 'Transaction ID:',
    hi: 'लेनदेन (ट्रांजैक्शन) आईडी:',
  },
  estimatedDelivery: {
    en: 'Estimated Delivery:',
    hi: 'अनुमानित डिलीवरी:',
  },
  estimatedDeliveryVal: {
    en: '3-5 Business Days',
    hi: '3-5 कार्य दिवस',
  },
  method: {
    en: 'Method:',
    hi: 'तरीका:',
  },
  continueShopping: {
    en: 'CONTINUE SHOPPING',
    hi: 'शॉपिंग जारी रखें',
  },
  profileTitle: {
    en: 'Profile',
    hi: 'प्रोफ़ाइल',
  },
  joined: {
    en: 'Joined',
    hi: 'शामिल हुए',
  },
  openAdminConsole: {
    en: 'OPEN ADMIN CONTROL CONSOLE',
    hi: 'एडमिन कंट्रोल कंसोल खोलें',
  },
  purchaseOrderHistory: {
    en: 'Purchase Order History',
    hi: 'ऑर्डर इतिहास',
  },
  checkingInvoiceLogs: {
    en: 'Checking invoice logs...',
    hi: 'इनवॉइस लॉग चेक किया जा रहा है...',
  },
  noOrdersPlaced: {
    en: "You haven't placed any orders yet.",
    hi: 'आपने अभी तक कोई ऑर्डर नहीं दिया है।',
  },
  signOut: {
    en: 'Sign Out from Account',
    hi: 'अकाउंट से लॉग आउट करें',
  },
  logOutConfirm: {
    en: 'Are you sure you want to log out?',
    hi: 'क्या आप वाकई लॉग आउट करना चाहते हैं?',
  },
  deliveringTo: {
    en: 'Delivering to:',
    hi: 'डिलिवरी का पता:',
  },
  total: {
    en: 'Total:',
    hi: 'कुल:',
  },
  // Admin Panel i18n
  adminConsole: {
    en: 'Admin Console',
    hi: 'एडमिन कंसोल',
  },
  adminSubtitle: {
    en: 'Manage catalog, orders & users',
    hi: 'कैटलॉग, ऑर्डर और उपयोगकर्ता प्रबंधित करें',
  },
  seedDbBtn: {
    en: 'SEED DB',
    hi: 'डेटाबेस भरें',
  },
  productsTab: {
    en: 'Products',
    hi: 'उत्पाद',
  },
  ordersTab: {
    en: 'Orders',
    hi: 'ऑर्डर',
  },
  usersTab: {
    en: 'Users',
    hi: 'उपयोगकर्ता',
  },
  syncingFirestoreConsole: {
    en: 'Syncing Firestore Console...',
    hi: 'फ़ायरस्टोर कंसोल सिंक हो रहा है...',
  },
  catalogDirectory: {
    en: 'Catalog Directory',
    hi: 'कैटलॉग निर्देशिका',
  },
  addProduct: {
    en: 'Add Product',
    hi: 'उत्पाद जोड़ें',
  },
  cancel: {
    en: 'Cancel',
    hi: 'रद्द करें',
  },
  editProductParams: {
    en: 'Edit Product Parameters',
    hi: 'उत्पाद पैरामीटर संपादित करें',
  },
  createNewCatalog: {
    en: 'Create New Catalog Item',
    hi: 'नया उत्पाद बनाएं',
  },
  productName: {
    en: 'Product Name *',
    hi: 'उत्पाद का नाम *',
  },
  category: {
    en: 'Category',
    hi: 'श्रेणी',
  },
  priceInput: {
    en: 'Selling Price (₹) *',
    hi: 'विक्रय मूल्य (₹) *',
  },
  originalPriceInput: {
    en: 'Original Price (MRP) (₹) *',
    hi: 'मूल्य (MRP) (₹) *',
  },
  inventoryStock: {
    en: 'Inventory Stock',
    hi: 'इन्वेंट्री स्टॉक',
  },
  description: {
    en: 'Description',
    hi: 'विवरण',
  },
  imageUrl: {
    en: 'Image URL *',
    hi: 'छवि (इमेज) URL *',
  },
  chooseFromPresets: {
    en: 'Or choose from high-res presets:',
    hi: 'या उच्च-गुणवत्ता वाले प्रीसेट से चुनें:',
  },
  saveProductChanges: {
    en: 'Save Product Changes',
    hi: 'उत्पाद परिवर्तन सहेजें',
  },
  publishProduct: {
    en: 'Publish Product to Store',
    hi: 'उत्पाद को स्टोर पर प्रकाशित करें',
  },
  noProductsFirestore: {
    en: 'No products in Firestore yet.',
    hi: 'फ़ायरस्टोर में अभी कोई उत्पाद नहीं है।',
  },
  quickSeedBtn: {
    en: 'Quick Seed Catalog Data',
    hi: 'त्वरित डेटाबेस भरें',
  },
  pcs: {
    en: 'pcs',
    hi: 'पीस',
  },
  purchaseOrders: {
    en: 'Purchase Orders',
    hi: 'क्रय आदेश (ऑर्डर)',
  },
  noOrdersApplication: {
    en: 'No orders placed in this application yet.',
    hi: 'इस ऐप में अभी तक कोई ऑर्डर नहीं दिया गया है।',
  },
  customer: {
    en: 'Customer:',
    hi: 'ग्राहक:',
  },
  orderedItems: {
    en: 'Ordered Items',
    hi: 'ऑर्डर किए गए उत्पाद',
  },
  updateTo: {
    en: 'Update to:',
    hi: 'अपडेट करें:',
  },
  process: {
    en: 'Process',
    hi: 'प्रोसेस करें',
  },
  ship: {
    en: 'Ship',
    hi: 'शिप करें',
  },
  deliver: {
    en: 'Deliver',
    hi: 'डिलीवर करें',
  },
  registeredUsers: {
    en: 'Registered Users',
    hi: 'पंजीकृत उपयोगकर्ता',
  },
  adminLabel: {
    en: 'Admin',
    hi: 'एडमिन',
  },
  userLabel: {
    en: 'User',
    hi: 'उपयोगकर्ता',
  },
  revokeAdmin: {
    en: 'Revoke Admin',
    hi: 'एडमिन हटाएँ',
  },
  makeAdmin: {
    en: 'Make Admin',
    hi: 'एडमिन बनाएँ',
  },
  // Auth View i18n
  createAdminPrompt: {
    en: 'Welcome! You are the first registered user, so you have been granted ADMIN privileges automatically.',
    hi: 'स्वागत है! आप पहले पंजीकृत उपयोगकर्ता हैं, इसलिए आपको स्वचालित रूप से एडमिन अधिकार दिए गए हैं।',
  },
  googleSignIn: {
    en: 'Continue with Google',
    hi: 'गूगल के साथ जारी रखें',
  },
  or: {
    en: 'or',
    hi: 'या',
  },
  signUpHeading: {
    en: 'Create Shop Account',
    hi: 'नया खाता बनाएं',
  },
  logInHeading: {
    en: 'Welcome back!',
    hi: 'आपका स्वागत है!',
  },
  signUpSub: {
    en: 'Register with email to explore our collections',
    hi: 'संग्रह देखने के लिए ईमेल के साथ पंजीकरण करें',
  },
  logInSub: {
    en: 'Log in to manage orders, wishlist, and profile details',
    hi: 'ऑर्डर, विशलिस्ट और प्रोफ़ाइल प्रबंधित करने के लिए लॉग इन करें',
  },
  fullNameInput: {
    en: 'Full Name',
    hi: 'पूरा नाम',
  },
  emailInput: {
    en: 'Email Address',
    hi: 'ईमेल पता',
  },
  passwordInput: {
    en: 'Password',
    hi: 'पासवर्ड',
  },
  signUpBtn: {
    en: 'Register & Create Account',
    hi: 'पंजीकरण करें और खाता बनाएं',
  },
  logInBtn: {
    en: 'Log In securely',
    hi: 'सुरक्षित लॉग इन करें',
  },
  alreadyHaveAccount: {
    en: 'Already have an account?',
    hi: 'पहले से ही एक खाता है?',
  },
  dontHaveAccount: {
    en: "Don't have an account?",
    hi: 'खाता नहीं है?',
  },
  switchToLogIn: {
    en: 'Log In here',
    hi: 'यहाँ लॉग इन करें',
  },
  switchToSignUp: {
    en: 'Create account',
    hi: 'खाता बनाएं',
  },
  termsText: {
    en: 'By continuing, you accept our standard buyer terms and privacy practices.',
    hi: 'जारी रखकर, आप हमारे खरीदार नियमों और गोपनीयता प्रथाओं को स्वीकार करते हैं।',
  },
  all: {
    en: 'All',
    hi: 'सभी',
  },
  electronics: {
    en: 'Electronics',
    hi: 'इलेक्ट्रॉनिक्स',
  },
  footwear: {
    en: 'Footwear',
    hi: 'जूते-चप्पल',
  },
  accessories: {
    en: 'Accessories',
    hi: 'सहायक सामग्री',
  },
  homeDecor: {
    en: 'Home Decor',
    hi: 'होम डेकॉर',
  }
};

// Translates categories dynamically
export function translateCategory(catName: string, lang: Language): string {
  switch (catName.toLowerCase()) {
    case 'all': return TRANSLATIONS.all[lang];
    case 'electronics': return TRANSLATIONS.electronics[lang];
    case 'footwear': return TRANSLATIONS.footwear[lang];
    case 'accessories': return TRANSLATIONS.accessories[lang];
    case 'home decor': return TRANSLATIONS.homeDecor[lang];
    default: return catName;
  }
}

// Translate a translation key
export function t(key: keyof typeof TRANSLATIONS | string, lang: Language): string {
  const dictionary = TRANSLATIONS[key];
  if (dictionary) {
    return dictionary[lang];
  }
  return String(key);
}

// Formatter for Indian Rupees (₹)
export function formatPrice(price: number): string {
  // Uses Indian numbering system: ₹1,50,000.00 or ₹15,999
  const formatted = price.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });
  return `₹${formatted}`;
}
