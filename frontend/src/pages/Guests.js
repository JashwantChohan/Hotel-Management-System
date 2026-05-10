import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

const Guests = () => {
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingGuest, setEditingGuest] = useState(null);
  const [formData, setFormData] = useState({ name: '', id_number: '', contact: '', room_id: '', check_in_date: '' });
  const navigate = useNavigate();

  const fetchGuests = async () => {
    try {
      setLoading(true);
      const response = await API.get('/guests');
      setGuests(response.data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate('/login');
      }
      setError('Failed to fetch guests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchGuests(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: formData.name,
        idNumber: formData.id_number,
        contact: formData.contact,
        roomId: formData.room_id || null,
        checkInDate: formData.check_in_date || null,
      };
      if (editingGuest) {
        await API.put(`/guests/${editingGuest.guest_id}`, payload);
      } else {
        await API.post('/guests', payload);
      }
      setShowForm(false);
      setEditingGuest(null);
      setFormData({ name: '', id_number: '', contact: '', room_id: '', check_in_date: '' });
      setError('');
      fetchGuests();
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (guest) => {
    setEditingGuest(guest);
    setFormData({
      name: guest.name,
      id_number: guest.id_number,
      contact: guest.contact || '',
      room_id: guest.room_id || '',
      check_in_date: guest.check_in_date ? guest.check_in_date.substring(0, 10) : '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this guest?')) return;
    try {
      await API.delete(`/guests/${id}`);
      fetchGuests();
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingGuest(null);
    setFormData({ name: '', id_number: '', contact: '', room_id: '', check_in_date: '' });
    setError('');
  };

  return (
    <div style={styles.wrapper}>
      <header style={styles.navbar}>
        <div style={styles.navLeft}>
          <button onClick={() => navigate('/dashboard')} style={styles.backBtn}>← Dashboard</button>
          <span style={styles.navTitle}>👤 Guests Management</span>
        </div>
      </header>

      <main style={styles.main}>
        <div style={styles.topRow}>
          <div>
            <h1 style={styles.pageTitle}>Guests</h1>
            <p style={styles.pageSubtitle}>{guests.length} guest(s) total</p>
          </div>
          <button onClick={() => setShowForm(true)} style={styles.addBtn}>+ Add Guest</button>
        </div>

        {error && <p style={styles.error}>⚠️ {error}</p>}

        {showForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>{editingGuest ? 'Edit Guest' : 'Add New Guest'}</h3>
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.formGrid}>
                <div style={styles.field}>
                  <label style={styles.label}>Full Name</label>
                  <input style={styles.input} type="text" placeholder="e.g. John Doe" value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>ID Number (CNIC / Passport)</label>
                  <input style={styles.input} type="text" placeholder="e.g. 42101-1234567-1" value={formData.id_number}
                    onChange={(e) => setFormData({ ...formData, id_number: e.target.value })} required />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Contact</label>
                  <input style={styles.input} type="text" placeholder="e.g. 0300-1234567" value={formData.contact}
                    onChange={(e) => setFormData({ ...formData, contact: e.target.value })} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Room ID (optional)</label>
                  <input style={styles.input} type="number" placeholder="e.g. 1" value={formData.room_id}
                    onChange={(e) => setFormData({ ...formData, room_id: e.target.value })} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Check-in Date (optional)</label>
                  <input style={styles.input} type="date" value={formData.check_in_date}
                    onChange={(e) => setFormData({ ...formData, check_in_date: e.target.value })} />
                </div>
              </div>
              <div style={styles.formActions}>
                <button type="submit" style={styles.saveBtn}>{editingGuest ? 'Update Guest' : 'Add Guest'}</button>
                <button type="button" onClick={handleCancel} style={styles.cancelBtn}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <p style={styles.loadingText}>Loading guests...</p>
        ) : guests.length === 0 ? (
          <div style={styles.emptyState}><p>No guests found. Add your first guest!</p></div>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.thead}>
                  <th style={styles.th}>Name</th>
                  <th style={styles.th}>ID Number</th>
                  <th style={styles.th}>Contact</th>
                  <th style={styles.th}>Room ID</th>
                  <th style={styles.th}>Check-in Date</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {guests.map((guest) => (
                  <tr key={guest.guest_id} style={styles.tr}>
                    <td style={styles.td}><strong>{guest.name}</strong></td>
                    <td style={styles.td}>{guest.id_number}</td>
                    <td style={styles.td}>{guest.contact || '—'}</td>
                    <td style={styles.td}>{guest.room_id || '—'}</td>
                    <td style={styles.td}>{guest.check_in_date ? guest.check_in_date.substring(0, 10) : '—'}</td>
                    <td style={styles.td}>
                      <button onClick={() => handleEdit(guest)} style={styles.editBtn}>Edit</button>
                      <button onClick={() => handleDelete(guest.guest_id)} style={styles.deleteBtn}>Delete</button>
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
  addBtn: { backgroundColor: '#16a34a', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' },
  error: { backgroundColor: '#fef2f2', color: '#dc2626', padding: '10px 16px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px' },
  formCard: { backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  formTitle: { fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: '0 0 20px' },
  form: {},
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
  editBtn: { backgroundColor: '#dcfce7', color: '#16a34a', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '500', marginRight: '8px' },
  deleteBtn: { backgroundColor: '#fee2e2', color: '#dc2626', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '500' },
};

export default Guests;