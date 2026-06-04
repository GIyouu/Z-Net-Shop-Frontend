import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Import Layouts
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';
import AuthLayout from './layouts/AuthLayout';

// Import Pages
import Home from './pages/Home';
import Cart from './pages/Cart';        // <-- PASTIKAN INI ADA
import Profile from './pages/Profile';
import Order from './pages/Order';
import Login from './pages/Login';
import Register from './pages/Register';

// Import Global Components
import ChatAssistant from './components/ChatAssistant';

function App() {
  return (
    <Router>
      <Routes>
        {/* Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Main Routes (Pakai Navbar biasa) */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/cart" element={<Cart />} />   {/* <-- ROUTE INI */}
        </Route>

        {/* Dashboard Routes (Pakai Navbar + Sidebar) */}
        <Route element={<DashboardLayout />}>
          <Route path="/profile" element={<Profile />} />
          <Route path="/order" element={<Order />} />
        </Route>
      </Routes>
      <ChatAssistant />
    </Router>
  );
}

export default App;