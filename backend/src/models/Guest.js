const pool = require('../config/database');

class Guest {
  static async create(name, idNumber, contact, roomId = null, checkInDate = null) {
    const [result] = await pool.execute(
      'INSERT INTO guests (name, id_number, contact, room_id, check_in_date) VALUES (?, ?, ?, ?, ?)',
      [name, idNumber, contact, roomId, checkInDate]
    );
    return result.insertId;
  }

  static async findAll() {
    const [rows] = await pool.execute('SELECT * FROM guests');
    return rows;
  }

  static async findById(guestId) {
    const [rows] = await pool.execute(
      'SELECT * FROM guests WHERE guest_id = ?',
      [guestId]
    );
    return rows[0];
  }

  static async findByIdNumber(idNumber) {
    const [rows] = await pool.execute(
      'SELECT * FROM guests WHERE id_number = ?',
      [idNumber]
    );
    return rows[0];
  }

  // ✅ ISSUE 7 FIX — Validate updates object is not empty before building SQL
  static async update(guestId, updates) {
    if (!updates || Object.keys(updates).length === 0) {
      throw new Error('No fields provided for update');
    }

    const fields = [];
    const values = [];

    for (const [key, value] of Object.entries(updates)) {
      fields.push(`${key} = ?`);
      values.push(value);
    }

    values.push(guestId);

    await pool.execute(
      `UPDATE guests SET ${fields.join(', ')} WHERE guest_id = ?`,
      values
    );
  }

  static async delete(guestId) {
    await pool.execute('DELETE FROM guests WHERE guest_id = ?', [guestId]);
  }
}

module.exports = Guest;