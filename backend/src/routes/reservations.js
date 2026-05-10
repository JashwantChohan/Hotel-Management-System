const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservationController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/', authenticateToken, reservationController.getAllReservations);
router.get('/:id', authenticateToken, reservationController.getReservationById);
router.post('/', authenticateToken, reservationController.createReservation);
router.put('/:id', authenticateToken, reservationController.updateReservation);
router.delete('/:id', authenticateToken, reservationController.deleteReservation);

module.exports = router;