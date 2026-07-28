import { Product } from './types';

export const PRESET_PRODUCTS: Omit<Product, 'createdAt'>[] = [
  {
    id: 'preset-watch-pro',
    name: 'RJ Watch Pro',
    description: 'An elegant premium smartwatch designed for the modern lifestyle. Features continuous heart rate monitoring, built-in GPS, sleep quality score, 1.4-inch AMOLED display, and up to 10 days of battery life. Crafted with a space-grade aluminum chassis and water-resistant up to 50 meters.',
    price: 15999.00,
    originalPrice: 19999.00,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
    stock: 25
  },
  {
    id: 'preset-headphones',
    name: 'Acoustic Headphones',
    description: 'Over-ear premium wireless headphones with studio-quality audio engineering. Features active noise-canceling technology, plush memory foam ear cups, intuitive touch swipe controls, and an astounding 40 hours of playtime. Experience crisp highs, deep resonant bass, and unmatched comfort.',
    price: 24999.00,
    originalPrice: 34999.00,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
    stock: 12
  },
  {
    id: 'preset-sneakers',
    name: 'Neo Sneakers',
    description: 'Lightweight, ultra-responsive running sneakers designed to push your limits. Crafted with breathable knit mesh, padded tongue, responsive foam cushioning, and an aggressive traction grip pattern. Ideal for marathons, urban daily strolls, or high-intensity athletic sessions.',
    price: 9999.00,
    originalPrice: 14999.00,
    category: 'Footwear',
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80',
    stock: 40
  },
  {
    id: 'preset-backpack',
    name: 'Leather Backpack',
    description: 'A stylish and versatile heavy-duty leather backpack perfect for school, office, or weekend explorations. Features dedicated 15-inch padded laptop sleeve, reinforced security buckles, quick-access front pockets, and water-repellent exterior canvas backing.',
    price: 6999.00,
    originalPrice: 9999.00,
    category: 'Accessories',
    imageUrl: 'https://images.unsplash.com/photo-1491637639811-60e2756cc1c7?w=600&auto=format&fit=crop&q=80',
    stock: 18
  },
  {
    id: 'preset-phone-ultra',
    name: 'RJ Phone Ultra',
    description: 'The ultimate flagship Android experience with an industry-leading 108MP quad-camera, stunning 120Hz dynamic OLED screen, 12GB of RAM, and supercharge battery tech. Designed with an ultra-thin frame, luxurious ceramic backing, and lightning-fast fingerprint scanner.',
    price: 79999.00,
    originalPrice: 99999.00,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80',
    stock: 10
  },
  {
    id: 'preset-wallet',
    name: 'Minimalist Card Wallet',
    description: 'Sleek, RFID-blocking card holder stitched with genuine full-grain leather. Designed to hold up to 10 cards and cash without bulk. Comes with a secure quick-draw trigger mechanism that fans out cards elegantly for swift checkouts.',
    price: 2499.00,
    originalPrice: 4999.00,
    category: 'Accessories',
    imageUrl: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&auto=format&fit=crop&q=80',
    stock: 50
  },
  {
    id: 'preset-sunglasses',
    name: 'Elegance Sunglasses',
    description: 'Iconic retro-vintage aviator sunglasses with polarization and UV400 protective scratch-resistant glass lenses. Modeled with an ultra-lightweight golden wireframe and comfortable silicone nose grips. Perfect for sunny drives and outdoor styling.',
    price: 3999.00,
    originalPrice: 7999.00,
    category: 'Accessories',
    imageUrl: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&auto=format&fit=crop&q=80',
    stock: 30
  },
  {
    id: 'preset-coffee-mug',
    name: 'Zen Coffee Mug',
    description: 'A beautifully crafted, double-walled ceramic coffee mug with an organic matte finish. Holds up to 12oz of your favorite brew, maintaining optimum hot temperatures while keeping the outer handle cool. Microwave and dishwasher safe.',
    price: 1499.00,
    originalPrice: 2499.00,
    category: 'Home Decor',
    imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80',
    stock: 100
  }
];

export const CATEGORIES = ['All', 'Electronics', 'Footwear', 'Accessories', 'Home Decor'];
