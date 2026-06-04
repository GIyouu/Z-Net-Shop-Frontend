import api from './api';
import { DUMMY_ORDERS } from '../config';

// ============================================================
// ORDER SERVICE
// ============================================================
// [TODO-BACKEND] Service ini handle semua operasi pesanan
// dengan backend Golang.
//
// ORDER RESPONSE STRUCTURE (dengan nested items):
// {
//   id: "order-uuid",
//   user_id: "user-uuid",
//   total_amount: 5000000,
//   status: "pending" | "diproses" | "dikirim" | "diterima" | "dibatalkan",
//   order_items: [
//     {
//       id, product_id, quantity, price,
//       product: { id, nama, harga, image_url, ... }
//     }
//   ],
//   created_at: "2024-...",
//   updated_at: "2024-..."
// }
//
// IMPORTANT NOTES:
// 1. ⚠️ Status order PAKAI BAHASA INDONESIA!
// 2. Checkout: POST /orders/checkout dengan { cart_ids: [...] }
// 3. Backend auto-delete cart items setelah checkout sukses
// 4. Backend auto-kurangi stock produk
// 5. Row locking untuk prevent race condition
// 6. Permission check: user biasa cuma bisa liat order sendiri
// ============================================================

export const orderService = {
  /**
   * Checkout cart
   * [TODO-BACKEND] Endpoint: POST /api/orders/checkout
   * Request body:
   * {
   *   cart_ids: string[] (required, min 1)
   * }
   * 
   * Response: single OrderResponse
   * 
   * ⚠️ Backend akan:
   * 1. Lock products (row locking)
   * 2. Calculate total amount
   * 3. Create order + order_items
   * 4. Kurangi stock produk
   * 5. Hapus cart items yang di-checkout
   * 
   * ⚠️ Butuh JWT token
   */
  checkout: async (cartItemIds) => {
    // [DUMMY-MODE] - Simulasi checkout
    console.log('📦 [DUMMY] Checkout:', cartItemIds);
    const newOrder = {
      id: 'order-dummy-' + Date.now(),
      user_id: 'user-dummy-001',
      total_amount: 8200000,
      status: 'pending',
      order_items: [
        {
          id: 'item-001',
          product_id: '1',
          quantity: 2,
          price: 2500000,
          product: { id: '1', nama: 'Nike Air Max', harga: 2500000 }
        }
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    return Promise.resolve({
      status: 'Created',
      message: 'Checkout berhasil.',
      data: newOrder
    });

    // [API-MODE] - Uncomment saat backend ready
    /*
    try {
      const response = await api.post('/orders/checkout', {
        cart_ids: cartItemIds
      });
      return response.data;
    } catch (error) {
      console.error('Checkout error:', error);
      throw error;
    }
    */
  },

  /**
   * Get user's order history
   * [TODO-BACKEND] Endpoint: GET /api/orders/me
   * Response: array of OrderResponse
   * 
   * ⚠️ Butuh JWT token
   */
  getOrders: async () => {
    // [DUMMY-MODE] - Return dummy orders
    console.log('📦 [DUMMY] Get orders');
    return Promise.resolve({
      status: 'OK',
      message: 'Daftar pesanan berhasil diambil.',
      data: DUMMY_ORDERS
    });

    // [API-MODE] - Uncomment saat backend ready
    /*
    try {
      const response = await api.get('/orders/me');
      return response.data;
    } catch (error) {
      console.error('Get orders error:', error);
      throw error;
    }
    */
  },

  /**
   * Get order detail by ID
   * [TODO-BACKEND] Endpoint: GET /api/orders/:id
   * Response: single OrderResponse
   * 
   * ⚠️ Permission check:
   * - Admin: bisa liat semua order
   * - User biasa: cuma bisa liat order sendiri
   * - Kalau bukan order sendiri → 403 Forbidden
   * 
   * ⚠️ Butuh JWT token
   */
  getOrderById: async (orderId) => {
    // [DUMMY-MODE] - Return dummy order
    console.log('📦 [DUMMY] Get order by ID:', orderId);
    const order = DUMMY_ORDERS.find(o => o.id === orderId) || DUMMY_ORDERS[0];
    return Promise.resolve({
      status: 'OK',
      message: 'Pesanan ditemukan.',
      data: order
    });

    // [API-MODE] - Uncomment saat backend ready
    /*
    try {
      const response = await api.get(`/orders/${orderId}`);
      return response.data;
    } catch (error) {
      console.error('Get order detail error:', error);
      throw error;
    }
    */
  },

  /**
   * Get all orders (Admin only)
   * [TODO-BACKEND] Endpoint: GET /api/orders
   * Response: array of OrderResponse
   * 
   * ⚠️ Hanya admin yang bisa akses
   * ⚠️ Butuh JWT token dengan role: admin
   */
  getAllOrders: async () => {
    // [DUMMY-MODE] - Return dummy orders
    console.log('📦 [DUMMY] Get all orders (admin)');
    return Promise.resolve({
      status: 'OK',
      message: 'Seluruh daftar pesanan berhasil diambil.',
      data: DUMMY_ORDERS
    });

    // [API-MODE] - Uncomment saat backend ready
    /*
    try {
      const response = await api.get('/orders');
      return response.data;
    } catch (error) {
      console.error('Get all orders error:', error);
      throw error;
    }
    */
  }
};