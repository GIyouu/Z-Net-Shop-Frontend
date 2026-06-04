// ============================================================
// KONFIGURASI APLIKASI Z-NET SHOP
// ============================================================
// [TODO-BACKEND] File ini adalah pusat konfigurasi untuk switch
// antara mode dummy (development tanpa backend) dan mode API
// (connect ke backend Golang).
//
// CARA SWITCH KE BACKEND:
// 1. Ubah APP_MODE dari 'dummy' ke 'api'
// 2. Pastikan VITE_API_URL di .env sudah benar
// 3. Pastikan backend sudah running di port 8080
// ============================================================

// [DUMMY-MODE] - Sekarang pakai dummy data
// [API-MODE]   - Uncomment saat backend ready
export const APP_MODE = 'dummy';
// export const APP_MODE = 'api';

// ============================================================
// API CONFIGURATION
// ============================================================
export const API_CONFIG = {
  // [TODO-BACKEND] Pastikan URL ini match dengan backend lu
  // Default: http://localhost:8080/api
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  timeout: 10000, // 10 detik
  
  // [TODO-BACKEND] Backend pakai pagination dengan param 'size'
  // Options yang valid: 25, 50, 100 (default 25)
  pagination: {
    defaultPage: 1,
    defaultSize: 25,
    validSizes: [25, 50, 100]
  }
};

// ============================================================
// AUTH CONFIGURATION
// ============================================================
// [TODO-BACKEND] Backend response format:
// {
//   status: "OK",
//   message: "Login berhasil.",
//   data: {
//     user: { id, username, email, first_name, last_name },
//     token: { access_token: "eyJhbGci..." }
//   }
// }
export const AUTH_CONFIG = {
  tokenKey: 'token',           // localStorage key untuk token
  userKey: 'user',             // localStorage key untuk user data
  tokenPath: 'token.access_token', // Path ke token di response
};

// ============================================================
// ORDER STATUS (BAHASA INDONESIA - SESUAI BACKEND!)
// ============================================================
// [TODO-BACKEND] Status order dari backend pakai Bahasa Indonesia
// Enum: 'pending', 'diproses', 'dikirim', 'diterima', 'dibatalkan'
export const ORDER_STATUS = {
  PENDING: 'pending',
  DIPROSES: 'diproses',
  DIKIRIM: 'dikirim',
  DITERIMA: 'diterima',
  DIBATALKAN: 'dibatalkan'
};

export const ORDER_STATUS_LABELS = {
  pending: '⏳ Pending',
  diproses: '🔄 Diproses',
  dikirim: '🚚 Dikirim',
  diterima: '✅ Diterima',
  dibatalkan: '❌ Dibatalkan'
};

// ============================================================
// PAYMENT STATUS
// ============================================================
// [TODO-BACKEND] Enum: 'pending', 'success', 'failed'
export const PAYMENT_STATUS = {
  PENDING: 'pending',
  SUCCESS: 'success',
  FAILED: 'failed'
};

// ============================================================
// TESTING CREDENTIALS (dari migration/main.go)
// ============================================================
// [TODO-BACKEND] Default password untuk semua user hasil seeding
export const TEST_CREDENTIALS = {
  defaultPassword: 'password123',
  // Username bisa dilihat dari data/products.json (field user_name)
};

// ============================================================
// DUMMY DATA - PRODUCTS
// ============================================================
// [DUMMY-MODE] - Data ini dipakai saat APP_MODE = 'dummy'
// [API-MODE]   - Data ini bisa dihapus kalau backend udah stabil
// [TODO-BACKEND] Field 'deskripsi' TIDAK ada di response list produk
// dari backend (cuma ada di detail). Jadi dummy ini lebih lengkap
// dari yang backend kasih di list.
export const DUMMY_PRODUCTS = [
  {
    id: "1",
    nama: "Nike Air Max Pro",
    deskripsi: "Sepatu lari premium dengan bantalan udara maksimal.",
    harga: 2500000,
    stock: 10,
    rating: 4.5,
    categories: "Sepatu,Olahraga",
    image_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300"
  },
  {
    id: "2",
    nama: "Adidas Ultraboost",
    deskripsi: "Material daur ulang dengan responsivitas tinggi.",
    harga: 3200000,
    stock: 5,
    rating: 4.7,
    categories: "Sepatu,Lari",
    image_url: "https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=300"
  },
  {
    id: "3",
    nama: "Puma Suede Classic",
    deskripsi: "Gaya klasik yang gak pernah mati.",
    harga: 1500000,
    stock: 15,
    rating: 4.3,
    categories: "Sepatu,Casual",
    image_url: "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=300"
  },
  {
    id: "4",
    nama: "New Balance 574",
    deskripsi: "Sneaker ikonik dengan kenyamanan maksimal.",
    harga: 1800000,
    stock: 8,
    rating: 4.6,
    categories: "Sepatu,Sneakers",
    image_url: "https://images.unsplash.com/photo-1539185441755-769473a23570?w=300"
  },
  {
    id: "5",
    nama: "Converse Chuck Taylor",
    deskripsi: "Legenda sneaker sejak 1917.",
    harga: 900000,
    stock: 20,
    rating: 4.4,
    categories: "Sepatu,Casual",
    image_url: "https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=300"
  },
  {
    id: "6",
    nama: "Vans Old Skool",
    deskripsi: "Sneaker skateboard klasik dengan stripe ikonik.",
    harga: 1100000,
    stock: 12,
    rating: 4.5,
    categories: "Sepatu,Skate",
    image_url: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=300"
  }
];

