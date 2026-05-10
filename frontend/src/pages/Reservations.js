import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

const Reservations = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingReservation, setEditingReservation] = useState(null);
  const [formData, setFormData] = useState({ guestName: '', roomId: '', checkInDate: '', checkOutDate: '', status: 'active' });
  const navigate = useNavigate();

  const STATUSES = ['active', 'completed', 'cancelled'];

  const fetchReservations = async () => {
    try {
      setLoading(true);
      const response = await API.get('/reservations');
      setReservations(response.data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate('/login');
      }
      setError('Failed to fetch reservations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReservations(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingReservation) {
        await API.put(`/reservations/${editingReservation.reservation_id}`, formData);
      } else {
        await API.post('/reservations', formData);
      }
      setShowForm(false);
      setEditingReservation(null);
      setFormData({ guestName: '', roomId: '', checkInDate: '', checkOutDate: '', status: 'active' });
      setError('');
      fetchReservations();
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (res) => {
    setEditingReservation(res);
    setFormData({
      guestName: res.guest_name,
      roomId: res.room_id,
      checkInDate: res.check_in_date ? res.check_in_date.substring(0, 10) : '',
      checkOutDate: res.check_out_date ? res.check_out_date.substring(0, 10) : '',
      status: res.status,
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this reservation?')) return;
    try {
      await API.delete(`/reservations/${id}`);
      fetchReservations();
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingReservation(null);
    setFormData({ guestName: '', roomId: '', checkInDate: '', checkOutDate: '', status: 'active' });
    setError('');
  };

  const statusColor = (status) => {
    if (status === 'active') return '#2563eb';
    if (status === 'completed') return '#16a34a';
    return '#dc2626';
  };

  return (
    <div style={styles.wrapper}>
      <header style={styles.navbar}>
        <div style={styles.navLeft}>
          <button onClick={() => navigate('/dashboard')} style={styles.backBtn}>← Dashboard</button>
          <span style={styles.navTitle}>📋 Reservations Management</span>
        </div>
      </header>

      <main style={styles.main}>
        <div style={styles.topRow}>
          <div>
            <h1 style={styles.pageTitle}>Reservations</h1>
            <p style={styles.pageSubtitle}>{reservations.length} reservation(s) total</p>
          </div>
          <button onClick={() => setShowForm(true)} style={styles.addBtn}>+ Add Reservation</button>
        </div>

        {error && <p style={styles.error}>⚠️ {error}</p>}

        {showForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>{editingReservation ? 'Edit Reservation' : 'Add New Reservation'}</h3>
            <form onSubmit={handleSubmit}>
              <div style={styles.formGrid}>
                <div style={styles.field}>
                  <label style={styles.label}>Guest Name</label>
                  <input style={styles.input} type="text" placeholder="e.g. John Doe" value={formData.guestName}
                    onChange={(e) => setFormData({ ...formData, guestName: e.target.value })} required />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Room ID</label>
                  <input style={styles.input} type="number" placeholder="e.g. 1" value={formData.roomId}
                    onChange={(e) => setFormData({ ...formData, roomId: e.target.value })} required />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Check-in Date</label>
                  <input style={styles.input} type="date" value={formData.checkInDate}
                    onChange={(e) => setFormData({ ...formData, checkInDate: e.target.value })} required />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Check-out Date</label>
                  <input style={styles.input} type="date" value={formData.checkOutDate}
                    onChange={(e) => setFormData({ ...formData, checkOutDate: e.target.value })} required />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Status</label>
                  <select style={styles.input} value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                    {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                  </select>
                </div>
              </div>
              <div style={styles.formActions}>
                <button type="submit" style={styles.saveBtn}>{editingReservation ? 'Update Reservation' : 'Add Reservation'}</button>
                <button type="button" onClick={handleCancel} style={styles.cancelBtn}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <p style={styles.loadingText}>Loading reservations...</p>
        ) : reservations.length === 0 ? (
          <div style={styles.emptyState}><p>No reservations found. Add your first reservation!</p></div>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.thead}>
                  <th style={styles.th}>ID</th>
                  <th style={styles.th}>Guest Name</th>
                  <th style={styles.th}>Room ID</th>
                  <th style={styles.th}>Check-in</th>
                  <th style={styles.th}>Check-out</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map((res) => (
                  <tr key={res.reservation_id} style={styles.tr}>
                    <td style={styles.td}>#{res.reservation_id}</td>
                    <td style={styles.td}><strong>{res.guest_name}</strong></td>
                    <td style={styles.td}>{res.room_id}</td>
                    <td style={styles.td}>{res.check_in_date ? res.check_in_date.substring(0, 10) : '—'}</td>
                    <td style={styles.td}>{res.check_out_date ? res.check_out_date.substring(0, 10) : '—'}</td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, backgroundColor: statusColor(res.status) + '20', color: statusColor(res.status) }}>
                        {res.status}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <button onClick={() => handleEdit(res)} style={styles.editBtn}>Edit</button>
                      <button onClick={() => handleDelete(res.reservation_id)} style={styles.deleteBtn}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};

const styles = {
  wrapper: { minHeight: '100vh', backgroundColor: '#f8fafc', fontFamily: "'Segoe UI', sans-serif" },
  navbar: { display: 'flex', alignItems: 'center', padding: '0 32px', height: '64px', backgroundColor: '#1e293b', color: '#fff' },
  navLeft: { display: 'flex', alignItems: 'center', gap: '16px' },
  backBtn: { backgroundColor: 'transparent', color: '#94a3b8', border: '1px solid #334155', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' },
  navTitle: { fontSize: '16px', fontWeight: '600', color: '#fff' },
  main: { padding: '32px', maxWidth: '1100px', margin: '0 auto' },
  topRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  pageTitle: { fontSize: '24px', fontWeight: '700', color: '#0f172a', margin: 0 },
  pageSubtitle: { fontSize: '13px', color: '#64748b', margin: '4px 0 0' },
  addBtn: { backgroundColor: '#9333ea', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' },
  error: { backgroundColor: '#fef2f2', color: '#dc2626', padding: '10px 16px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px' },
  formCard: { backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  formTitle: { fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: '0 0 20px' },
  formGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '20px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '600', color: '#374151' },
  input: { padding: '9px 12px', borderRadius: '7px', border: '1.5px solid #d1d5db', fontSize: '14px', outline: 'none' },
  formActions: { display: 'flex', gap: '12px' },
  saveBtn: { backgroundColor: '#1e293b', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: '7px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' },
  cancelBtn: { backgroundColor: '#f1f5f9', color: '#374151', border: '1px solid #e2e8f0', padding: '10px 24px', borderRadius: '7px', cursor: 'pointer', fontSize: '14px' },
  loadingText: { textAlign: 'center', color: '#64748b', padding: '40px' },
  emptyState: { textAlign: 'center', color: '#64748b', padding: '60px', backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' },
  tableWrapper: { backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { backgroundColor: '#f8fafc' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#374151', borderBottom: '1px solid #e2e8f0' },
  tr: { borderBottom: '1px solid #f1f5f9' },
  td: { padding: '12px 16px', fontSize: '14px', color: '#374151' },
  badge: { padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', textTransform: 'capitalize' },
  editBtn: { backgroundColor: '#ede9fe', color: '#9333ea', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '500', marginRight: '8px' },
  deleteBtn: { backgroundColor: '#fee2e2', color: '#dc2626', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '500' },
};

export default Reservations;