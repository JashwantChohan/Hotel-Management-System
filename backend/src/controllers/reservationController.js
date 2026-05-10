const Reservation = require('../models/Reservation');
const Room = require('../models/Room');

exports.getAllReservations = async (req, res) => {
  try {
    const reservations = await Reservation.findAll();
    res.json(reservations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getReservationById = async (req, res) => {
  try {
    const { id } = req.params;
    const reservation = await Reservation.findById(id);
    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found' });
    }
    res.json(reservation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.createReservation = async (req, res) => {
  try {
    const { guestName, roomId, checkInDate, checkOutDate } = req.body;
    if (!guestName || !roomId || !checkInDate || !checkOutDate) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }
    // Check availability
    const conflictingReservations = await Reservation.findByRoomAndDate(roomId, checkInDate, checkOutDate);
    if (conflictingReservations.length > 0) {
      return res.status(409).json({ error: 'Room is not available for the selected dates' });
    }
    const reservationId = await Reservation.create(guestName, roomId, checkInDate, checkOutDate);
    const reservation = await Reservation.findById(reservationId);
    res.status(201).json(reservation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.updateReservation = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const reservation = await Reservation.findById(id);
    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found' });
    }
    await Reservation.update(id, updates);
    const updatedReservation = await Reservation.findById(id);
    res.json(updatedReservation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.deleteReservation = async (req, res) => {
  try {
    const { id } = req.params;
    const reservation = await Reservation.findById(id);
    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found' });
    }
    await Reservation.delete(id);
    res.json({ message: 'Reservation deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};