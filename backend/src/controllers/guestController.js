const Guest = require('../models/Guest');
const Room = require('../models/Room');

exports.getAllGuests = async (req, res) => {
  try {
    const guests = await Guest.findAll();
    res.json(guests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getGuestById = async (req, res) => {
  try {
    const { id } = req.params;
    const guest = await Guest.findById(id);
    if (!guest) {
      return res.status(404).json({ error: 'Guest not found' });
    }
    res.json(guest);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.createGuest = async (req, res) => {
  try {
    const { name, idNumber, contact, roomId, checkInDate } = req.body;
    if (!name || !idNumber) {
      return res.status(400).json({ error: 'Name and ID number are required' });
    }
    const existingGuest = await Guest.findByIdNumber(idNumber);
    if (existingGuest) {
      return res.status(409).json({ error: 'Guest with this ID number already exists' });
    }
    if (roomId) {
      const room = await Room.findById(roomId);
      if (!room) {
        return res.status(404).json({ error: 'Room not found' });
      }
      if (room.status !== 'available') {
        return res.status(409).json({ error: 'Room is not available' });
      }
      await Room.update(roomId, { status: 'occupied' });
    }
    const guestId = await Guest.create(name, idNumber, contact, roomId, checkInDate);
    const guest = await Guest.findById(guestId);
    res.status(201).json(guest);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.updateGuest = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const guest = await Guest.findById(id);
    if (!guest) {
      return res.status(404).json({ error: 'Guest not found' });
    }
    await Guest.update(id, updates);
    const updatedGuest = await Guest.findById(id);
    res.json(updatedGuest);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.deleteGuest = async (req, res) => {
  try {
    const { id } = req.params;
    const guest = await Guest.findById(id);
    if (!guest) {
      return res.status(404).json({ error: 'Guest not found' });
    }
    if (guest.room_id) {
      await Room.update(guest.room_id, { status: 'available' });
    }
    await Guest.delete(id);
    res.json({ message: 'Guest deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};