export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  category: string;
  imageUrl: string;
  stock: number;
  createdAt: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  items: CartItem[];
  totalAmount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  shippingAddress: string;
  paymentMethod?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  createdAt: number;
}

// AdMob configuration & constants
export const ADMOB_CONFIG = {
  APP_ID: "ca-app-pub-3940256099942544~3347511713", // Test AdMob App ID
  BANNER_HOME_ID: "ca-app-pub-3940256099942544/6300978111", // Test Banner ID
  BANNER_PRODUCT_ID: "ca-app-pub-3940256099942544/6300978111", // Test Banner ID
  INTERSTITIAL_ID: "ca-app-pub-3940256099942544/1033173712", // Test Interstitial ID
  
  // To replace with real IDs in production, users can change these variables
  IS_TEST_MODE: true,
};