// ============================================================
// DUMMY DATA - USER (untuk testing tanpa backend)
// ============================================================
// [DUMMY-MODE] - User dummy untuk testing UI
export const DUMMY_USER = {
  id: "user-dummy-001",
  username: "johndoe",
  email: "john.doe@example.com",
  first_name: "John",
  last_name: "Doe"
};

// ============================================================
// DUMMY DATA - CART
// ============================================================
// [DUMMY-MODE] - Cart dummy untuk testing UI
// [TODO-BACKEND] Format sesuai CartResponse dari backend
export const DUMMY_CART = [
  {
    id: "cart-001",
    user_id: "user-dummy-001",
    product_id: "1",
    quantity: 2,
    product: DUMMY_PRODUCTS[0]
  },
  {
    id: "cart-002",
    user_id: "user-dummy-001",
    product_id: "2",
    quantity: 1,
    product: DUMMY_PRODUCTS[1]
  }
];

// ============================================================
// DUMMY DATA - ORDERS
// ============================================================
// [DUMMY-MODE] - Orders dummy untuk testing UI
// [TODO-BACKEND] Format sesuai OrderResponse dari backend
// Status pakai Bahasa Indonesia!
export const DUMMY_ORDERS = [
  {
    id: "order-001",
    user_id: "user-dummy-001",
    total_amount: 8200000,
    status: "diterima",
    order_items: [
      {
        id: "item-001",
        product_id: "1",
        quantity: 2,
        price: 2500000,
        product: DUMMY_PRODUCTS[0]
      },
      {
        id: "item-002",
        product_id: "2",
        quantity: 1,
        price: 3200000,
        product: DUMMY_PRODUCTS[1]
      }
    ],
    created_at: "2024-05-20T10:30:00Z",
    updated_at: "2024-05-22T14:00:00Z"
  },
  {
    id: "order-002",
    user_id: "user-dummy-001",
    total_amount: 1500000,
    status: "diproses",
    order_items: [
      {
        id: "item-003",
        product_id: "3",
        quantity: 1,
        price: 1500000,
        product: DUMMY_PRODUCTS[2]
      }
    ],
    created_at: "2024-05-25T09:15:00Z",
    updated_at: "2024-05-25T09:15:00Z"
  }
];

// ============================================================
// DUMMY DATA - AI RECOMMENDATIONS (dengan skor)
// ============================================================
// [DUMMY-MODE] - Data rekomendasi dengan skor CB/CF/Total
// [TODO-BACKEND] Format sesuai AIRecommendationResponse
export const DUMMY_RECOMMENDATIONS = {
  user_id: "user-dummy-001",
  strategy: "hybrid",
  recommendations: DUMMY_PRODUCTS.map((p, idx) => ({
    ...p,
    cb_score: parseFloat((Math.random() * 100).toFixed(2)),
    cf_score: parseFloat((Math.random() * 100).toFixed(2)),
    total_score: parseFloat((Math.random() * 100).toFixed(2))
  })),
  total: 6
};

// ============================================================
// DUMMY DATA - CHAT MESSAGES
// ============================================================
// [DUMMY-MODE] - Chat messages untuk testing AI chat UI
export const DUMMY_CHAT_MESSAGES = [
  {
    role: "assistant",
    content: "Halo! 👋 Saya AI Assistant Z-Net Shop. Ada yang bisa dibantu?"
  }
];