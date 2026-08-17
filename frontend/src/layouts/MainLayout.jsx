import React from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Activity, 
  LayoutDashboard, 
  Users, 
  Briefcase,
  Clock,
  CalendarOff,
  Banknote,
  UserSquare2,
  Truck,
  PackageSearch,
  Box,
  ShoppingCart,
  Receipt,
  FileText,
  MonitorSmartphone,
  Headphones,
  LogOut,
  Bell,
  ShieldCheck,
  Layers
} from 'lucide-react';
import '../styles/Layout.css';

const MainLayout = () => {
  const { user, logout, role, allowed_modules } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const allNavItems = [
    { id: 'dashboard', name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} />, roles: ['owner', 'admin', 'employee', 'customer'] },
    { id: 'users', name: 'User Management', path: '/users', icon: <ShieldCheck size={20} />, roles: ['owner', 'admin', 'employee'] },
    { id: 'employees', name: 'Employees', path: '/employees', icon: <Users size={20} />, roles: ['owner', 'admin'] },
    { id: 'hr', name: 'HR', path: '/hr', icon: <Briefcase size={20} />, roles: ['owner', 'admin'] },
    { id: 'attendance', name: 'Attendance', path: '/attendance', icon: <Clock size={20} />, roles: ['owner', 'admin', 'employee'] },
    { id: 'leaves', name: 'Leave Management', path: '/leaves', icon: <CalendarOff size={20} />, roles: ['owner', 'admin', 'employee'] },
    { id: 'payroll', name: 'Payroll', path: '/payroll', icon: <Banknote size={20} />, roles: ['owner', 'admin', 'employee'] },
    { id: 'customers', name: 'Customers', path: '/customers', icon: <UserSquare2 size={20} />, roles: ['owner', 'admin'] },
    { id: 'suppliers', name: 'Suppliers', path: '/suppliers', icon: <Truck size={20} />, roles: ['owner', 'admin'] },
    { id: 'products', name: 'Products', path: '/products', icon: <PackageSearch size={20} />, roles: ['owner', 'admin'] },
    { id: 'categories', name: 'Categories', path: '/categories', icon: <Layers size={20} />, roles: ['owner', 'admin'] },
    { id: 'inventory', name: 'Inventory', path: '/inventory', icon: <Box size={20} />, roles: ['owner', 'admin'] },
    { id: 'purchases', name: 'Purchase', path: '/purchases', icon: <ShoppingCart size={20} />, roles: ['owner', 'admin'] },
    { id: 'sales', name: 'Sales', path: '/sales', icon: <Activity size={20} />, roles: ['owner', 'admin', 'customer'] },
    { id: 'invoices', name: 'Invoice', path: '/invoices', icon: <FileText size={20} />, roles: ['owner', 'admin', 'customer'] },
    { id: 'pos', name: 'POS', path: '/pos', icon: <MonitorSmartphone size={20} />, roles: ['owner', 'admin'] },
    { id: 'crm', name: 'CRM', path: '/crm', icon: <Headphones size={20} />, roles: ['owner', 'admin', 'customer'] },
  ];

  const currentRole = role || 'owner';

  const navItems = allNavItems.filter(item => {
    if (currentRole === 'owner') return true;
    if (!item.roles.includes(currentRole)) return false;
    if (currentRole === 'admin' && item.id !== 'dashboard' && allowed_modules && allowed_modules.length > 0) {
      return allowed_modules.includes(item.id);
    }
    return true;
  });

  const username = user?.username || 'Admin';
  const initial = username.charAt(0).toUpperCase();

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <Activity size={28} />
          <span>SmartERP</span>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main Content Wrapper */}
      <div className="main-wrapper">
        {/* Topbar */}
        <header className="topbar">
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Welcome back, {username}</h2>
            <span style={{ 
              fontSize: '0.75rem', 
              textTransform: 'uppercase', 
              background: 'var(--primary-color)', 
              color: 'white', 
              padding: '2px 8px', 
              borderRadius: '12px',
              fontWeight: 600
            }}>
              {currentRole}
            </span>
          </div>
          <div className="topbar-right">
            <Link 
              to="/shop" 
              target="_blank" 
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: 'var(--primary-color)',
                textDecoration: 'none',
                padding: '6px 12px',
                borderRadius: '8px',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                border: '1px solid rgba(59, 130, 246, 0.2)'
              }}
            >
              <ShoppingCart size={16} /> View Storefront
            </Link>
            <button style={{ background: 'transparent', color: 'var(--text-muted)' }}>
              <Bell size={20} />
            </button>
            <div className="user-profile">
              <div className="avatar">{initial}</div>
              <span>{username}</span>
            </div>
            <button className="logout-btn" onClick={handleLogout}>
              <LogOut size={18} /> Logout
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
