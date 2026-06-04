import { useState, useRef, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { chatService } from '../services/chatService';
import { APP_MODE } from '../config';
import './ChatAssistant.css';

// ============================================
// KOMPONEN: ChatAssistant
// ============================================
// [TODO-BACKEND] AI Chat Assistant dengan 2 mode:
// 1. DUMMY MODE: Simulasi AI response lokal
// 2. API MODE: Connect ke POST /api/ai/chat
//
// BACKEND CHAT FLOW:
// 1. Frontend kirim:
//    {
//      message: string,
//      session_id?: string,
//      user_id?: string,
//      history?: [{ role: "user"|"assistant", content: "..." }]
//    }
// 2. Backend return:
//    {
//      reply: "Balasan AI...",
//      session_id: "session-uuid",
//      suggested_products: [ ...AIProductInfo ],
//      model_used: "llama-3.1-70b"
//    }
//
// ⚠️ IMPORTANT:
// 1. AI bisa return suggested_products di dalam balasan!
// 2. Session ID dipakai untuk maintain conversation context
// 3. Backend simpan chat history di Redis (auto-expire)
// 4. Butuh JWT token untuk personalisasi
// ============================================

export default function ChatAssistant() {
  const { user, isAuthenticated } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { 
      id: 1, 
      text: "Halo! 👋 Saya AI Assistant Z-Net Shop. Ada yang bisa dibantu cari produknya?", 
      sender: 'bot' 
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [suggestedProducts, setSuggestedProducts] = useState([]);
  const messagesEndRef = useRef(null);

  // Auto-scroll ke bawah setiap ada pesan baru
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    // Clear suggested products dari pesan sebelumnya
    setSuggestedProducts([]);

    const userMessage = { id: Date.now(), text: inputText, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    const currentInput = inputText;
    setInputText('');
    setIsTyping(true);

    try {
      let reply;
      let products = [];
      
      // [DUMMY-MODE] - Simulasi AI lokal
      if (APP_MODE === 'dummy') {
        const result = await simulateAIResponse(currentInput);
        reply = result.reply;
        products = result.products || [];
      } 
      // [API-MODE] - Uncomment saat backend ready
      else {
        /*
        // Build history untuk backend
        const history = messages.slice(-10).map(msg => ({
          role: msg.sender === 'user' ? 'user' : 'assistant',
          content: msg.text
        }));
        
        const response = await chatService.sendMessage(currentInput, {
          sessionId: sessionId,
          userId: user?.id,
          history: history
        });
        
        reply = response.data?.reply || 'Maaf, saya tidak mengerti.';
        products = response.data?.suggested_products || [];
        
        // Update session ID untuk conversation continuity
        if (response.data?.session_id) {
          setSessionId(response.data.session_id);
        }
        */
        
        // Fallback ke dummy kalau API mode belum aktif
        const result = await simulateAIResponse(currentInput);
        reply = result.reply;
        products = result.products || [];
      }

      // Tambah pesan bot
      setMessages(prev => [...prev, { 
        id: Date.now() + 1, 
        text: reply, 
        sender: 'bot' 
      }]);

      // Simpan suggested products
      if (products.length > 0) {
        setSuggestedProducts(products);
      }

    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { 
        id: Date.now() + 1, 
        text: 'Maaf, terjadi kesalahan. Silakan coba lagi.', 
        sender: 'bot' 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  // Simulasi AI buat mode dummy
  const simulateAIResponse = async (text) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    const lowerText = text.toLowerCase();

    if (lowerText.includes('halo') || lowerText.includes('hi')) {
      return {
        reply: "Halo! Selamat datang di Z-Net Shop. Mau cari produk apa hari ini?",
        products: []
      };
    } else if (lowerText.includes('sepatu') || lowerText.includes('nike')) {
      return {
        reply: "Nike Air Max Pro sedang trending! Harganya Rp 2.500.000 dengan rating 4.5⭐. Mau saya tambahkan ke keranjang?",
        products: [
          {
            id: '1',
            nama: 'Nike Air Max Pro',
            harga: 2500000,
            rating: 4.5,
            categories: 'Sepatu,Olahraga',
            image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=100'
          }
        ]
      };
    } else if (lowerText.includes('murah') || lowerText.includes('promo')) {
      return {
        reply: "Kami punya banyak promo! Cek bagian 'Rekomendasi Pilihan' di beranda ya.",
        products: []
      };
    } else if (lowerText.includes('checkout') || lowerText.includes('bayar')) {
      return {
        reply: "Silakan buka keranjang Anda dan klik tombol 'Checkout Sekarang'.",
        products: []
      };
    } else if (lowerText.includes('ongkir') || lowerText.includes('kirim')) {
      return {
        reply: "Ongkir akan dihitung otomatis saat checkout berdasarkan alamat pengiriman Anda.",
        products: []
      };
    }
    
    return {
      reply: "Maaf, saya belum mengerti. Coba tanya tentang 'sepatu', 'harga', atau 'promo' ya.",
      products: []
    };
  };

  // Handle klik produk yang disaranin AI
  const handleProductClick = (product) => {
    console.log('AI suggested product clicked:', product);
    // [TODO-BACKEND] Nanti navigate ke halaman detail produk
    // navigate(`/product/${product.id}`);
  };

  return (
    <div className="chat-widget">
      {/* Floating Button */}
      {!isOpen && (
        <button className="chat-fab" onClick={() => setIsOpen(true)}>
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          <span className="chat-badge">AI</span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="chat-window">
          <div className="chat-header">
            <div className="chat-header-info">
              <div className="bot-avatar">🤖</div>
              <div>
                <h4>AI Assistant</h4>
                <span className="status-online">● Online</span>
              </div>
            </div>
            <button className="close-chat" onClick={() => setIsOpen(false)}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          <div className="chat-messages">
            {messages.map(msg => (
              <div key={msg.id} className={`message ${msg.sender}`}>
                <div className="bubble">{msg.text}</div>
              </div>
            ))}
            
            {/* Typing Indicator */}
            {isTyping && (
              <div className="message bot">
                <div className="bubble typing">
                  <span>.</span><span>.</span><span>.</span>
                </div>
              </div>
            )}
            
            {/* Suggested Products dari AI */}
            {suggestedProducts.length > 0 && (
              <div className="suggested-products">
                <p className="suggested-title">Produk yang disarankan:</p>
                {suggestedProducts.map(product => (
                  <div 
                    key={product.id} 
                    className="suggested-product-card"
                    onClick={() => handleProductClick(product)}
                  >
                    <img 
                      src={product.image_url} 
                      alt={product.nama}
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/60x60?text=No+Image';
                      }}
                    />
                    <div className="product-info">
                      <h5>{product.nama}</h5>
                      <p className="product-price">
                        {new Intl.NumberFormat('id-ID', {
                          style: 'currency',
                          currency: 'IDR',
                          minimumFractionDigits: 0
                        }).format(product.harga)}
                      </p>
                      {product.rating && (
                        <p className="product-rating">⭐ {product.rating}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          <form className="chat-input-area" onSubmit={handleSend}>
            <input 
              type="text" 
              placeholder="Tanya tentang produk..." 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isTyping}
            />
            <button type="submit" disabled={!inputText.trim() || isTyping}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"/>
                <polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}