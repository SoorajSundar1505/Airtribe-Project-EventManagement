const { v4: uuidv4 } = require("uuid");

// In-memory events storage
let events = [];

// In-memory event registrations storage
let eventRegistrations = [];

const addNewEvent = async (req, res) => {
    try {
        const { title, description, date, time, location, maxParticipants } = req.body;
        const organizerId = req.user.userId;
        const organizerUsername = req.user.username;
        
        // Validation
        if (!title || !description || !date || !time || !location) {
            return res.status(400).json({ error: 'Title, description, date, time, and location are required' });
        }
        
        // Validate date format (YYYY-MM-DD)
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(date)) {
            return res.status(400).json({ error: 'Date must be in YYYY-MM-DD format' });
        }
        
        // Validate time format (HH:MM)
        const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
        if (!timeRegex.test(time)) {
            return res.status(400).json({ error: 'Time must be in HH:MM format' });
        }
        
        // Check if date is in the future
        const eventDate = new Date(`${date}T${time}`);
        if (eventDate <= new Date()) {
            return res.status(400).json({ error: 'Event date and time must be in the future' });
        }
        
        // Create new event
        const newEvent = {
            id: uuidv4(),
            title,
            description,
            date,
            time,
            location,
            organizerId,
            organizerUsername,
            maxParticipants: maxParticipants || null,
            currentParticipants: 0,
            participants: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        events.push(newEvent);
        
        res.status(201).json({
            message: "Event created successfully",
            event: newEvent
        });
        
    } catch (error) {
        console.error("Create event error:", error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const getAllEvents = async (req, res) => {
    try {
        res.json({
            message: "Events retrieved successfully",
            events: events,
            total: events.length
        });
    } catch (error) {
        console.error("Get all events error:", error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const getEventById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const event = events.find(e => e.id === id);
        if (!event) {
            return res.status(404).json({ error: 'Event not found' });
        }
        
        res.json({
            message: "Event retrieved successfully",
            event: event
        });
        
    } catch (error) {
        console.error("Get event by ID error:", error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const updateEvent = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, date, time, location, maxParticipants } = req.body;
        const userId = req.user.userId;
        
        // Find event
        const event = events.find(e => e.id === id);
        if (!event) {
            return res.status(404).json({ error: 'Event not found' });
        }
        
        // Check if user is the organizer
        if (event.organizerId !== userId) {
            return res.status(403).json({ error: 'Access denied. Only the organizer can update this event.' });
        }
        
        // Update fields if provided
        if (title !== undefined) event.title = title;
        if (description !== undefined) event.description = description;
        if (date !== undefined) event.date = date;
        if (time !== undefined) event.time = time;
        if (location !== undefined) event.location = location;
        if (maxParticipants !== undefined) event.maxParticipants = maxParticipants;
        
        event.updatedAt = new Date().toISOString();
        
        res.json({
            message: 'Event updated successfully',
            event: event
        });
        
    } catch (error) {
        console.error("Update event error:", error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const deleteEvent = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;
        
        // Find event
        const eventIndex = events.findIndex(e => e.id === id);
        if (eventIndex === -1) {
            return res.status(404).json({ error: 'Event not found' });
        }
        
        const event = events[eventIndex];
        
        // Check if user is the organizer
        if (event.organizerId !== userId) {
            return res.status(403).json({ error: 'Access denied. Only the organizer can delete this event.' });
        }
        
        // Remove event
        events.splice(eventIndex, 1);
        
        // Remove all registrations for this event
        eventRegistrations = eventRegistrations.filter(reg => reg.eventId !== id);
        
        res.json({
            message: 'Event deleted successfully'
        });
        
    } catch (error) {
        console.error("Delete event error:", error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const registerForEvent = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;
        const username = req.user.username;
        
        // Find event
        const event = events.find(e => e.id === id);
        if (!event) {
            return res.status(404).json({ error: 'Event not found' });
        }
        
        // Check if event is in the future
        const eventDate = new Date(`${event.date}T${event.time}`);
        if (eventDate <= new Date()) {
            return res.status(400).json({ error: 'Cannot register for past events' });
        }
        
        // Check if user is already registered
        const existingRegistration = eventRegistrations.find(reg => 
            reg.eventId === id && reg.userId === userId
        );
        
        if (existingRegistration) {
            return res.status(400).json({ error: 'Already registered for this event' });
        }
        
        // Check if event is full
        if (event.maxParticipants && event.currentParticipants >= event.maxParticipants) {
            return res.status(400).json({ error: 'Event is full' });
        }
        
        // Create registration
        const registration = {
            id: uuidv4(),
            eventId: id,
            userId: userId,
            username: username,
            registeredAt: new Date().toISOString()
        };
        
        eventRegistrations.push(registration);
        
        // Update event participant count
        event.currentParticipants += 1;
        event.participants.push({
            userId: userId,
            username: username,
            registeredAt: registration.registeredAt
        });
        
        res.status(201).json({
            message: 'Successfully registered for event',
            registration: registration,
            event: {
                id: event.id,
                title: event.title,
                currentParticipants: event.currentParticipants,
                maxParticipants: event.maxParticipants
            }
        });
        
    } catch (error) {
        console.error("Event registration error:", error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const unregisterFromEvent = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;
        
        // Find event
        const event = events.find(e => e.id === id);
        if (!event) {
            return res.status(404).json({ error: 'Event not found' });
        }
        
        // Find registration
        const registrationIndex = eventRegistrations.findIndex(reg => 
            reg.eventId === id && reg.userId === userId
        );
        
        if (registrationIndex === -1) {
            return res.status(400).json({ error: 'Not registered for this event' });
        }
        
        // Remove registration
        eventRegistrations.splice(registrationIndex, 1);
        
        // Update event participant count
        event.currentParticipants -= 1;
        event.participants = event.participants.filter(p => p.userId !== userId);
        
        res.json({
            message: 'Successfully unregistered from event'
        });
        
    } catch (error) {
        console.error("Event unregistration error:", error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const getUserEvents = async (req, res) => {
    try {
        const userId = req.user.userId;
        
        // Get events where user is organizer
        const organizedEvents = events.filter(e => e.organizerId === userId);
        
        // Get events where user is participant
        const userRegistrations = eventRegistrations.filter(reg => reg.userId === userId);
        const participantEvents = events.filter(e => 
            userRegistrations.some(reg => reg.eventId === e.id)
        );
        
        res.json({
            message: "User events retrieved successfully",
            organizedEvents: organizedEvents,
            participantEvents: participantEvents
        });
        
    } catch (error) {
        console.error("Get user events error:", error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = {
    addNewEvent,
    getAllEvents,
    getEventById,
    updateEvent,
    deleteEvent,
    registerForEvent,
    unregisterFromEvent,
    getUserEvents
};
