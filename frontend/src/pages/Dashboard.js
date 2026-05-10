import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

// Logout feature added
const Dashboard = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const navCards = [
    {
      title: 'Rooms',
      path: '/rooms',
      icon: '🛏️',
      description: 'Manage room inventory, availability and pricing',
      color: '#2563eb',
    },
    {
      title: 'Guests',
      path: '/guests',
      icon: '👤',
      description: 'View and manage guest profiles and records',
      color: '#16a34a',
    },
    {
      title: 'Reservations',
      path: '/reservations',
      icon: '📋',
      description: 'Handle bookings, check-ins and check-outs',
      color: '#9333ea',
    },
    {
      title: 'Users',
      path: '/users',
      icon: '⚙️',
      description: 'Manage staff accounts and access roles',
      color: '#ea580c',
    },
  ];

  return (
    <div style={styles.wrapper}>
      {/* Navbar */}
      <header style={styles.navbar}>
        <div style={styles.navLeft}>
          <span style={styles.logo}>🏨</span>
          <span style={styles.logoText}>Hotel Management System</span>
        </div>
        <div style={styles.navRight}>
          <span style={styles.welcomeText}>
            Welcome, <strong>{user.username || 'Admin'}</strong>
          </span>
          <span style={styles.roleBadge}>{user.role || 'admin'}</span>
          <button onClick={logout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      </header>

      {/* Main */}
      <main style={styles.main}>
        <div style={styles.pageHeader}>
          <h1 style={styles.pageTitle}>Dashboard</h1>
          <p style={styles.pageSubtitle}>Select a module to manage</p>
        </div>

        <div style={styles.grid}>
          {navCards.map((card) => (
            <Link to={card.path} key={card.title} style={styles.cardLink}>
              <div
                style={styles.card}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = '0 12px 32px rgba(0,0,0,0.12)';
                  e.currentTarget.style.borderColor = card.color;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)';
                  e.currentTarget.style.borderColor = '#e5e7eb';
                }}
              >
                <div style={{ ...styles.iconBox, backgroundColor: card.color + '18' }}>
                  <span style={styles.icon}>{card.icon}</span>
                </div>
                <h3 style={{ ...styles.cardTitle, color: card.color }}>{card.title}</h3>
                <p style={styles.cardDesc}>{card.description}</p>
                <span style={{ ...styles.cardArrow, color: card.color }}>Manage →</span>
              </div>
            </Link>
          ))}
        </div>
      </main>

      <footer style={styles.footer}>
        <p>Hotel Management System — Software Re-Engineering Assignment 3</p>
      </footer>
    </div>
  );
};

const styles = {
  wrapper: { minHeight: '100vh', backgroundColor: '#f8fafc', fontFamily: "'Segoe UI', sans-serif", display: 'flex', flexDirection: 'column' },
  navbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 32px', height: '64px', backgroundColor: '#1e293b', color: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.2)' },
  navLeft: { display: 'flex', alignItems: 'center', gap: '10px' },
  logo: { fontSize: '24px' },
  logoText: { fontSize: '18px', fontWeight: '600' },
  navRight: { display: 'flex', alignItems: 'center', gap: '14px' },
  welcomeText: { fontSize: '14px', color: '#cbd5e1' },
  roleBadge: { backgroundColor: '#334155', color: '#94a3b8', padding: '2px 10px', borderRadius: '12px', fontSize: '12px', textTransform: 'capitalize' },
  logoutBtn: { backgroundColor: '#ef4444', color: '#fff', border: 'none', padding: '8px 18px', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: '500' },
  main: { flex: 1, padding: '40px 32px', maxWidth: '1100px', margin: '0 auto', width: '100%' },
  pageHeader: { marginBottom: '32px' },
  pageTitle: { fontSize: '28px', fontWeight: '700', color: '#0f172a', margin: '0 0 6px 0' },
  pageSubtitle: { fontSize: '15px', color: '#64748b', margin: 0 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '24px' },
  cardLink: { textDecoration: 'none' },
  card: { backgroundColor: '#fff', border: '1.5px solid #e5e7eb', borderRadius: '12px', padding: '28px 24px', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s, border-color 0.2s', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: '10px' },
  iconBox: { width: '52px', height: '52px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '4px' },
  icon: { fontSize: '26px' },
  cardTitle: { fontSize: '18px', fontWeight: '700', margin: 0 },
  cardDesc: { fontSize: '13px', color: '#64748b', margin: 0, lineHeight: '1.5' },
  cardArrow: { fontSize: '13px', fontWeight: '600', marginTop: '4px' },
  footer: { textAlign: 'center', padding: '16px', fontSize: '12px', color: '#94a3b8', borderTop: '1px solid #e5e7eb', backgroundColor: '#fff' },
};

export default Dashboard;