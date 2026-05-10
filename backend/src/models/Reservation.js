const pool = require('../config/database');

class Reservation {
  static async create(guestName, roomId, checkInDate, checkOutDate, status = 'active') {
    const [result] = await pool.execute(
      'INSERT INTO reservations (guest_name, room_id, check_in_date, check_out_date, status) VALUES (?, ?, ?, ?, ?)',
      [guestName, roomId, checkInDate, checkOutDate, status]
    );
    return result.insertId;
  }

  static async findAll() {
    const [rows] = await pool.execute('SELECT * FROM reservations');
    return rows;
  }

  static async findById(reservationId) {
    const [rows] = await pool.execute(
      'SELECT * FROM reservations WHERE reservation_id = ?',
      [reservationId]
    );
    return rows[0];
  }

  static async findByRoomAndDate(roomId, checkInDate, checkOutDate) {
    const [rows] = await pool.execute(
      `SELECT * FROM reservations 
       WHERE room_id = ? 
       AND status = 'active' 
       AND (
         (check_in_date <= ? AND check_out_date > ?) OR
         (check_in_date < ? AND check_out_date >= ?)
       )`,
      [roomId, checkOutDate, checkInDate, checkOutDate, checkInDate]
    );
    return rows;
  }

  // ✅ ISSUE 7 FIX — Validate updates object is not empty before building SQL
  static async update(reservationId, updates) {
    if (!updates || Object.keys(updates).length === 0) {
      throw new Error('No fields provided for update');
    }

    const fields = [];
    const values = [];

    for (const [key, value] of Object.entries(updates)) {
      fields.push(`${key} = ?`);
      values.push(value);
    }

    values.push(reservationId);

    await pool.execute(
      `UPDATE reservations SET ${fields.join(', ')} WHERE reservation_id = ?`,
      values
    );
  }

  static async delete(reservationId) {
    await pool.execute('DELETE FROM reservations WHERE reservation_id = ?', [reservationId]);
  }
}

module.exports = Reservation;