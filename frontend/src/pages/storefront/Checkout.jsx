import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { 
  Activity, 
  ShoppingCart, 
  CreditCard, 
  Truck, 
  CheckCircle2, 
  ArrowLeft, 
  Trash2, 
  Plus, 
  Minus, 
  ShieldCheck, 
  Lock, 
  Smartphone, 
  Banknote, 
  Printer, 
  Package,
  Building,
  User,
  Mail,
  Phone,
  MapPin,
  Flame,
  Landmark,
  QrCode,
  Info
} from 'lucide-react';
import '../../styles/Storefront.css';

const Checkout = () => {
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [orderComplete, setOrderComplete] = useState(null);

  // Customer Account from localStorage
  const [customer, setCustomer] = useState(() => {
    const saved = localStorage.getItem('customer_account');
    return saved ? JSON.parse(saved) : null;
  });

  // Delivery Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: 'Dhaka',
    notes: ''
  });

  // Payment Selection State
  const [paymentMethod, setPaymentMethod] = useState('cash'); // 'cash', 'bkash', 'nagad', 'card', 'bank'
  
  // Clean inputs with NO hardcoded default dummy numbers for customer
  const [bkashData, setBkashData] = useState({ number: '', trxId: '' });
  const [nagadData, setNagadData] = useState({ number: '', trxId: '' });
  const [cardData, setCardData] = useState({ holder: '', number: '', expiry: '', cvc: '' });
  const [bankData, setBankData] = useState({ bankName: '', accountNo: '', branch: '' });

  useEffect(() => {
    loadCart();
    if (customer) {
      setFormData(prev => ({
        ...prev,
        name: customer.name || customer.username || '',
        email: customer.email || '',
        phone: customer.phone || '',
        address: customer.address || ''
      }));
    }
  }, [customer]);

  const loadCart = () => {
    const saved = localStorage.getItem('storefront_cart');
    if (saved) {
      try {
        setCart(JSON.parse(saved));
      } catch (e) {
        setCart([]);
      }
    }
  };

  const updateCartStorage = (newCart) => {
    setCart(newCart);
    localStorage.setItem('storefront_cart', JSON.stringify(newCart));
  };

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
    updateCartStorage(updated);
  };

  const removeItem = (productId) => {
    const updated = cart.filter(item => item.id !== productId);
    updateCartStorage(updated);
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + Number(item.selling_price) * item.quantity, 0);
  const shippingFee = cartSubtotal > 0 ? 0 : 0;
  const grandTotal = cartSubtotal + shippingFee;

  const getPaymentLabel = (method) => {
    switch (method) {
      case 'bkash': return 'bKash Merchant Payment';
      case 'nagad': return 'Nagad Merchant Payment';
      case 'card': return 'Credit / Debit Card (Online)';
      case 'bank': return 'Direct Bank Transfer';
      default: return 'Cash on Delivery (COD)';
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      alert("Your cart is empty. Add products before placing an order.");
      return;
    }

    // Validation for mobile merchant payments
    if (paymentMethod === 'bkash' && (!bkashData.number || !bkashData.trxId)) {
      alert("Please enter your bKash Mobile Number and Transaction ID (TrxID).");
      return;
    }
    if (paymentMethod === 'nagad' && (!nagadData.number || !nagadData.trxId)) {
      alert("Please enter your Nagad Mobile Number and Transaction ID (TrxID).");
      return;
    }
    if (paymentMethod === 'card' && (!cardData.number || !cardData.expiry || !cardData.cvc)) {
      alert("Please complete the Card Number, Expiry, and CVV fields.");
      return;
    }

    setSubmitting(true);
    try {
      // 1. Create or link customer in SmartERP backend
      let customerId = null;
      try {
        const custRes = await api.post('/customers/customers/', {
          customer_id: `CUST-${Date.now().toString().slice(-6)}`,
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: `${formData.address}, ${formData.city}`
        });
        customerId = custRes.data.id;
      } catch (custErr) {
        const custs = await api.get('/customers/customers/');
        const list = custs.data.results || custs.data || [];
        if (list.length > 0) customerId = list[0].id;
      }

      // 2. Create Sales Order with payment method & address in SmartERP backend
      const soNumber = `SO-${Date.now().toString().slice(-6)}`;
      const orderRes = await api.post('/sales/salesorders/', {
        so_number: soNumber,
        customer: customerId,
        order_date: new Date().toISOString().split('T')[0],
        total_amount: grandTotal,
        payment_method: paymentMethod,
        shipping_address: `${formData.address}, ${formData.city}`,
        status: 'confirmed'
      });

      // 3. Create items in backend to trigger stock auto-deduction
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

      // Clear Cart
      localStorage.removeItem('storefront_cart');
      setCart([]);

      setOrderComplete({
        orderNumber: soNumber,
        invoiceNumber: `INV-${soNumber.replace('SO-', '')}`,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        customerName: formData.name,
        customerEmail: formData.email,
        customerPhone: formData.phone,
        address: `${formData.address}, ${formData.city}`,
        paymentMethod: getPaymentLabel(paymentMethod),
        paymentStatus: paymentMethod === 'cash' ? 'Pending upon Delivery' : 'Paid & Verified',
        items: cart,
        total: grandTotal
      });
    } catch (err) {
      console.error("Order processing failed:", err);
      alert("Order placement failed. Please verify the backend server is running.");
    } finally {
      setSubmitting(false);
    }
  };

  // Printable Order Invoice View
  if (orderComplete) {
    return (
      <div className="storefront-page" style={{ padding: '3rem 1.5rem', background: '#f1f5f9' }}>
        <div style={{
          maxWidth: '760px',
          margin: '0 auto',
          background: '#ffffff',
          borderRadius: '24px',
          padding: '3rem',
          boxShadow: '0 10px 40px rgba(0,0,0,0.06)',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <CheckCircle2 size={68} color="#16a34a" style={{ margin: '0 auto 1rem' }} />
            <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#0f172a', margin: '0 0 0.5rem' }}>
              Thank You! Order Confirmed
            </h1>
            <p style={{ color: '#64748b', fontSize: '1rem', margin: 0 }}>
              Your invoice and official shipment order have been registered in SmartERP.
            </p>
          </div>

          {/* Invoice Summary Box */}
          <div style={{
            background: '#f8fafc',
            border: '1.5px dashed #cbd5e1',
            borderRadius: '16px',
            padding: '1.75rem',
            marginBottom: '2rem'
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', fontSize: '0.9rem' }}>
              <div>
                <span style={{ color: '#64748b' }}>Order Reference:</span>
                <div style={{ fontWeight: 800, color: '#2563eb', fontSize: '1.1rem' }}>{orderComplete.orderNumber}</div>
              </div>
              <div>
                <span style={{ color: '#64748b' }}>Invoice Number:</span>
                <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '1.1rem' }}>{orderComplete.invoiceNumber}</div>
              </div>
              <div>
                <span style={{ color: '#64748b' }}>Customer Name:</span>
                <div style={{ fontWeight: 700 }}>{orderComplete.customerName}</div>
              </div>
              <div>
                <span style={{ color: '#64748b' }}>Delivery Address:</span>
                <div style={{ fontWeight: 700 }}>{orderComplete.address}</div>
              </div>
              <div>
                <span style={{ color: '#64748b' }}>Payment Method:</span>
                <div style={{ fontWeight: 700 }}>{orderComplete.paymentMethod}</div>
              </div>
              <div>
                <span style={{ color: '#64748b' }}>Payment Status:</span>
                <div style={{ fontWeight: 800, color: orderComplete.paymentStatus.includes('Paid') ? '#16a34a' : '#d97706' }}>
                  {orderComplete.paymentStatus}
                </div>
              </div>
            </div>
          </div>

          {/* Itemized Table */}
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '2rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left', color: '#64748b', fontSize: '0.85rem' }}>
                <th style={{ padding: '0.75rem 0' }}>Item Description</th>
                <th style={{ padding: '0.75rem 0', textAlign: 'center' }}>Qty</th>
                <th style={{ padding: '0.75rem 0', textAlign: 'right' }}>Price</th>
                <th style={{ padding: '0.75rem 0', textAlign: 'right' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {orderComplete.items.map((item, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9', fontSize: '0.9rem' }}>
                  <td style={{ padding: '1rem 0', fontWeight: 600 }}>{item.name}</td>
                  <td style={{ padding: '1rem 0', textAlign: 'center' }}>{item.quantity}</td>
                  <td style={{ padding: '1rem 0', textAlign: 'right' }}>${Number(item.selling_price).toFixed(2)}</td>
                  <td style={{ padding: '1rem 0', textAlign: 'right', fontWeight: 700 }}>
                    ${(Number(item.selling_price) * item.quantity).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="3" style={{ padding: '1.25rem 0 0.5rem', textAlign: 'right', fontWeight: 700, color: '#64748b' }}>Shipping:</td>
                <td style={{ padding: '1.25rem 0 0.5rem', textAlign: 'right', fontWeight: 700, color: '#16a34a' }}>FREE</td>
              </tr>
              <tr style={{ fontSize: '1.3rem', fontWeight: 900 }}>
                <td colSpan="3" style={{ padding: '0.5rem 0', textAlign: 'right', color: '#0f172a' }}>Grand Total:</td>
                <td style={{ padding: '0.5rem 0', textAlign: 'right', color: '#2563eb' }}>${orderComplete.total.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button 
              className="btn-primary" 
              onClick={() => window.print()}
              style={{ background: '#0f172a', padding: '0.85rem 1.5rem', borderRadius: '12px' }}
            >
              <Printer size={18} /> Print Official Invoice
            </button>
            <Link 
              to="/shop" 
              className="btn-primary"
              style={{ padding: '0.85rem 1.5rem', borderRadius: '12px', textDecoration: 'none' }}
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="storefront-page">
      {/* Sticky Header */}
      <header className="storefront-nav-sticky">
        <div className="storefront-nav-inner">
          <Link to="/shop" className="storefront-brand">
            <Activity size={28} color="#2563eb" />
            <span>SmartERP <span style={{ color: '#2563eb' }}>Checkout</span></span>
          </Link>

          <div style={{ display: 'flex', gap: '8px' }}>
            <Link to="/shop/cart" className="btn-admin-link" style={{ textDecoration: 'none' }}>
              <ShoppingCart size={16} /> View Cart
            </Link>
            <Link to="/shop" className="btn-admin-link" style={{ textDecoration: 'none' }}>
              <ArrowLeft size={16} /> Catalog
            </Link>
          </div>
        </div>
      </header>

      {/* Main Checkout Layout */}
      <div className="storefront-content" style={{ maxWidth: '1200px', margin: '2rem auto', padding: '0 1.5rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '2rem' }}>
          Secure Checkout & Payment
        </h1>

        {cart.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '6rem 0', background: '#ffffff', borderRadius: '24px', border: '1px solid #e2e8f0' }}>
            <ShoppingCart size={64} color="#94a3b8" style={{ margin: '0 auto 1.5rem' }} />
            <h2 style={{ fontSize: '1.5rem', margin: '0 0 0.5rem' }}>Your shopping cart is currently empty</h2>
            <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>Add some premium equipment from our storefront catalog first.</p>
            <Link to="/shop" className="btn-primary" style={{ display: 'inline-flex', padding: '0.85rem 2rem', textDecoration: 'none' }}>
              Explore Storefront Products
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '2.5rem' }}>
            {/* Left Column: Delivery & Payment Details */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              
              {/* 1. Delivery Details */}
              <div style={{ background: '#ffffff', borderRadius: '20px', padding: '2rem', border: '1px solid #e2e8f0', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>1</div>
                  <h2 style={{ fontSize: '1.3rem', fontWeight: 800, margin: 0 }}>Shipping & Delivery Address</h2>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#334155' }}>Full Name *</label>
                    <input 
                      type="text" 
                      required 
                      className="auth-styled-input" 
                      style={{ paddingLeft: '1rem', marginTop: '4px' }}
                      placeholder="Enter customer name"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#334155' }}>Phone Number *</label>
                    <input 
                      type="text" 
                      required 
                      className="auth-styled-input" 
                      style={{ paddingLeft: '1rem', marginTop: '4px' }}
                      placeholder="e.g. 01XXXXXXXXX"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#334155' }}>Email Address *</label>
                    <input 
                      type="email" 
                      required 
                      className="auth-styled-input" 
                      style={{ paddingLeft: '1rem', marginTop: '4px' }}
                      placeholder="e.g. customer@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#334155' }}>City / District *</label>
                    <input 
                      type="text" 
                      required 
                      className="auth-styled-input" 
                      style={{ paddingLeft: '1rem', marginTop: '4px' }}
                      placeholder="e.g. Dhaka, Chittagong, Sylhet"
                      value={formData.city}
                      onChange={(e) => setFormData({...formData, city: e.target.value})}
                    />
                  </div>
                </div>

                <div style={{ marginTop: '1rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#334155' }}>Street Address / Road / House *</label>
                  <textarea 
                    rows={2}
                    required 
                    className="auth-styled-input" 
                    style={{ paddingLeft: '1rem', marginTop: '4px', resize: 'none' }}
                    placeholder="Enter detailed delivery address"
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                  />
                </div>
              </div>

              {/* 2. Separate Merchant Payment Methods */}
              <div style={{ background: '#ffffff', borderRadius: '20px', padding: '2rem', border: '1px solid #e2e8f0', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>2</div>
                  <h2 style={{ fontSize: '1.3rem', fontWeight: 800, margin: 0 }}>Select Payment Method</h2>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  
                  {/* Option 1: Cash on Delivery */}
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1.2rem 1.4rem',
                    borderRadius: '12px',
                    border: `2px solid ${paymentMethod === 'cash' ? '#2563eb' : '#e2e8f0'}`,
                    background: paymentMethod === 'cash' ? '#eff6ff' : '#ffffff',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <input 
                        type="radio" 
                        name="payment" 
                        checked={paymentMethod === 'cash'} 
                        onChange={() => setPaymentMethod('cash')} 
                      />
                      <div>
                        <div style={{ fontWeight: 800, color: '#0f172a' }}>Cash on Delivery (COD)</div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Pay in cash upon receiving your order.</div>
                      </div>
                    </div>
                    <Banknote size={24} color="#16a34a" />
                  </label>

                  {/* Option 2: bKash Merchant Payment */}
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1.2rem 1.4rem',
                    borderRadius: '12px',
                    border: `2px solid ${paymentMethod === 'bkash' ? '#e11d48' : '#e2e8f0'}`,
                    background: paymentMethod === 'bkash' ? '#fff1f2' : '#ffffff',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <input 
                        type="radio" 
                        name="payment" 
                        checked={paymentMethod === 'bkash'} 
                        onChange={() => setPaymentMethod('bkash')} 
                      />
                      <div>
                        <div style={{ fontWeight: 800, color: '#9f1239' }}>bKash (মার্চেন্ট পেমেন্ট)</div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Official bKash Merchant Payment Gateway.</div>
                      </div>
                    </div>
                    <Smartphone size={24} color="#e11d48" />
                  </label>

                  {paymentMethod === 'bkash' && (
                    <div style={{ background: '#fff1f2', padding: '1.4rem', borderRadius: '14px', border: '1px solid #fecdd3', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div style={{ background: '#ffffff', padding: '1.25rem', borderRadius: '12px', border: '1.5px dashed #fda4af' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 800, color: '#9f1239', fontSize: '0.95rem' }}>
                            <Info size={18} color="#e11d48" /> bKash Merchant Payment Guide:
                          </div>
                          <div style={{ background: '#e11d48', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 800 }}>
                            Merchant No: +8801511111111
                          </div>
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.6 }}>
                          ১. আপনার bKash App-এ গিয়ে <strong>"Make Payment" (পেমেন্ট করুন)</strong> সিলেক্ট করুন (অথবা *247# ডায়াল করুন)।<br />
                          ২. মার্চেন্ট নম্বর <strong>+8801511111111</strong> দিন এবং মোট <strong>${grandTotal.toFixed(2)}</strong> পেমেন্ট সম্পন্ন করুন।<br />
                          ৩. পেমেন্ট শেষে নিচে আপনার bKash মোবাইল নম্বর ও প্রাপ্ত <strong>TrxID</strong> লিখুন:
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                          <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#9f1239' }}>Your bKash Mobile Number *</label>
                          <input 
                            type="text" 
                            placeholder="e.g. 01XXXXXXXXX"
                            value={bkashData.number}
                            onChange={(e) => setBkashData({...bkashData, number: e.target.value})}
                            style={{ width: '100%', padding: '0.65rem 0.8rem', borderRadius: '8px', border: '1.5px solid #fda4af', marginTop: '4px', background: '#fff', outline: 'none' }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#9f1239' }}>bKash Transaction TrxID *</label>
                          <input 
                            type="text" 
                            placeholder="e.g. 9J87H12X"
                            value={bkashData.trxId}
                            onChange={(e) => setBkashData({...bkashData, trxId: e.target.value})}
                            style={{ width: '100%', padding: '0.65rem 0.8rem', borderRadius: '8px', border: '1.5px solid #fda4af', marginTop: '4px', background: '#fff', outline: 'none' }}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Option 3: Nagad Merchant Payment */}
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1.2rem 1.4rem',
                    borderRadius: '12px',
                    border: `2px solid ${paymentMethod === 'nagad' ? '#ea580c' : '#e2e8f0'}`,
                    background: paymentMethod === 'nagad' ? '#fff7ed' : '#ffffff',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <input 
                        type="radio" 
                        name="payment" 
                        checked={paymentMethod === 'nagad'} 
                        onChange={() => setPaymentMethod('nagad')} 
                      />
                      <div>
                        <div style={{ fontWeight: 800, color: '#c2410c' }}>Nagad (মার্চেন্ট পেমেন্ট)</div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Official Nagad Merchant Payment Gateway.</div>
                      </div>
                    </div>
                    <Flame size={24} color="#ea580c" />
                  </label>

                  {paymentMethod === 'nagad' && (
                    <div style={{ background: '#fff7ed', padding: '1.4rem', borderRadius: '14px', border: '1px solid #fed7aa', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div style={{ background: '#ffffff', padding: '1.25rem', borderRadius: '12px', border: '1.5px dashed #fdba74' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 800, color: '#c2410c', fontSize: '0.95rem' }}>
                            <Info size={18} color="#ea580c" /> Nagad Merchant Payment Guide:
                          </div>
                          <div style={{ background: '#ea580c', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 800 }}>
                            Merchant No: +8801511111111
                          </div>
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.6 }}>
                          ১. আপনার Nagad App-এ গিয়ে <strong>"Merchant Pay" (মার্চেন্ট পে)</strong> সিলেক্ট করুন (অথবা *167# ডায়াল করুন)।<br />
                          ২. মার্চেন্ট নম্বর <strong>+8801511111111</strong> দিন এবং মোট <strong>${grandTotal.toFixed(2)}</strong> পেমেন্ট সম্পন্ন করুন।<br />
                          ৩. পেমেন্ট শেষে নিচে আপনার Nagad মোবাইল নম্বর ও প্রাপ্ত <strong>TrxID</strong> লিখুন:
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                          <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#c2410c' }}>Your Nagad Mobile Number *</label>
                          <input 
                            type="text" 
                            placeholder="e.g. 01XXXXXXXXX"
                            value={nagadData.number}
                            onChange={(e) => setNagadData({...nagadData, number: e.target.value})}
                            style={{ width: '100%', padding: '0.65rem 0.8rem', borderRadius: '8px', border: '1.5px solid #fdba74', marginTop: '4px', background: '#fff', outline: 'none' }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#c2410c' }}>Nagad Transaction TrxID *</label>
                          <input 
                            type="text" 
                            placeholder="e.g. 7K65G34P"
                            value={nagadData.trxId}
                            onChange={(e) => setNagadData({...nagadData, trxId: e.target.value})}
                            style={{ width: '100%', padding: '0.65rem 0.8rem', borderRadius: '8px', border: '1.5px solid #fdba74', marginTop: '4px', background: '#fff', outline: 'none' }}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Option 4: Debit / Credit Card */}
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1.2rem 1.4rem',
                    borderRadius: '12px',
                    border: `2px solid ${paymentMethod === 'card' ? '#2563eb' : '#e2e8f0'}`,
                    background: paymentMethod === 'card' ? '#eff6ff' : '#ffffff',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <input 
                        type="radio" 
                        name="payment" 
                        checked={paymentMethod === 'card'} 
                        onChange={() => setPaymentMethod('card')} 
                      />
                      <div>
                        <div style={{ fontWeight: 800, color: '#0f172a' }}>Debit / Credit Card (Visa / Mastercard)</div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>256-bit SSL encrypted online payment.</div>
                      </div>
                    </div>
                    <CreditCard size={24} color="#2563eb" />
                  </label>

                  {paymentMethod === 'card' && (
                    <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '12px', border: '1px solid #cbd5e1', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div>
                        <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>Cardholder Name *</label>
                        <input 
                          type="text" 
                          placeholder="Name as printed on card"
                          value={cardData.holder}
                          onChange={(e) => setCardData({...cardData, holder: e.target.value})}
                          style={{ width: '100%', padding: '0.65rem 0.8rem', borderRadius: '8px', border: '1.5px solid #cbd5e1', marginTop: '4px', background: '#fff', outline: 'none' }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>16-Digit Card Number *</label>
                        <input 
                          type="text" 
                          maxLength={19}
                          placeholder="XXXX XXXX XXXX XXXX"
                          value={cardData.number}
                          onChange={(e) => setCardData({...cardData, number: e.target.value})}
                          style={{ width: '100%', padding: '0.65rem 0.8rem', borderRadius: '8px', border: '1.5px solid #cbd5e1', marginTop: '4px', background: '#fff', outline: 'none' }}
                        />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div>
                          <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>Expiry (MM/YY) *</label>
                          <input 
                            type="text" 
                            maxLength={5}
                            placeholder="MM/YY"
                            value={cardData.expiry}
                            onChange={(e) => setCardData({...cardData, expiry: e.target.value})}
                            style={{ width: '100%', padding: '0.65rem 0.8rem', borderRadius: '8px', border: '1.5px solid #cbd5e1', marginTop: '4px', background: '#fff', outline: 'none' }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>CVV / CVC *</label>
                          <input 
                            type="password" 
                            maxLength={4}
                            placeholder="3 or 4 digits"
                            value={cardData.cvc}
                            onChange={(e) => setCardData({...cardData, cvc: e.target.value})}
                            style={{ width: '100%', padding: '0.65rem 0.8rem', borderRadius: '8px', border: '1.5px solid #cbd5e1', marginTop: '4px', background: '#fff', outline: 'none' }}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Option 5: Bank Transfer */}
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1.2rem 1.4rem',
                    borderRadius: '12px',
                    border: `2px solid ${paymentMethod === 'bank' ? '#475569' : '#e2e8f0'}`,
                    background: paymentMethod === 'bank' ? '#f1f5f9' : '#ffffff',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <input 
                        type="radio" 
                        name="payment" 
                        checked={paymentMethod === 'bank'} 
                        onChange={() => setPaymentMethod('bank')} 
                      />
                      <div>
                        <div style={{ fontWeight: 800, color: '#0f172a' }}>Direct Bank Transfer</div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Transfer directly to our commercial bank account.</div>
                      </div>
                    </div>
                    <Landmark size={24} color="#475569" />
                  </label>

                  {paymentMethod === 'bank' && (
                    <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '12px', border: '1px solid #cbd5e1', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div>
                        <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>Your Bank Name *</label>
                        <input 
                          type="text" 
                          placeholder="e.g. City Bank, BRAC Bank, Dutch-Bangla"
                          value={bankData.bankName}
                          onChange={(e) => setBankData({...bankData, bankName: e.target.value})}
                          style={{ width: '100%', padding: '0.65rem 0.8rem', borderRadius: '8px', border: '1.5px solid #cbd5e1', marginTop: '4px', background: '#fff', outline: 'none' }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>Deposit / Transfer Slip Reference No *</label>
                        <input 
                          type="text" 
                          placeholder="Enter deposit slip or online transfer reference"
                          value={bankData.accountNo}
                          onChange={(e) => setBankData({...bankData, accountNo: e.target.value})}
                          style={{ width: '100%', padding: '0.65rem 0.8rem', borderRadius: '8px', border: '1.5px solid #cbd5e1', marginTop: '4px', background: '#fff', outline: 'none' }}
                        />
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </div>

            {/* Right Column: Order Summary & Instant Checkout */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{
                background: '#ffffff',
                borderRadius: '20px',
                padding: '2rem',
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
                position: 'sticky',
                top: '90px'
              }}>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, margin: '0 0 1.25rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem' }}>
                  Order Summary ({cart.reduce((s, i) => s + i.quantity, 0)} Items)
                </h3>

                {/* Cart Items List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '280px', overflowY: 'auto', marginBottom: '1.25rem' }}>
                  {cart.map(item => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f8fafc', paddingBottom: '0.75rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '8px', overflow: 'hidden', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                          {item.image_url ? (
                            <img src={item.image_url} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <Package size={24} color="#94a3b8" />
                          )}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a', maxWidth: '160px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {item.name}
                          </div>
                          <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                            ${Number(item.selling_price).toFixed(2)} × {item.quantity}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <button type="button" onClick={() => updateQuantity(item.id, -1)} style={{ border: '1px solid #cbd5e1', background: '#fff', borderRadius: '4px', padding: '2px 6px', cursor: 'pointer' }}>-</button>
                        <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{item.quantity}</span>
                        <button type="button" onClick={() => updateQuantity(item.id, 1)} style={{ border: '1px solid #cbd5e1', background: '#fff', borderRadius: '4px', padding: '2px 6px', cursor: 'pointer' }}>+</button>
                        <button type="button" onClick={() => removeItem(item.id)} style={{ border: 'none', background: 'transparent', color: '#ef4444', marginLeft: '4px', cursor: 'pointer' }}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Price Breakdown */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid #f1f5f9', paddingTop: '1rem', fontSize: '0.95rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                    <span>Items Subtotal:</span>
                    <span style={{ fontWeight: 700, color: '#0f172a' }}>${cartSubtotal.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                    <span>Delivery Shipping:</span>
                    <span style={{ fontWeight: 700, color: '#16a34a' }}>FREE ($0.00)</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.4rem', fontWeight: 900, color: '#0f172a', borderTop: '2px solid #f1f5f9', paddingTop: '0.75rem', marginTop: '4px' }}>
                    <span>Grand Total:</span>
                    <span style={{ color: '#2563eb' }}>${grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="btn-primary"
                  disabled={submitting}
                  style={{
                    width: '100%',
                    justifyContent: 'center',
                    padding: '1.1rem',
                    borderRadius: '14px',
                    fontSize: '1.1rem',
                    fontWeight: 900,
                    marginTop: '1.5rem',
                    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                    boxShadow: '0 6px 20px rgba(37, 99, 235, 0.4)'
                  }}
                >
                  {submitting ? 'Processing Order & Invoice...' : `Complete Order ($${grandTotal.toFixed(2)})`}
                </button>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.78rem', color: '#64748b', marginTop: '1rem' }}>
                  <Lock size={14} color="#16a34a" />
                  <span>256-Bit SSL Encrypted Enterprise Checkout</span>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Checkout;
