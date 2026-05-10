const pool = require('../config/database');

class Room {
  static async create(roomNumber, type, dailyRate, status = 'available') {
    const [result] = await pool.execute(
      'INSERT INTO rooms (room_number, type, daily_rate, status) VALUES (?, ?, ?, ?)',
      [roomNumber, type, dailyRate, status]
    );
    return result.insertId;
  }

  static async findAll() {
    const [rows] = await pool.execute('SELECT * FROM rooms');
    return rows;
  }

  static async findById(roomId) {
    const [rows] = await pool.execute(
      'SELECT * FROM rooms WHERE room_id = ?',
      [roomId]
    );
    return rows[0];
  }

  static async findByNumber(roomNumber) {
    const [rows] = await pool.execute(
      'SELECT * FROM rooms WHERE room_number = ?',
      [roomNumber]
    );
    return rows[0];
  }

  static async findAvailable() {
    const [rows] = await pool.execute(
      "SELECT * FROM rooms WHERE status = 'available'"
    );
    return rows;
  }

  // ✅ ISSUE 7 FIX — Validate updates object is not empty before building SQL
  static async update(roomId, updates) {
    if (!updates || Object.keys(updates).length === 0) {
      throw new Error('No fields provided for update');
    }

    const fields = [];
    const values = [];

    for (const [key, value] of Object.entries(updates)) {
      fields.push(`${key} = ?`);
      values.push(value);
    }

    values.push(roomId);

    await pool.execute(
      `UPDATE rooms SET ${fields.join(', ')} WHERE room_id = ?`,
      values
    );
  }

  static async delete(roomId) {
    await pool.execute('DELETE FROM rooms WHERE room_id = ?', [roomId]);
  }
}

module.exports = Room;