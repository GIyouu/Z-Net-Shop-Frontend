import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import './MainLayout.css';

// ============================================
// LAYOUT: MainLayout
// ============================================
// Layout utama untuk halaman publik (Home, Cart, ProductDetail)
// dengan Navbar + Sidebar
// 
// ⚠️ ChatAssistant sudah di-render global di App.jsx
// ============================================

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="main-layout">
      <Navbar onMenuToggle={toggleSidebar} />
      
      {/* Overlay untuk nutup sidebar (diklik di luar) */}
      <div 
        className={`sidebar-backdrop ${sidebarOpen ? 'active' : ''}`}
        onClick={closeSidebar}
      />
      
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />
      
      {/* Konten Utama */}
      <main className={`main-content ${sidebarOpen ? 'shifted' : ''}`}>
        <Outlet />
      </main>
    </div>
  );
}