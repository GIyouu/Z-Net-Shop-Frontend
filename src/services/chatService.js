import api from './api';
import { DUMMY_CHAT_MESSAGES } from '../config';

// ============================================================
// CHAT SERVICE (AI ASSISTANT)
// ============================================================
// [TODO-BACKEND] Service ini handle chat dengan AI assistant
// yang terintegrasi dengan Groq LLM.
//
// BACKEND RESPONSE FORMAT (Chat):
// {
//   status: "OK",
//   message: "Pesan berhasil diproses.",
//   data: {
//     reply: "Balasan dari AI...",
//     session_id: "session-uuid",
//     suggested_products: [ ...AIProductInfo ],
//     model_used: "llama-3.1-70b"
//   }
// }
//
// IMPORTANT NOTES:
// 1. AI bisa return suggested_products di dalam balasan!
// 2. Session ID dipakai untuk maintain conversation context
// 3. Chat history disimpan di Redis (expire otomatis)
// 4. Butuh JWT token untuk personalisasi
// ============================================================

export const chatService = {
  /**
   * Send message to AI assistant
   * [TODO-BACKEND] Endpoint: POST /api/ai/chat
   * Request body:
   * {
   *   message: string (required, min 1, max 2000),
   *   session_id?: string (optional, untuk continue conversation),
   *   user_id?: string (optional, auto-set dari token),
   *   history?: [{ role: "user"|"assistant", content: "..." }]
   * }
   * 
   * Response:
   * {
   *   reply: "Balasan AI...",
   *   session_id: "session-uuid",
   *   suggested_products: [
   *     { id, nama, harga, rating, categories, image_url,
   *       cb_score?, cf_score?, total_score? }
   *   ],
   *   model_used: "llama-3.1-70b"
   * }
   * 
   * ⚠️ AI bisa return produk yang direkomendasikan di suggested_products!
   * ⚠️ Butuh JWT token
   */
  sendMessage: async (message, options = {}) => {
    // [DUMMY-MODE] - Simulasi AI response
    console.log('📦 [DUMMY] Send message:', message);
    
    let reply = "Maaf, saya belum mengerti. Coba tanya tentang produk.";
    const lowerText = message.toLowerCase();
    
    if (lowerText.includes('halo') || lowerText.includes('hi')) {
      reply = "Halo! Selamat datang di Z-Net Shop. Mau cari produk apa hari ini?";
    } else if (lowerText.includes('sepatu') || lowerText.includes('nike')) {
      reply = "Nike Air Max Pro sedang trending! Harganya Rp 2.500.000 dengan rating 4.5⭐.";
    } else if (lowerText.includes('murah') || lowerText.includes('promo')) {
      reply = "Kami punya banyak promo! Cek bagian rekomendasi di beranda ya.";
    }
    
    return Promise.resolve({
      status: 'OK',
      message: 'Pesan berhasil diproses.',
      data: {
        reply: reply,
        session_id: 'session-dummy-' + Date.now(),
        suggested_products: [],
        model_used: 'dummy-model'
      }
    });

    // [API-MODE] - Uncomment saat backend ready
    /*
    try {
      const payload = {
        message: message,
        session_id: options.sessionId,
        user_id: options.userId,
        history: options.history
      };
      
      const response = await api.post('/ai/chat', payload);
      return response.data;
    } catch (error) {
      console.error('Send message error:', error);
      throw error;
    }
    */
  },

  /**
   * Get chat history by session ID
   * [TODO-BACKEND] Endpoint: GET /api/ai/chat/history/:session_id
   * Response:
   * {
   *   session_id: "session-uuid",
   *   messages: [
   *     { role: "user"|"assistant", content: "..." }
   *   ],
   *   total: 10
   * }
   * 
   * ⚠️ Butuh JWT token
   */
  getChatHistory: async (sessionId) => {
    // [DUMMY-MODE] - Return dummy history
    console.log('📦 [DUMMY] Get chat history:', sessionId);
    return Promise.resolve({
      status: 'OK',
      message: 'Riwayat chat berhasil diambil.',
      data: {
        session_id: sessionId,
        messages: DUMMY_CHAT_MESSAGES,
        total: DUMMY_CHAT_MESSAGES.length
      }
    });

    // [API-MODE] - Uncomment saat backend ready
    /*
    try {
      const response = await api.get(`/ai/chat/history/${sessionId}`);
      return response.data;
    } catch (error) {
      console.error('Get chat history error:', error);
      throw error;
    }
    */
  },

  /**
   * Clear chat session
   * [TODO-BACKEND] Endpoint: DELETE /api/ai/chat/session/:session_id
   * 
   * ⚠️ Butuh JWT token
   */
  clearChatSession: async (sessionId) => {
    // [DUMMY-MODE] - Simulasi clear
    console.log('📦 [DUMMY] Clear chat session:', sessionId);
    return Promise.resolve({
      status: 'OK',
      message: 'Sesi chat berhasil dihapus.',
      data: null
    });

    // [API-MODE] - Uncomment saat backend ready
    /*
    try {
      const response = await api.delete(`/ai/chat/session/${sessionId}`);
      return response.data;
    } catch (error) {
      console.error('Clear chat session error:', error);
      throw error;
    }
    */
  }
};