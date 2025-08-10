const request = require('supertest');
const app = require('../server');

describe('Events Endpoints', () => {
    let organizerToken, attendeeToken, testEvent, createdEventId;

    beforeEach(async () => {
        // Setup test users
        const organizer = { username: 'eventorganizer', email: 'organizer@example.com', password: 'password123', role: 'organizer' };
        const attendee = { username: 'eventattendee', email: 'attendee@example.com', password: 'password123', role: 'attendee' };

        await request(app).post('/api/auth/register').send(organizer);
        await request(app).post('/api/auth/register').send(attendee);

        organizerToken = (await request(app).post('/api/auth/login').send({ username: organizer.username, password: organizer.password })).body.token;
        attendeeToken = (await request(app).post('/api/auth/login').send({ username: attendee.username, password: attendee.password })).body.token;

        testEvent = {
            title: 'Test Event',
            description: 'This is a test event',
            date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 days from now
            time: '18:00',
            location: 'Test Location',
            maxParticipants: 50
        };
    });

    describe('GET /api/events', () => {
        it('should get all events (public endpoint)', async () => {
            const response = await request(app).get('/api/events').expect(200);
            expect(response.body).toHaveProperty('events');
            expect(response.body).toHaveProperty('total');
        });
    });

    describe('POST /api/events', () => {
        it('should create events with proper authorization', async () => {
            // Organizer can create
            const response = await request(app)
                .post('/api/events')
                .set('Authorization', `Bearer ${organizerToken}`)
                .send(testEvent)
                .expect(201);

            expect(response.body.event).toHaveProperty('id');
            expect(response.body.event.title).toBe(testEvent.title);
            createdEventId = response.body.event.id;
        });

        it('should enforce authentication and authorization', async () => {
            // No auth
            await request(app).post('/api/events').send(testEvent).expect(401);
            
            // Attendee cannot create
            await request(app)
                .post('/api/events')
                .set('Authorization', `Bearer ${attendeeToken}`)
                .send(testEvent)
                .expect(403);
        });

        it('should validate event data', async () => {
            const invalidCases = [
                { data: { title: 'Incomplete Event' }, expectedStatus: 400 },
                { data: { ...testEvent, date: 'invalid-date' }, expectedStatus: 400 },
                { data: { ...testEvent, time: '25:00' }, expectedStatus: 400 },
                { data: { ...testEvent, date: '2020-01-01' }, expectedStatus: 400 }
            ];

            for (const testCase of invalidCases) {
                await request(app)
                    .post('/api/events')
                    .set('Authorization', `Bearer ${organizerToken}`)
                    .send(testCase.data)
                    .expect(testCase.expectedStatus);
            }
        });
    });

    describe('GET /api/events/:id', () => {
        beforeEach(async () => {
            const response = await request(app)
                .post('/api/events')
                .set('Authorization', `Bearer ${organizerToken}`)
                .send(testEvent);
            createdEventId = response.body.event.id;
        });

        it('should get event by ID (public endpoint)', async () => {
            const response = await request(app).get(`/api/events/${createdEventId}`).expect(200);
            expect(response.body.event.id).toBe(createdEventId);
            expect(response.body.event.title).toBe(testEvent.title);
        });

        it('should handle non-existent events', async () => {
            await request(app).get('/api/events/nonexistent-id').expect(404);
        });
    });

    describe('PUT /api/events/:id', () => {
        beforeEach(async () => {
            const response = await request(app)
                .post('/api/events')
                .set('Authorization', `Bearer ${organizerToken}`)
                .send(testEvent);
            createdEventId = response.body.event.id;
        });

        it('should update events with proper authorization', async () => {
            const updateData = { title: 'Updated Event Title', description: 'Updated description' };
            const response = await request(app)
                .put(`/api/events/${createdEventId}`)
                .set('Authorization', `Bearer ${organizerToken}`)
                .send(updateData)
                .expect(200);

            expect(response.body.event.title).toBe(updateData.title);
        });

        it('should enforce update permissions', async () => {
            // No auth
            await request(app).put(`/api/events/${createdEventId}`).send({ title: 'Updated Title' }).expect(401);
            
            // Attendee cannot update
            await request(app)
                .put(`/api/events/${createdEventId}`)
                .set('Authorization', `Bearer ${attendeeToken}`)
                .send({ title: 'Updated Title' })
                .expect(403);
        });
    });

    describe('DELETE /api/events/:id', () => {
        beforeEach(async () => {
            const response = await request(app)
                .post('/api/events')
                .set('Authorization', `Bearer ${organizerToken}`)
                .send(testEvent);
            createdEventId = response.body.event.id;
        });

        it('should delete events with proper authorization', async () => {
            await request(app)
                .delete(`/api/events/${createdEventId}`)
                .set('Authorization', `Bearer ${organizerToken}`)
                .expect(200);

            // Verify deletion
            await request(app).get(`/api/events/${createdEventId}`).expect(404);
        });

        it('should enforce delete permissions', async () => {
            // No auth
            await request(app).delete(`/api/events/${createdEventId}`).expect(401);
            
            // Attendee cannot delete
            await request(app)
                .delete(`/api/events/${createdEventId}`)
                .set('Authorization', `Bearer ${attendeeToken}`)
                .expect(403);
        });
    });

    describe('Event Registration', () => {
        beforeEach(async () => {
            const response = await request(app)
                .post('/api/events')
                .set('Authorization', `Bearer ${organizerToken}`)
                .send(testEvent);
            createdEventId = response.body.event.id;
        });

        it('should handle event registration flow', async () => {
            // Register for event
            const registerResponse = await request(app)
                .post(`/api/events/${createdEventId}/register`)
                .set('Authorization', `Bearer ${attendeeToken}`)
                .expect(201);

            expect(registerResponse.body.registration).toHaveProperty('id');
            expect(registerResponse.body.registration.eventId).toBe(createdEventId);

            // Try to register again (should fail)
            await request(app)
                .post(`/api/events/${createdEventId}/register`)
                .set('Authorization', `Bearer ${attendeeToken}`)
                .expect(400);

            // Unregister from event
            await request(app)
                .delete(`/api/events/${createdEventId}/register`)
                .set('Authorization', `Bearer ${attendeeToken}`)
                .expect(200);

            // Try to unregister again (should fail)
            await request(app)
                .delete(`/api/events/${createdEventId}/register`)
                .set('Authorization', `Bearer ${attendeeToken}`)
                .expect(400);
        });

        it('should enforce authentication for registration', async () => {
            await request(app).post(`/api/events/${createdEventId}/register`).expect(401);
            await request(app).delete(`/api/events/${createdEventId}/register`).expect(401);
        });
    });

    describe('GET /api/events/user/events', () => {
        beforeEach(async () => {
            const response = await request(app)
                .post('/api/events')
                .set('Authorization', `Bearer ${organizerToken}`)
                .send(testEvent);
            createdEventId = response.body.event.id;

            // Register attendee for the event
            await request(app)
                .post(`/api/events/${createdEventId}/register`)
                .set('Authorization', `Bearer ${attendeeToken}`);
        });

        it('should get user events with authentication', async () => {
            const response = await request(app)
                .get('/api/events/user/events')
                .set('Authorization', `Bearer ${attendeeToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('organizedEvents');
            expect(response.body).toHaveProperty('participantEvents');
        });

        it('should require authentication', async () => {
            await request(app).get('/api/events/user/events').expect(401);
        });
    });
});
