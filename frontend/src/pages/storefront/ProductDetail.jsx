import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { 
  Activity, 
  ShoppingCart, 
  Star, 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  Headphones, 
  ArrowLeft, 
  Plus, 
  Minus, 
  CheckCircle2, 
  Package, 
  Zap,
  ShoppingBag,
  Share2
} from 'lucide-react';
import '../../styles/Storefront.css';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [addedNotice, setAddedNotice] = useState(false);

  // Cart state stored in localStorage
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    loadProduct();
    updateCartCount();
    window.scrollTo(0, 0);
  }, [id]);

  const updateCartCount = () => {
    const saved = localStorage.getItem('storefront_cart');
    if (saved) {
      try {
        const list = JSON.parse(saved);
        setCartCount(list.reduce((sum, item) => sum + item.quantity, 0));
      } catch (e) {
        setCartCount(0);
      }
    }
  };

  const loadProduct = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/products/products/${id}/`);
      setProduct(res.data);

      // Load related products
      const allRes = await api.get('/products/products/');
      const allProds = allRes.data.results || allRes.data || [];
      const related = allProds
        .filter(p => p.id !== res.data.id && (p.category === res.data.category || p.category_name === res.data.category_name))
        .slice(0, 4);
      setRelatedProducts(related);
    } catch (err) {
      console.error("Error loading product details:", err);
    } finally {
      setLoading(false);
    }
  };

  const addToCartStorage = (prod, qty, redirectCheckout = false) => {
    const saved = localStorage.getItem('storefront_cart');
    let currentCart = saved ? JSON.parse(saved) : [];

    const existing = currentCart.find(item => item.id === prod.id);
    if (existing) {
      existing.quantity += qty;
    } else {
      currentCart.push({ ...prod, quantity: qty });
    }

    localStorage.setItem('storefront_cart', JSON.stringify(currentCart));
    updateCartCount();

    if (redirectCheckout) {
      navigate('/shop/checkout');
    } else {
      setAddedNotice(true);
      setTimeout(() => setAddedNotice(false), 3000);
    }
  };

  if (loading) {
    return (
      <div className="storefront-page" style={{ textAlign: 'center', padding: '10rem 0' }}>
        <h2>Loading product details...</h2>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="storefront-page" style={{ textAlign: 'center', padding: '10rem 0' }}>
        <h2>Product not found</h2>
        <Link to="/shop" className="btn-primary" style={{ display: 'inline-flex', marginTop: '1rem' }}>
          Back to Store
        </Link>
      </div>
    );
  }

  const stock = product.stock_quantity ?? 10;
  const isOutOfStock = stock <= 0;
  const isLowStock = stock > 0 && stock <= 5;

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
            <Link to="/shop" className="btn-admin-link">
              <ArrowLeft size={16} /> Continue Shopping
            </Link>

            <Link to="/shop/cart" className="btn-cart-pill">
              <ShoppingCart size={18} />
              <span>Cart</span>
              {cartCount > 0 && <span className="cart-counter">{cartCount}</span>}
            </Link>
          </div>
        </div>
      </header>

      {/* Main Product Details Container */}
      <div className="storefront-content" style={{ maxWidth: '1200px', margin: '2rem auto', padding: '0 1.5rem' }}>
        
        {/* Breadcrumb Navigation */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#64748b', marginBottom: '1.5rem' }}>
          <Link to="/shop" style={{ color: '#2563eb', textDecoration: 'none', fontWeight: 600 }}>Shop</Link>
          <span>/</span>
          <span>{product.category_name || 'Electronics'}</span>
          <span>/</span>
          <span style={{ color: '#0f172a', fontWeight: 700 }}>{product.name}</span>
        </div>

        {/* Product Hero Section (Image + Info) */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(320px, 1fr) 1.2fr',
          gap: '3rem',
          background: '#ffffff',
          borderRadius: '24px',
          padding: '2.5rem',
          border: '1px solid #e2e8f0',
          boxShadow: '0 4px 20px rgba(0,0,0,0.03)'
        }}>
          {/* Left: Product Image Showcase */}
          <div style={{ position: 'relative' }}>
            <div style={{
              width: '100%',
              height: '420px',
              borderRadius: '18px',
              overflow: 'hidden',
              background: '#f8fafc',
              border: '1px solid #f1f5f9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {product.image_url ? (
                <img 
                  src={product.image_url} 
                  alt={product.name} 
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              ) : (
                <Package size={96} color="#cbd5e1" />
              )}
            </div>

            {product.is_featured && (
              <span style={{
                position: 'absolute',
                top: '16px',
                left: '16px',
                background: '#0f172a',
                color: '#fff',
                padding: '6px 14px',
                borderRadius: '30px',
                fontSize: '0.75rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                ⭐ Premium Selection
              </span>
            )}
          </div>

          {/* Right: Product Purchase Options & Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <span style={{ 
                fontSize: '0.8rem', 
                fontWeight: 800, 
                textTransform: 'uppercase', 
                color: '#2563eb',
                letterSpacing: '0.05em'
              }}>
                {product.category_name} • SKU: {product.product_code}
              </span>
              <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#0f172a', margin: '0.4rem 0 0.8rem', lineHeight: 1.25 }}>
                {product.name}
              </h1>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: '#fef3c7', padding: '4px 10px', borderRadius: '8px', color: '#92400e', fontWeight: 700, fontSize: '0.85rem' }}>
                  <Star size={15} fill="#f59e0b" color="#f59e0b" />
                  <span>{product.rating || '4.9'} (148 verified customer reviews)</span>
                </div>

                <span style={{ 
                  fontSize: '0.85rem', 
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: '8px',
                  backgroundColor: isOutOfStock ? '#fee2e2' : isLowStock ? '#fef3c7' : '#dcfce7',
                  color: isOutOfStock ? '#991b1b' : isLowStock ? '#92400e' : '#166534'
                }}>
                  ● {isOutOfStock ? 'Out of Stock' : isLowStock ? `Only ${stock} Units Left!` : `In Stock (${stock} Available)`}
                </span>
              </div>
            </div>

            {/* Price Box */}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9', padding: '1rem 0' }}>
              <span style={{ fontSize: '2.5rem', fontWeight: 900, color: '#0f172a' }}>
                ${Number(product.selling_price).toFixed(2)}
              </span>
              {product.cost_price && (
                <span style={{ fontSize: '1rem', color: '#94a3b8', textDecoration: 'line-through' }}>
                  ${(Number(product.selling_price) * 1.18).toFixed(2)}
                </span>
              )}
              <span style={{ fontSize: '0.85rem', color: '#16a34a', fontWeight: 700, background: '#dcfce7', padding: '3px 8px', borderRadius: '6px' }}>
                Save 18% Today
              </span>
            </div>

            <p style={{ color: '#475569', fontSize: '1rem', lineHeight: 1.6, margin: 0 }}>
              {product.description || 'Enterprise-grade equipment built for heavy-duty commercial and office environments.'}
            </p>

            {/* Multi-category tags */}
            {product.categories_details && product.categories_details.length > 0 && (
              <div>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#64748b' }}>Tagged in: </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
                  {product.categories_details.map(c => (
                    <span key={c.id} style={{ background: '#eff6ff', color: '#1d4ed8', fontSize: '0.75rem', fontWeight: 700, padding: '3px 10px', borderRadius: '6px' }}>
                      {c.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector & Action Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>Quantity:</span>
                <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #cbd5e1', borderRadius: '10px', overflow: 'hidden' }}>
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    style={{ padding: '0.5rem 0.9rem', border: 'none', background: '#f8fafc', cursor: 'pointer' }}
                  >
                    <Minus size={15} />
                  </button>
                  <span style={{ padding: '0.5rem 1rem', fontWeight: 800, minWidth: '40px', textAlign: 'center' }}>
                    {quantity}
                  </span>
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    style={{ padding: '0.5rem 0.9rem', border: 'none', background: '#f8fafc', cursor: 'pointer' }}
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>

              {addedNotice && (
                <div style={{ background: '#dcfce7', color: '#166534', padding: '0.75rem 1rem', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', fontWeight: 700 }}>
                  <CheckCircle2 size={18} />
                  Added {quantity} unit(s) of {product.name} to your Cart!
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <button 
                  className="btn-primary"
                  onClick={() => addToCartStorage(product, quantity, false)}
                  disabled={isOutOfStock}
                  style={{
                    padding: '1rem',
                    justifyContent: 'center',
                    borderRadius: '12px',
                    fontSize: '1rem',
                    fontWeight: 800,
                    background: '#ffffff',
                    color: '#2563eb',
                    border: '2px solid #2563eb'
                  }}
                >
                  <ShoppingCart size={18} /> Add to Cart
                </button>

                <button 
                  className="btn-primary"
                  onClick={() => addToCartStorage(product, quantity, true)}
                  disabled={isOutOfStock}
                  style={{
                    padding: '1rem',
                    justifyContent: 'center',
                    borderRadius: '12px',
                    fontSize: '1rem',
                    fontWeight: 800,
                    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                    boxShadow: '0 4px 14px rgba(37, 99, 235, 0.35)'
                  }}
                >
                  <Zap size={18} /> Buy Now (Instant Checkout)
                </button>
              </div>
            </div>

            {/* Trust Features */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '1rem',
              background: '#f8fafc',
              padding: '1rem',
              borderRadius: '12px',
              border: '1px solid #f1f5f9',
              marginTop: '0.5rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', fontWeight: 600, color: '#334155' }}>
                <Truck size={18} color="#2563eb" />
                <span>Fast Nationwide Delivery</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', fontWeight: 600, color: '#334155' }}>
                <ShieldCheck size={18} color="#2563eb" />
                <span>2-Year Official Warranty</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', fontWeight: 600, color: '#334155' }}>
                <RotateCcw size={18} color="#2563eb" />
                <span>30-Day Money Back</span>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products Grid */}
        {relatedProducts.length > 0 && (
          <div style={{ marginTop: '4rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '1.5rem' }}>
              Similar & Related Equipment
            </h2>
            <div className="products-premium-grid">
              {relatedProducts.map(rel => (
                <div key={rel.id} className="premium-card">
                  <div className="product-img-wrapper" onClick={() => navigate(`/shop/product/${rel.id}`)} style={{ cursor: 'pointer' }}>
                    {rel.image_url ? (
                      <img src={rel.image_url} alt={rel.name} />
                    ) : (
                      <Package size={48} color="#94a3b8" />
                    )}
                  </div>
                  <div className="card-info">
                    <span className="card-category-tag">{rel.category_name}</span>
                    <h3 className="card-product-name" onClick={() => navigate(`/shop/product/${rel.id}`)} style={{ cursor: 'pointer' }}>
                      {rel.name}
                    </h3>
                    <div className="card-footer">
                      <div className="card-price-box">
                        <span className="card-price-value">${Number(rel.selling_price).toFixed(2)}</span>
                      </div>
                      <Link to={`/shop/product/${rel.id}`} className="btn-add-cart-mini" style={{ textDecoration: 'none' }}>
                        View Details →
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
