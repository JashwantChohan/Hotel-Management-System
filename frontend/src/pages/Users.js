import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({ username: '', password: '', role: 'staff' });
  const navigate = useNavigate();

  const ROLES = ['admin', 'staff'];

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await API.get('/users');
      setUsers(response.data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate('/login');
      }
      setError('Failed to fetch users. Admin access required.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { username: formData.username, role: formData.role };
      if (formData.password) payload.password = formData.password;

      if (editingUser) {
        await API.put(`/users/${editingUser.user_id}`, payload);
      } else {
        if (!formData.password) {
          setError('Password is required for new users');
          return;
        }
        await API.post('/users', payload);
      }
      setShowForm(false);
      setEditingUser(null);
      setFormData({ username: '', password: '', role: 'staff' });
      setError('');
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({ username: user.username, password: '', role: user.role });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await API.delete(`/users/${id}`);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingUser(null);
    setFormData({ username: '', password: '', role: 'staff' });
    setError('');
  };

  const roleColor = (role) => role === 'admin' ? '#ea580c' : '#2563eb';

  return (
    <div style={styles.wrapper}>
      <header style={styles.navbar}>
        <div style={styles.navLeft}>
          <button onClick={() => navigate('/dashboard')} style={styles.backBtn}>← Dashboard</button>
          <span style={styles.navTitle}>⚙️ Users Management</span>
        </div>
        <span style={styles.adminNote}>🔒 Admin Only</span>
      </header>

      <main style={styles.main}>
        <div style={styles.topRow}>
          <div>
            <h1 style={styles.pageTitle}>Users</h1>
            <p style={styles.pageSubtitle}>{users.length} user(s) total</p>
          </div>
          <button onClick={() => setShowForm(true)} style={styles.addBtn}>+ Add User</button>
        </div>

        {error && <p style={styles.error}>⚠️ {error}</p>}

        {showForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>{editingUser ? 'Edit User' : 'Add New User'}</h3>
            <form onSubmit={handleSubmit}>
              <div style={styles.formGrid}>
                <div style={styles.field}>
                  <label style={styles.label}>Username</label>
                  <input style={styles.input} type="text" placeholder="e.g. john_staff" value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })} required />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>{editingUser ? 'New Password (leave blank to keep)' : 'Password'}</label>
                  <input style={styles.input} type="password" placeholder="Enter password" value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required={!editingUser} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Role</label>
                  <select style={styles.input} value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
                    {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
                  </select>
                </div>
              </div>
              <div style={styles.formActions}>
                <button type="submit" style={styles.saveBtn}>{editingUser ? 'Update User' : 'Add User'}</button>
                <button type="button" onClick={handleCancel} style={styles.cancelBtn}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <p style={styles.loadingText}>Loading users...</p>
        ) : users.length === 0 ? (
          <div style={styles.emptyState}><p>No users found.</p></div>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.thead}>
                  <th style={styles.th}>ID</th>
                  <th style={styles.th}>Username</th>
                  <th style={styles.th}>Role</th>
                  <th style={styles.th}>Created At</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.user_id} style={styles.tr}>
                    <td style={styles.td}>#{user.user_id}</td>
                    <td style={styles.td}><strong>{user.username}</strong></td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, backgroundColor: roleColor(user.role) + '20', color: roleColor(user.role) }}>
                        {user.role}
                      </span>
                    </td>
                    <td style={styles.td}>{user.created_at ? user.created_at.substring(0, 10) : '—'}</td>
                    <td style={styles.td}>
                      <button onClick={() => handleEdit(user)} style={styles.editBtn}>Edit</button>
                      <button onClick={() => handleDelete(user.user_id)} style={styles.deleteBtn}>Delete</button>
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
  navbar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 32px', height: '64px', backgroundColor: '#1e293b', color: '#fff' },
  navLeft: { display: 'flex', alignItems: 'center', gap: '16px' },
  backBtn: { backgroundColor: 'transparent', color: '#94a3b8', border: '1px solid #334155', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' },
  navTitle: { fontSize: '16px', fontWeight: '600', color: '#fff' },
  adminNote: { fontSize: '13px', color: '#f97316', backgroundColor: '#431407', padding: '4px 12px', borderRadius: '20px' },
  main: { padding: '32px', maxWidth: '1100px', margin: '0 auto' },
  topRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  pageTitle: { fontSize: '24px', fontWeight: '700', color: '#0f172a', margin: 0 },
  pageSubtitle: { fontSize: '13px', color: '#64748b', margin: '4px 0 0' },
  addBtn: { backgroundColor: '#ea580c', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' },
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
  editBtn: { backgroundColor: '#ffedd5', color: '#ea580c', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '500', marginRight: '8px' },
  deleteBtn: { backgroundColor: '#fee2e2', color: '#dc2626', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '500' },
};

export default Users;