const express = require('express');
const router = express.Router();
const { 
    addNewEvent, 
    getAllEvents, 
    getEventById, 
    updateEvent, 
    deleteEvent, 
    registerForEvent, 
    unregisterFromEvent, 
    getUserEvents 
} = require('../controllers/eventsContoller');
const { authenticateToken, requireOrganizer } = require('../middlewares/authMiddleware');

// Public routes (viewing events)
router.get('/', getAllEvents);
router.get('/:id', getEventById);

// Protected routes (require authentication)
router.use(authenticateToken);

// Event management (organizers only)
router.post('/', requireOrganizer, addNewEvent);
router.put('/:id', requireOrganizer, updateEvent);
router.delete('/:id', requireOrganizer, deleteEvent);

// Event participation
router.post('/:id/register', registerForEvent);
router.delete('/:id/register', unregisterFromEvent);

// User events
router.get('/user/events', getUserEvents);

module.exports = router;
