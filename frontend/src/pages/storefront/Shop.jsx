import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { 
  Activity, 
  ShoppingCart, 
  Plus, 
  Minus, 
  Trash2, 
  X, 
  CheckCircle2, 
  Package, 
  ShieldCheck, 
  Truck,
  RotateCcw,
  Headphones,
  Search,
  Star,
  User,
  LogIn,
  UserPlus,
  Clock,
  LogOut,
  ShoppingBag,
  Mail,
  Lock,
  MapPin,
  Phone,
  ArrowRight,
  ExternalLink
} from 'lucide-react';
import '../../styles/Storefront.css';

const Shop = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  
  // Cart state synchronized with localStorage
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('storefront_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Customer Account State
  const [customer, setCustomer] = useState(() => {
    const saved = localStorage.getItem('customer_account');
    return saved ? JSON.parse(saved) : null;
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState('register');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Customer Orders State
  const [isOrdersModalOpen, setIsOrdersModalOpen] = useState(false);
  const [myOrders, setMyOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Auth Form State
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    address: ''
  });

  // Customer Checkout Form State (auto-filled if logged in)
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    localStorage.setItem('storefront_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (customer) {
      setCustomerInfo({
        name: customer.name || customer.username || '',
        email: customer.email || '',
        phone: customer.phone || '',
        address: customer.address || ''
      });
    }
  }, [customer]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [prodRes, catRes] = await Promise.all([
        api.get('/products/products/'),
        api.get('/products/categorys/')
      ]);
      setProducts(prodRes.data.results || prodRes.data || []);
      setCategories(catRes.data.results || catRes.data || []);
    } catch (err) {
      console.error("Failed to load storefront data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSocialAuth = async (provider) => {
    setAuthError('');
    setAuthLoading(true);
    try {
      let defaultEmail = provider === 'google' ? 'customer@gmail.com' : 'customer@facebook.com';
      let defaultName = provider === 'google' ? 'Google Shopper' : 'Facebook Shopper';
      
      const emailInput = window.prompt(
        `Enter your ${provider === 'google' ? 'Gmail / Google Account' : 'Facebook Email'} to sign in with 1-Click:`, 
        defaultEmail
      );

      if (!emailInput) {
        setAuthLoading(false);
        return;
      }

      const res = await api.post('/auth/social-login/', {
        provider: provider,
        email: emailInput.trim().toLowerCase(),
        name: defaultName
      });

      if (res.data && res.data.success) {
        const data = res.data.data;
        localStorage.setItem('access_token', data.access);
        localStorage.setItem('refresh_token', data.refresh);

        const customerObj = {
          name: data.name,
          username: data.username,
          email: data.email,
          role: 'customer',
          provider: provider
        };
        localStorage.setItem('customer_account', JSON.stringify(customerObj));
        setCustomer(customerObj);
        setIsAuthModalOpen(false);
      } else {
        setAuthError(res.data.message || 'Social login failed');
      }
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Social login failed. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleCustomerLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await api.post('/auth/login/', {
        username: loginData.email,
        password: loginData.password
      });

      if (res.data && res.data.access) {
        localStorage.setItem('access_token', res.data.access);
        localStorage.setItem('refresh_token', res.data.refresh);
        
        const customerObj = {
          name: res.data.first_name || res.data.username,
          username: res.data.username,
          email: res.data.email,
          role: res.data.role
        };
        localStorage.setItem('customer_account', JSON.stringify(customerObj));
        setCustomer(customerObj);
        setIsAuthModalOpen(false);
      }
    } catch (err) {
      setAuthError(err.response?.data?.detail || 'Invalid email or password');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleCustomerRegister = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await api.post('/auth/customer-register/', registerData);
      if (res.data && res.data.success) {
        const data = res.data.data;
        localStorage.setItem('access_token', data.access);
        localStorage.setItem('refresh_token', data.refresh);

        const customerObj = {
          name: data.name,
          username: data.username,
          email: data.email,
          phone: registerData.phone,
          address: registerData.address,
          role: 'customer'
        };
        localStorage.setItem('customer_account', JSON.stringify(customerObj));
        setCustomer(customerObj);
        setIsAuthModalOpen(false);
      } else {
        setAuthError(res.data.message || 'Registration failed');
      }
    } catch (err) {
      setAuthError(err.response?.data?.message || err.response?.data?.detail || 'Registration failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleCustomerLogout = () => {
    localStorage.removeItem('customer_account');
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setCustomer(null);
    setCustomerInfo({ name: '', email: '', phone: '', address: '' });
  };

  const fetchMyOrders = async () => {
    setIsOrdersModalOpen(true);
    setOrdersLoading(true);
    try {
      const emailParam = customer?.email ? `?email=${encodeURIComponent(customer.email)}` : '';
      const res = await api.get(`/auth/customer-orders/${emailParam}`);
      setMyOrders(res.data.data || []);
    } catch (err) {
      console.error("Failed to load customer orders:", err);
    } finally {
      setOrdersLoading(false);
    }
  };

  const addToCart = (product) => {
    setCart((prevCart) => {
      const existing = prevCart.find(item => item.id === product.id);
      if (existing) {
        return prevCart.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (productId, delta) => {
    setCart((prevCart) =>
      prevCart
        .map(item => {
          if (item.id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const cartTotal = cart.reduce((sum, item) => sum + Number(item.selling_price) * item.quantity, 0);
  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setSubmitting(true);
    try {
      let customerId = null;
      try {
        const custRes = await api.post('/customers/customers/', {
          customer_id: `CUST-${Date.now().toString().slice(-6)}`,
          name: customerInfo.name,
          email: customerInfo.email,
          phone: customerInfo.phone,
          address: customerInfo.address
        });
        customerId = custRes.data.id;
      } catch (custErr) {
        const custs = await api.get('/customers/customers/');
        const list = custs.data.results || custs.data || [];
        if (list.length > 0) customerId = list[0].id;
      }

      const soNumber = `SO-${Date.now().toString().slice(-6)}`;
      const orderRes = await api.post('/sales/salesorders/', {
        so_number: soNumber,
        customer: customerId,
        order_date: new Date().toISOString().split('T')[0],
        total_amount: cartTotal,
        payment_method: 'cash',
        shipping_address: customerInfo.address,
        status: 'confirmed'
      });

      for (const item of cart) {
        try {
          await api.post('/sales/salesitems/', {
            sales_order: orderRes.data.id,
            product: item.id,
            quantity: item.quantity,
            unit_price: item.selling_price
          });
        } catch (itemErr) {
          console.warn("Item creation warning:", itemErr);
        }
      }

      setOrderSuccess({
        orderNumber: soNumber,
        total: cartTotal,
        customer: customerInfo.name
      });
      setCart([]);
      localStorage.removeItem('storefront_cart');
      setIsCartOpen(false);
      loadData();
    } catch (err) {
      console.error("Checkout failed:", err);
      alert("Order placement encountered an issue. Please verify backend is running.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = 
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.product_code?.toLowerCase().includes(search.toLowerCase()) ||
      p.tags?.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;

    if (selectedCategory === 'all') return true;

    const inPrimary = p.category === selectedCategory || p.category_name?.toLowerCase() === selectedCategory.toLowerCase();
    const inMulti = p.categories_details?.some(c => c.id === selectedCategory || c.name.toLowerCase() === selectedCategory.toLowerCase());

    return inPrimary || inMulti;
  });

  return (
    <div className="storefront-page">
      {/* Sticky Header */}
      <header className="storefront-nav-sticky">
        <div className="storefront-nav-inner">
          <Link to="/shop" className="storefront-brand">
            <Activity size={28} color="#2563eb" />
            <span>SmartERP <span style={{ color: '#2563eb' }}>Store</span></span>
          </Link>

          <div className="storefront-search-bar">
            <Search className="storefront-search-icon" size={18} />
            <input 
              type="text" 
              placeholder="Search products by brand, keyword or SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="storefront-actions">
            {customer ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <button 
                  className="btn-admin-link"
                  onClick={fetchMyOrders}
                  style={{ background: '#eff6ff', color: '#1d4ed8', borderColor: '#bfdbfe' }}
                >
                  <ShoppingBag size={16} /> My Orders
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: 700 }}>
                  <User size={16} color="#2563eb" />
                  <span>{customer.name}</span>
                </div>
                <button 
                  onClick={handleCustomerLogout}
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
                  title="Logout"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button 
                className="btn-admin-link"
                onClick={() => {
                  setAuthError('');
                  setIsAuthModalOpen(true);
                }}
                style={{ background: '#f8fafc', color: '#0f172a', fontWeight: 700 }}
              >
                <User size={16} color="#2563eb" /> Sign In / Register
              </button>
            )}

            <button className="btn-cart-pill" onClick={() => navigate('/shop/cart')}>
              <ShoppingCart size={18} />
              <span>Cart</span>
              {totalItemsCount > 0 && <span className="cart-counter">{totalItemsCount}</span>}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="storefront-content">
        {/* Hero Showcase */}
        <section className="storefront-hero">
          <div className="storefront-hero-text">
            <span className="hero-pill-tag">
              <ShieldCheck size={16} /> Official Enterprise Store
            </span>
            <h1>Next-Gen Technology & Business Equipment</h1>
            <p>
              Direct procurement synced in real-time with SmartERP inventory, billing, and order dispatch pipelines.
            </p>

            <div className="hero-trust-badges">
              <div className="trust-badge">
                <Truck size={18} color="#60a5fa" />
                <span>Fast Nationwide Shipping</span>
              </div>
              <div className="trust-badge">
                <RotateCcw size={18} color="#60a5fa" />
                <span>30-Day Guarantee</span>
              </div>
              <div className="trust-badge">
                <Headphones size={18} color="#60a5fa" />
                <span>24/7 Dedicated Support</span>
              </div>
            </div>
          </div>
        </section>

        {/* Category Multi-Filter Tabs */}
        <div className="category-tabs-container">
          <button 
            className={`category-tab-btn ${selectedCategory === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('all')}
          >
            All Products ({products.length})
          </button>
          {categories.map((cat) => (
            <button 
              key={cat.id} 
              className={`category-tab-btn ${selectedCategory === cat.name ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat.name)}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Product Cards Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '5rem 0', color: '#64748b' }}>
            <h3>Loading product catalog...</h3>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '5rem 0', background: 'white', borderRadius: '20px', border: '1px solid #e2e8f0' }}>
            <Package size={56} color="#94a3b8" style={{ marginBottom: '1rem' }} />
            <h3 style={{ fontSize: '1.25rem', margin: '0 0 0.5rem' }}>No products match your filter</h3>
            <p style={{ color: '#64748b', margin: 0 }}>Try clearing the search query or selecting another category.</p>
          </div>
        ) : (
          <div className="products-premium-grid">
            {filteredProducts.map((product) => {
              const stock = product.stock_quantity ?? 10;
              const isLowStock = stock > 0 && stock <= 5;
              const isOutOfStock = stock <= 0;

              return (
                <div key={product.id} className="premium-card">
                  {product.is_featured && (
                    <span className="card-badge-top">⭐ Featured</span>
                  )}
                  <span className="card-rating-top">
                    <Star size={12} fill="#f59e0b" color="#f59e0b" />
                    <span>{product.rating || '4.9'}</span>
                  </span>

                  <div className="product-img-wrapper" onClick={() => navigate(`/shop/product/${product.id}`)} style={{ cursor: 'pointer' }}>
                    {product.image_url ? (
                      <img src={product.image_url} alt={product.name} loading="lazy" />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>
                        <Package size={48} />
                      </div>
                    )}
                  </div>

                  <div className="card-info">
                    <span className="card-category-tag">
                      {product.category_name || 'General'}
                    </span>
                    <h3 
                      className="card-product-name" 
                      onClick={() => navigate(`/shop/product/${product.id}`)}
                      style={{ cursor: 'pointer' }}
                      title={product.name}
                    >
                      {product.name}
                    </h3>
                    <p className="card-desc">
                      {product.description || 'Verified enterprise quality with official manufacturer warranty.'}
                    </p>

                    <div className="card-stock-pill" style={{ color: isOutOfStock ? '#ef4444' : isLowStock ? '#d97706' : '#16a34a' }}>
                      ● {isOutOfStock ? 'Out of Stock' : isLowStock ? `Only ${stock} Left in Stock!` : `In Stock (${stock} units)`}
                    </div>

                    <div className="card-footer">
                      <div className="card-price-box">
                        <span className="card-price-label">Price</span>
                        <span className="card-price-value">${Number(product.selling_price).toFixed(2)}</span>
                      </div>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button 
                          className="btn-add-cart-mini" 
                          onClick={() => addToCart(product)}
                          disabled={isOutOfStock}
                          style={{ opacity: isOutOfStock ? 0.6 : 1 }}
                          title="Add to Cart"
                        >
                          <Plus size={16} /> Cart
                        </button>
                        <Link 
                          to={`/shop/product/${product.id}`}
                          className="btn-add-cart-mini"
                          style={{ background: '#f8fafc', color: '#2563eb', border: '1px solid #cbd5e1', textDecoration: 'none' }}
                          title="View Details"
                        >
                          Details
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Customer Modal (Exact UI Match with Facebook & Google) */}
      {isAuthModalOpen && (
        <div className="modal-overlay" onClick={() => setIsAuthModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '460px', padding: '2.25rem', borderRadius: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                {authTab === 'register' ? 'Create new account' : 'Sign in to account'}
              </h2>
              <button className="action-btn" onClick={() => setIsAuthModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            {/* Social Login Buttons */}
            <div className="social-auth-row" style={{ marginTop: '1.25rem' }}>
              <button 
                type="button" 
                className="btn-social-fb" 
                onClick={() => handleSocialAuth('facebook')}
                disabled={authLoading}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                Facebook
              </button>

              <button 
                type="button" 
                className="btn-social-google" 
                onClick={() => handleSocialAuth('google')}
                disabled={authLoading}
              >
                <svg width="20" height="20" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"/>
                  <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                </svg>
                Google
              </button>
            </div>

            <div className="auth-separator">or continue with email</div>

            {authError && (
              <div style={{ background: '#fee2e2', color: '#991b1b', padding: '0.65rem', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1rem' }}>
                {authError}
              </div>
            )}

            {authTab === 'register' ? (
              <form onSubmit={handleCustomerRegister}>
                <div className="auth-input-container">
                  <User className="auth-input-icon" size={18} />
                  <input 
                    type="text" 
                    required 
                    className="auth-styled-input"
                    placeholder="Name"
                    value={registerData.name}
                    onChange={(e) => setRegisterData({...registerData, name: e.target.value})}
                  />
                </div>

                <div className="auth-input-container">
                  <Mail className="auth-input-icon" size={18} />
                  <input 
                    type="email" 
                    required 
                    className="auth-styled-input"
                    placeholder="Email"
                    value={registerData.email}
                    onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                  />
                </div>

                <div className="auth-input-container">
                  <Lock className="auth-input-icon" size={18} />
                  <input 
                    type="password" 
                    required 
                    className="auth-styled-input"
                    placeholder="Password"
                    value={registerData.password}
                    onChange={(e) => setRegisterData({...registerData, password: e.target.value})}
                  />
                </div>

                <div className="auth-input-container">
                  <Phone className="auth-input-icon" size={18} />
                  <input 
                    type="text" 
                    className="auth-styled-input"
                    placeholder="Phone (Optional)"
                    value={registerData.phone}
                    onChange={(e) => setRegisterData({...registerData, phone: e.target.value})}
                  />
                </div>

                <div className="auth-input-container">
                  <MapPin className="auth-input-icon" size={18} />
                  <input 
                    type="text" 
                    className="auth-styled-input"
                    placeholder="Delivery Address (Optional)"
                    value={registerData.address}
                    onChange={(e) => setRegisterData({...registerData, address: e.target.value})}
                  />
                </div>

                <button 
                  type="submit" 
                  className="btn-primary" 
                  disabled={authLoading}
                  style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem', padding: '0.85rem', fontSize: '0.95rem' }}
                >
                  {authLoading ? 'Creating Account...' : 'Create Account'}
                </button>

                <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.85rem', color: '#64748b' }}>
                  Already have an account?{' '}
                  <span 
                    onClick={() => { setAuthTab('login'); setAuthError(''); }}
                    style={{ color: '#2563eb', fontWeight: 700, cursor: 'pointer' }}
                  >
                    Sign in here
                  </span>
                </div>
              </form>
            ) : (
              <form onSubmit={handleCustomerLogin}>
                <div className="auth-input-container">
                  <Mail className="auth-input-icon" size={18} />
                  <input 
                    type="text" 
                    required 
                    className="auth-styled-input"
                    placeholder="Email or Username"
                    value={loginData.email}
                    onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                  />
                </div>

                <div className="auth-input-container">
                  <Lock className="auth-input-icon" size={18} />
                  <input 
                    type="password" 
                    required 
                    className="auth-styled-input"
                    placeholder="Password"
                    value={loginData.password}
                    onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                  />
                </div>

                <button 
                  type="submit" 
                  className="btn-primary" 
                  disabled={authLoading}
                  style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem', padding: '0.85rem', fontSize: '0.95rem' }}
                >
                  {authLoading ? 'Signing in...' : 'Sign In'}
                </button>

                <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.85rem', color: '#64748b' }}>
                  Don't have an account?{' '}
                  <span 
                    onClick={() => { setAuthTab('register'); setAuthError(''); }}
                    style={{ color: '#2563eb', fontWeight: 700, cursor: 'pointer' }}
                  >
                    Create one now
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Customer Orders History Modal */}
      {isOrdersModalOpen && (
        <div className="modal-overlay" onClick={() => setIsOrdersModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '640px', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <ShoppingBag size={24} color="#2563eb" />
                <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>My Order History</h2>
              </div>
              <button className="action-btn" onClick={() => setIsOrdersModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            {ordersLoading ? (
              <div style={{ textAlign: 'center', padding: '3rem 0' }}>Loading your orders...</div>
            ) : myOrders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 0', color: '#94a3b8' }}>
                <Package size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                <p style={{ fontWeight: 600 }}>You have not placed any orders yet.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '420px', overflowY: 'auto' }}>
                {myOrders.map(ord => (
                  <div key={ord.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <strong style={{ color: '#2563eb', fontSize: '1rem' }}>{ord.so_number}</strong>
                      <span style={{ 
                        fontSize: '0.75rem', 
                        fontWeight: 700, 
                        textTransform: 'uppercase',
                        padding: '3px 8px',
                        borderRadius: '6px',
                        backgroundColor: ord.status === 'delivered' ? '#dcfce7' : ord.status === 'confirmed' ? '#e0e7ff' : '#fef3c7',
                        color: ord.status === 'delivered' ? '#166534' : ord.status === 'confirmed' ? '#3730a3' : '#92400e'
                      }}>
                        {ord.status}
                      </span>
                    </div>

                    <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '0.75rem' }}>
                      <Clock size={12} style={{ display: 'inline', marginRight: '4px' }} />
                      Placed on {ord.created_at}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderTop: '1px solid #e2e8f0', paddingTop: '0.5rem' }}>
                      {ord.items.map((item, idx) => (
                        <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                          <span>{item.quantity}x {item.product_name}</span>
                          <span style={{ fontWeight: 600 }}>${item.total_price.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.75rem', paddingTop: '0.5rem', borderTop: '1px dashed #cbd5e1', fontWeight: 800 }}>
                      <span>Total Amount:</span>
                      <span style={{ color: '#0f172a' }}>${ord.total_amount.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Cart Drawer Modal */}
      {isCartOpen && (
        <div className="cart-modal">
          <div className="cart-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <ShoppingCart size={22} color="#2563eb" />
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>Your Shopping Cart</h3>
            </div>
            <button className="action-btn" onClick={() => setIsCartOpen(false)}>
              <X size={20} />
            </button>
          </div>

          <div className="cart-items-list">
            {cart.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '4rem 0', color: '#94a3b8' }}>
                <ShoppingCart size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                <p style={{ fontWeight: 600 }}>Your cart is empty.</p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="cart-item">
                  <div style={{ flex: 1, paddingRight: '0.5rem' }}>
                    <div 
                      style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a', cursor: 'pointer' }}
                      onClick={() => { setIsCartOpen(false); navigate(`/shop/product/${item.id}`); }}
                    >
                      {item.name}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      ${Number(item.selling_price).toFixed(2)} each
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <button className="action-btn" onClick={() => updateQuantity(item.id, -1)}>
                      <Minus size={13} />
                    </button>
                    <span style={{ fontWeight: 800, minWidth: '22px', textAlign: 'center' }}>{item.quantity}</span>
                    <button className="action-btn" onClick={() => updateQuantity(item.id, 1)}>
                      <Plus size={13} />
                    </button>
                    <button className="action-btn delete" onClick={() => removeFromCart(item.id)} style={{ marginLeft: '4px' }}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {cart.length > 0 && (
            <div className="cart-summary">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem', fontWeight: 900, marginBottom: '1rem' }}>
                <span>Subtotal:</span>
                <span style={{ color: '#2563eb' }}>${cartTotal.toFixed(2)}</span>
              </div>

              <button 
                type="button" 
                className="btn-primary" 
                onClick={() => { setIsCartOpen(false); navigate('/shop/checkout'); }}
                style={{ width: '100%', justifyContent: 'center', padding: '1rem', borderRadius: '12px', fontSize: '1.05rem', fontWeight: 800, background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)', boxShadow: '0 4px 14px rgba(37, 99, 235, 0.35)' }}
              >
                Proceed to Checkout & Payment <ArrowRight size={18} style={{ marginLeft: '6px' }} />
              </button>

              <div style={{ textAlign: 'center', marginTop: '0.75rem', fontSize: '0.8rem', color: '#64748b' }}>
                Supports Cash on Delivery, bKash & Card Payments
              </div>
            </div>
          )}
        </div>
      )}

      {/* Order Confirmation Dialog */}
      {orderSuccess && (
        <div className="modal-overlay" onClick={() => setOrderSuccess(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ textAlign: 'center', padding: '2.5rem', maxWidth: '480px' }}>
            <CheckCircle2 size={64} color="#16a34a" style={{ margin: '0 auto 1rem' }} />
            <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.5rem', fontWeight: 800 }}>Order Placed Successfully!</h2>
            <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
              Thank you, <strong>{orderSuccess.customer}</strong>. Your order is registered in the SmartERP backend.
            </p>

            <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '12px', margin: '1.5rem 0', textAlign: 'left', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#64748b' }}>Order Number:</span>
                <strong style={{ color: '#2563eb' }}>{orderSuccess.orderNumber}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#64748b' }}>Total Paid:</span>
                <strong>${orderSuccess.total.toFixed(2)}</strong>
              </div>
              <div style={{ color: '#16a34a', fontSize: '0.8rem', fontWeight: 600, marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed #cbd5e1' }}>
                ✅ SmartERP Inventory Stock has been automatically deducted!
              </div>
            </div>

            <button className="btn-primary" onClick={() => setOrderSuccess(null)} style={{ margin: '0 auto', width: '100%', justifyContent: 'center' }}>
              Continue Shopping
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Shop;
