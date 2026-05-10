import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

const Rooms = () => {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingRoom, setEditingRoom] = useState(null);
    const [formData, setFormData] = useState({ room_number: '', type: '', daily_rate: '', status: 'available' });
    const navigate = useNavigate();

    const ROOM_TYPES = ['single', 'double', 'suite', 'deluxe'];
    const ROOM_STATUSES = ['available', 'occupied', 'maintenance'];

    // Fetch all rooms
    const fetchRooms = async () => {
        try {
            setLoading(true);
            const response = await API.get('/rooms');
            setRooms(response.data);
        } catch (err) {
            if (err.response?.status === 401 || err.response?.status === 403) {
                navigate('/login');
            }
            setError('Failed to fetch rooms');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchRooms(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // ✅ Convert to camelCase to match backend controller
            const payload = {
                roomNumber: formData.room_number,
                type: formData.type,
                dailyRate: formData.daily_rate,
                status: formData.status,
            };

            if (editingRoom) {
                await API.put(`/rooms/${editingRoom.room_id}`, payload);
            } else {
                await API.post('/rooms', payload);
            }
            setShowForm(false);
            setEditingRoom(null);
            setFormData({ room_number: '', type: '', daily_rate: '', status: 'available' });
            setError('');
            fetchRooms();
        } catch (err) {
            setError(err.response?.data?.error || 'Operation failed');
        }
    };

    const handleEdit = (room) => {
        setEditingRoom(room);
        setFormData({ room_number: room.room_number, type: room.type, daily_rate: room.daily_rate, status: room.status });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this room?')) return;
        try {
            await API.delete(`/rooms/${id}`);
            fetchRooms();
        } catch (err) {
            setError(err.response?.data?.error || 'Delete failed');
        }
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingRoom(null);
        setFormData({ room_number: '', type: '', daily_rate: '', status: 'available' });
        setError('');
    };

    const statusColor = (status) => {
        if (status === 'available') return '#16a34a';
        if (status === 'occupied') return '#dc2626';
        return '#d97706';
    };

    return (
        <div style={styles.wrapper}>
            {/* Navbar */}
            <header style={styles.navbar}>
                <div style={styles.navLeft}>
                    <button onClick={() => navigate('/dashboard')} style={styles.backBtn}>← Dashboard</button>
                    <span style={styles.navTitle}>🛏️ Rooms Management</span>
                </div>
            </header>

            <main style={styles.main}>
                {/* Header Row */}
                <div style={styles.topRow}>
                    <div>
                        <h1 style={styles.pageTitle}>Rooms</h1>
                        <p style={styles.pageSubtitle}>{rooms.length} room(s) total</p>
                    </div>
                    <button onClick={() => setShowForm(true)} style={styles.addBtn}>+ Add Room</button>
                </div>

                {error && <p style={styles.error}>⚠️ {error}</p>}

                {/* Add / Edit Form */}
                {showForm && (
                    <div style={styles.formCard}>
                        <h3 style={styles.formTitle}>{editingRoom ? 'Edit Room' : 'Add New Room'}</h3>
                        <form onSubmit={handleSubmit} style={styles.form}>
                            <div style={styles.formGrid}>
                                <div style={styles.field}>
                                    <label style={styles.label}>Room Number</label>
                                    <input
                                        style={styles.input}
                                        type="text"
                                        placeholder="e.g. 101"
                                        value={formData.room_number}
                                        onChange={(e) => setFormData({ ...formData, room_number: e.target.value })}
                                        required
                                    />
                                </div>
                                <div style={styles.field}>
                                    <label style={styles.label}>Type</label>
                                    <select
                                        style={styles.input}
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                        required
                                    >
                                        <option value="">Select type</option>
                                        {ROOM_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                                    </select>
                                </div>
                                <div style={styles.field}>
                                    <label style={styles.label}>Daily Rate ($)</label>
                                    <input
                                        style={styles.input}
                                        type="number"
                                        placeholder="e.g. 100"
                                        value={formData.daily_rate}
                                        onChange={(e) => setFormData({ ...formData, daily_rate: e.target.value })}
                                        required
                                    />
                                </div>
                                <div style={styles.field}>
                                    <label style={styles.label}>Status</label>
                                    <select
                                        style={styles.input}
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                    >
                                        {ROOM_STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div style={styles.formActions}>
                                <button type="submit" style={styles.saveBtn}>{editingRoom ? 'Update Room' : 'Add Room'}</button>
                                <button type="button" onClick={handleCancel} style={styles.cancelBtn}>Cancel</button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Table */}
                {loading ? (
                    <p style={styles.loadingText}>Loading rooms...</p>
                ) : rooms.length === 0 ? (
                    <div style={styles.emptyState}>
                        <p>No rooms found. Add your first room!</p>
                    </div>
                ) : (
                    <div style={styles.tableWrapper}>
                        <table style={styles.table}>
                            <thead>
                                <tr style={styles.thead}>
                                    <th style={styles.th}>Room No.</th>
                                    <th style={styles.th}>Type</th>
                                    <th style={styles.th}>Daily Rate</th>
                                    <th style={styles.th}>Status</th>
                                    <th style={styles.th}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rooms.map((room) => (
                                    <tr key={room.room_id} style={styles.tr}>
                                        <td style={styles.td}><strong>{room.room_number}</strong></td>
                                        <td style={styles.td}>{room.type}</td>
                                        <td style={styles.td}>${room.daily_rate}</td>
                                        <td style={styles.td}>
                                            <span style={{ ...styles.badge, backgroundColor: statusColor(room.status) + '20', color: statusColor(room.status) }}>
                                                {room.status}
                                            </span>
                                        </td>
                                        <td style={styles.td}>
                                            <button onClick={() => handleEdit(room)} style={styles.editBtn}>Edit</button>
                                            <button onClick={() => handleDelete(room.room_id)} style={styles.deleteBtn}>Delete</button>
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
    addBtn: { backgroundColor: '#2563eb', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' },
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
    badge: { padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', textTransform: 'capitalize' },
    editBtn: { backgroundColor: '#dbeafe', color: '#2563eb', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '500', marginRight: '8px' },
    deleteBtn: { backgroundColor: '#fee2e2', color: '#dc2626', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '500' },
};

export default Rooms;