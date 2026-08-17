import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Users, 
  ShoppingCart, 
  DollarSign, 
  Package, 
  AlertTriangle, 
  TrendingUp, 
  Truck, 
  UserCheck,
  ArrowUpRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user, role } = useAuth();
  const [stats, setStats] = useState({
    total_employees: 0,
    total_sales: 0,
    total_revenue: 0,
    total_products: 0,
    total_customers: 0,
    total_suppliers: 0,
    total_purchases: 0,
    low_stock_count: 0,
    low_stock_items: [],
    recent_sales: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/dashboard/stats/');
        if (response.data && response.data.success) {
          setStats(response.data.data);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard stats', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    {
      title: 'Total Revenue',
      value: `$${Number(stats.total_revenue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: <DollarSign size={24} color="#10b981" />,
      bg: 'rgba(16, 185, 129, 0.1)',
      subtitle: `Purchases: $${Number(stats.total_purchases).toLocaleString()}`
    },
    {
      title: 'Total Orders',
      value: stats.total_sales,
      icon: <ShoppingCart size={24} color="#6366f1" />,
      bg: 'rgba(99, 102, 241, 0.1)',
      subtitle: `${stats.total_customers} Registered Customers`
    },
    {
      title: 'Active Employees',
      value: stats.total_employees,
      icon: <Users size={24} color="#3b82f6" />,
      bg: 'rgba(59, 130, 246, 0.1)',
      subtitle: 'HR & Staff Roster'
    },
    {
      title: 'Products in Catalog',
      value: stats.total_products,
      icon: <Package size={24} color="#f59e0b" />,
      bg: 'rgba(245, 158, 11, 0.1)',
      subtitle: `${stats.total_suppliers} Verified Suppliers`
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header Banner */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
        color: 'white',
        padding: '2rem',
        borderRadius: '16px',
        boxShadow: 'var(--shadow-lg)'
      }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: 0, color: 'white' }}>
            Enterprise Operations Dashboard
          </h1>
          <p style={{ color: '#94a3b8', margin: '0.5rem 0 0 0', fontSize: '0.95rem' }}>
            Logged in as <strong style={{ color: '#38bdf8' }}>{user?.username}</strong> ({role?.toUpperCase() || 'OWNER'}) • Real-time Business Intelligence
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/sales" className="btn-primary" style={{ textDecoration: 'none', background: '#3b82f6' }}>
            + New Sale
          </Link>
          <Link to="/inventory" className="btn-primary" style={{ textDecoration: 'none', background: '#10b981' }}>
            Stock Overview
          </Link>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center' }}>Loading intelligence metrics...</div>
      ) : (
        <>
          {/* Key Metric KPI Cards */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', 
            gap: '1.5rem' 
          }}>
            {statCards.map((card, index) => (
              <div key={index} className="glass" style={{
                padding: '1.5rem',
                borderRadius: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                backgroundColor: 'var(--surface-color)',
                border: '1px solid var(--border-color)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 600 }}>
                    {card.title}
                  </span>
                  <div style={{ padding: '8px', borderRadius: '10px', backgroundColor: card.bg }}>
                    {card.icon}
                  </div>
                </div>
                <h3 style={{ fontSize: '1.875rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                  {card.value}
                </h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {card.subtitle}
                </span>
              </div>
            ))}
          </div>

          {/* Grid of widgets: Low stock alerts & Recent Sales */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            {/* Recent Sales Orders Widget */}
            <div className="glass" style={{
              padding: '1.5rem',
              borderRadius: '16px',
              backgroundColor: 'var(--surface-color)',
              border: '1px solid var(--border-color)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                  Recent Sales Activity
                </h3>
                <Link to="/sales" style={{ fontSize: '0.875rem', color: 'var(--primary-color)', textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
                  View All <ArrowUpRight size={16} />
                </Link>
              </div>

              {stats.recent_sales && stats.recent_sales.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {stats.recent_sales.map((sale, idx) => (
                    <div key={idx} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.75rem 1rem',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(248, 250, 252, 0.8)',
                      border: '1px solid var(--border-color)'
                    }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{sale.so_number}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{sale.customer__name || 'Walk-in Customer'}</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 700, color: 'var(--primary-color)' }}>
                          ${Number(sale.total_amount).toFixed(2)}
                        </div>
                        <span style={{ 
                          fontSize: '0.7rem', 
                          textTransform: 'uppercase', 
                          fontWeight: 700,
                          color: sale.status === 'delivered' ? '#10b981' : '#6366f1' 
                        }}>
                          {sale.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem 0' }}>No sales recorded yet.</p>
              )}
            </div>

            {/* Low Stock Alerts Widget */}
            <div className="glass" style={{
              padding: '1.5rem',
              borderRadius: '16px',
              backgroundColor: 'var(--surface-color)',
              border: '1px solid var(--border-color)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <AlertTriangle size={20} color="#ef4444" />
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                    Low Inventory Warnings
                  </h3>
                </div>
                <Link to="/inventory" style={{ fontSize: '0.875rem', color: 'var(--primary-color)', textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
                  Manage Stock <ArrowUpRight size={16} />
                </Link>
              </div>

              {stats.low_stock_items && stats.low_stock_items.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {stats.low_stock_items.map((item, idx) => (
                    <div key={idx} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.75rem 1rem',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(254, 242, 242, 0.6)',
                      border: '1px solid rgba(239, 68, 68, 0.2)'
                    }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#991b1b' }}>{item.name}</div>
                        <div style={{ fontSize: '0.75rem', color: '#b91c1c' }}>Code: {item.code}</div>
                      </div>
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '12px',
                        backgroundColor: '#ef4444',
                        color: 'white',
                        fontWeight: 700,
                        fontSize: '0.75rem'
                      }}>
                        {item.quantity} Left
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ color: 'var(--success-color)', textAlign: 'center', padding: '2rem 0' }}>
                  <p style={{ fontWeight: 600 }}>✅ All products are adequately stocked!</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
