const express = require('express');
const router = express.Router();
const guestController = require('../controllers/guestController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/', authenticateToken, guestController.getAllGuests);
router.get('/:id', authenticateToken, guestController.getGuestById);
router.post('/', authenticateToken, guestController.createGuest);
router.put('/:id', authenticateToken, guestController.updateGuest);
router.delete('/:id', authenticateToken, guestController.deleteGuest);

module.exports = router;