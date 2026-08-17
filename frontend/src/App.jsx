import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Employees from './pages/modules/Employees';
import HR from './pages/modules/HR';
import Attendance from './pages/modules/Attendance';
import Leaves from './pages/modules/Leaves';
import Payroll from './pages/modules/Payroll';
import Customers from './pages/modules/Customers';
import Suppliers from './pages/modules/Suppliers';
import Products from './pages/modules/Products';
import Categories from './pages/modules/Categories';
import Inventory from './pages/modules/Inventory';
import Purchases from './pages/modules/Purchases';
import Sales from './pages/modules/Sales';
import Invoices from './pages/modules/Invoices';
import POS from './pages/modules/POS';
import Users from './pages/modules/Users';
import CRM from './pages/modules/CRM';
import Shop from './pages/storefront/Shop';
import ProductDetail from './pages/storefront/ProductDetail';
import CartPage from './pages/storefront/CartPage';
import Checkout from './pages/storefront/Checkout';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/product/:id" element={<ProductDetail />} />
          <Route path="/shop/cart" element={<CartPage />} />
          <Route path="/shop/checkout" element={<Checkout />} />
          
          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/users" element={<Users />} />
              <Route path="/employees" element={<Employees />} />
              <Route path="/hr" element={<HR />} />
              <Route path="/attendance" element={<Attendance />} />
              <Route path="/leaves" element={<Leaves />} />
              <Route path="/payroll" element={<Payroll />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/suppliers" element={<Suppliers />} />
              <Route path="/products" element={<Products />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/inventory" element={<Inventory />} />
              <Route path="/purchases" element={<Purchases />} />
              <Route path="/sales" element={<Sales />} />
              <Route path="/invoices" element={<Invoices />} />
              <Route path="/pos" element={<POS />} />
              <Route path="/crm" element={<CRM />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
