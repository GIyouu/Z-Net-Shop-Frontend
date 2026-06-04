import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import './DashboardLayout.css';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="dashboard-layout">
      <Navbar onMenuToggle={toggleSidebar} />
      
      {/* Overlay untuk nutup sidebar (diklik di luar) */}
      <div 
        className={`sidebar-backdrop ${sidebarOpen ? 'active' : ''}`}
        onClick={closeSidebar}
      />
      
      <div className="dashboard-wrapper">
        {/* Sidebar melekat di sini */}
        <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />
        
        {/* Konten Utama */}
        <main className={`dashboard-content ${sidebarOpen ? 'shifted' : ''}`}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}