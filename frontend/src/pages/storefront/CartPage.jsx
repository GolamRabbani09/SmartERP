import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Activity, 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowLeft, 
  ArrowRight, 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  Package, 
  User, 
  ShoppingBag, 
  LogOut 
} from 'lucide-react';
import '../../styles/Storefront.css';

const CartPage = () => {
  const navigate = useNavigate();

  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('storefront_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [customer, setCustomer] = useState(() => {
    const saved = localStorage.getItem('customer_account');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    localStorage.setItem('storefront_cart', JSON.stringify(cart));
  }, [cart]);

  const updateQuantity = (productId, delta) => {
    const updated = cart
      .map(item => {
        if (item.id === productId) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      })
      .filter(Boolean);
    setCart(updated);
  };

  const removeItem = (productId) => {
    const updated = cart.filter(item => item.id !== productId);
    setCart(updated);
  };

  const clearCart = () => {
    if (window.confirm("Are you sure you want to remove all items from your cart?")) {
      setCart([]);
      localStorage.removeItem('storefront_cart');
    }
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + Number(item.selling_price) * item.quantity, 0);
  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="storefront-page">
      {/* Sticky Header */}
      <header className="storefront-nav-sticky">
        <div className="storefront-nav-inner">
          <Link to="/shop" className="storefront-brand">
            <Activity size={28} color="#2563eb" />
            <span>SmartERP <span style={{ color: '#2563eb' }}>Store</span></span>
          </Link>

          <div className="storefront-actions">
            {customer && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Link 
                  to="/shop" 
                  className="btn-admin-link"
                  style={{ background: '#eff6ff', color: '#1d4ed8', borderColor: '#bfdbfe', textDecoration: 'none' }}
                >
                  <ShoppingBag size={16} /> Shop Catalog
                </Link>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: 700 }}>
                  <User size={16} color="#2563eb" />
                  <span>{customer.name}</span>
                </div>
              </div>
            )}

            <Link to="/shop" className="btn-admin-link" style={{ textDecoration: 'none' }}>
              <ArrowLeft size={16} /> Continue Shopping
            </Link>
          </div>
        </div>
      </header>

      {/* Main Cart Page Content */}
      <div className="storefront-content" style={{ maxWidth: '1200px', margin: '2.5rem auto', padding: '0 1.5rem' }}>
        
        {/* Breadcrumb Navigation */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#64748b', marginBottom: '1.5rem' }}>
          <Link to="/shop" style={{ color: '#2563eb', textDecoration: 'none', fontWeight: 600 }}>Home</Link>
          <span>/</span>
          <span style={{ color: '#0f172a', fontWeight: 700 }}>Shopping Cart List</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#0f172a', margin: 0 }}>
            Shopping Cart ({totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'})
          </h1>
          {cart.length > 0 && (
            <button 
              onClick={clearCart}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#ef4444',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <Trash2 size={16} /> Clear All Items
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '6rem 2rem',
            background: '#ffffff',
            borderRadius: '24px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 4px 20px rgba(0,0,0,0.02)'
          }}>
            <ShoppingCart size={72} color="#cbd5e1" style={{ margin: '0 auto 1.5rem' }} />
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0 0 0.5rem', color: '#0f172a' }}>
              Your shopping cart is currently empty
            </h2>
            <p style={{ color: '#64748b', marginBottom: '2rem', fontSize: '1rem' }}>
              Looks like you haven't added any products to your cart yet.
            </p>
            <Link 
              to="/shop" 
              className="btn-primary"
              style={{ display: 'inline-flex', padding: '0.9rem 2.25rem', borderRadius: '12px', fontSize: '1rem', textDecoration: 'none' }}
            >
              <ArrowLeft size={18} /> Explore Products Catalog
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '2.5rem', alignItems: 'flex-start' }}>
            
            {/* Left Column: Cart Items Table List */}
            <div style={{
              background: '#ffffff',
              borderRadius: '20px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 20px rgba(0,0,0,0.02)',
              overflow: 'hidden'
            }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '2.5fr 1fr 1.2fr 1fr 40px',
                padding: '1.25rem 1.5rem',
                background: '#f8fafc',
                borderBottom: '1px solid #e2e8f0',
                fontSize: '0.85rem',
                fontWeight: 700,
                color: '#64748b'
              }}>
                <div>Product</div>
                <div style={{ textAlign: 'center' }}>Price</div>
                <div style={{ textAlign: 'center' }}>Quantity</div>
                <div style={{ textAlign: 'right' }}>Total</div>
                <div></div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {cart.map((item) => {
                  const itemTotal = Number(item.selling_price) * item.quantity;
                  return (
                    <div 
                      key={item.id} 
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '2.5fr 1fr 1.2fr 1fr 40px',
                        padding: '1.5rem',
                        alignItems: 'center',
                        borderBottom: '1px solid #f1f5f9'
                      }}
                    >
                      {/* Product Thumbnail & Info */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div 
                          style={{
                            width: '64px',
                            height: '64px',
                            borderRadius: '12px',
                            overflow: 'hidden',
                            background: '#f8fafc',
                            border: '1px solid #e2e8f0',
                            flexShrink: 0,
                            cursor: 'pointer'
                          }}
                          onClick={() => navigate(`/shop/product/${item.id}`)}
                        >
                          {item.image_url ? (
                            <img src={item.image_url} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <Package size={28} color="#94a3b8" />
                            </div>
                          )}
                        </div>

                        <div>
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#2563eb', textTransform: 'uppercase' }}>
                            {item.category_name || 'Electronics'}
                          </span>
                          <h3 
                            style={{ margin: '2px 0 0', fontSize: '0.98rem', fontWeight: 700, color: '#0f172a', cursor: 'pointer' }}
                            onClick={() => navigate(`/shop/product/${item.id}`)}
                          >
                            {item.name}
                          </h3>
                          <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>SKU: {item.product_code || item.id}</span>
                        </div>
                      </div>

                      {/* Unit Price */}
                      <div style={{ textAlign: 'center', fontWeight: 700, color: '#334155', fontSize: '0.95rem' }}>
                        ${Number(item.selling_price).toFixed(2)}
                      </div>

                      {/* Quantity Selector */}
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          border: '1.5px solid #cbd5e1',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          background: '#fff'
                        }}>
                          <button 
                            type="button" 
                            onClick={() => updateQuantity(item.id, -1)}
                            style={{ padding: '4px 10px', border: 'none', background: '#f8fafc', cursor: 'pointer', color: '#334155' }}
                          >
                            <Minus size={13} />
                          </button>
                          <span style={{ fontWeight: 800, padding: '4px 12px', minWidth: '32px', textAlign: 'center', fontSize: '0.9rem' }}>
                            {item.quantity}
                          </span>
                          <button 
                            type="button" 
                            onClick={() => updateQuantity(item.id, 1)}
                            style={{ padding: '4px 10px', border: 'none', background: '#f8fafc', cursor: 'pointer', color: '#334155' }}
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>

                      {/* Item Subtotal */}
                      <div style={{ textAlign: 'right', fontWeight: 900, color: '#0f172a', fontSize: '1.05rem' }}>
                        ${itemTotal.toFixed(2)}
                      </div>

                      {/* Delete Action */}
                      <div style={{ textAlign: 'right' }}>
                        <button 
                          type="button" 
                          onClick={() => removeItem(item.id)}
                          style={{ border: 'none', background: 'transparent', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
                          title="Remove item"
                        >
                          <Trash2 size={18} onMouseEnter={e => e.currentTarget.style.color = '#ef4444'} onMouseLeave={e => e.currentTarget.style.color = '#94a3b8'} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Cart Table Footer */}
              <div style={{ padding: '1.5rem', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Link to="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#2563eb', fontWeight: 700, textDecoration: 'none', fontSize: '0.9rem' }}>
                  <ArrowLeft size={16} /> Continue Shopping
                </Link>
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                  Need help? Contact our support team 24/7.
                </div>
              </div>
            </div>

            {/* Right Column: Order Summary & Checkout Action */}
            <div style={{
              background: '#ffffff',
              borderRadius: '20px',
              padding: '2rem',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
              position: 'sticky',
              top: '90px'
            }}>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 900, color: '#0f172a', margin: '0 0 1.25rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem' }}>
                Order Summary
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.95rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                  <span>Items Subtotal ({totalItemsCount}):</span>
                  <span style={{ fontWeight: 700, color: '#0f172a' }}>${cartSubtotal.toFixed(2)}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                  <span>Estimated Delivery:</span>
                  <span style={{ fontWeight: 700, color: '#16a34a' }}>FREE ($0.00)</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                  <span>VAT / Taxes:</span>
                  <span style={{ fontWeight: 600, color: '#64748b' }}>Included</span>
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '1.5rem',
                  fontWeight: 900,
                  color: '#0f172a',
                  borderTop: '2px solid #f1f5f9',
                  paddingTop: '1rem',
                  marginTop: '0.5rem'
                }}>
                  <span>Grand Total:</span>
                  <span style={{ color: '#2563eb' }}>${cartSubtotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Proceed to Checkout Button */}
              <button 
                type="button" 
                onClick={() => navigate('/shop/checkout')}
                className="btn-primary"
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  padding: '1.1rem',
                  borderRadius: '14px',
                  fontSize: '1.05rem',
                  fontWeight: 900,
                  marginTop: '1.75rem',
                  background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                  boxShadow: '0 6px 20px rgba(37, 99, 235, 0.4)'
                }}
              >
                Proceed to Checkout <ArrowRight size={18} style={{ marginLeft: '6px' }} />
              </button>

              {/* Trust Badges */}
              <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: '#475569', fontWeight: 600 }}>
                  <Truck size={16} color="#2563eb" /> Free nationwide delivery
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: '#475569', fontWeight: 600 }}>
                  <ShieldCheck size={16} color="#2563eb" /> Official warranty & verified payment
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: '#475569', fontWeight: 600 }}>
                  <RotateCcw size={16} color="#2563eb" /> 30-Day return guarantee
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
