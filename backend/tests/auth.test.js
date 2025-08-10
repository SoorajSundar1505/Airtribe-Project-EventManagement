const request = require('supertest');
const app = require('../server');

describe('Authentication Endpoints', () => {
    let testUser, authToken, organizerToken;

    beforeEach(() => {
        testUser = {
            username: 'testuser',
            email: 'test@example.com',
            password: 'password123',
            role: 'attendee'
        };
    });

    describe('POST /api/auth/register', () => {
        it('should register users successfully', async () => {
            // Test attendee registration
            const attendeeResponse = await request(app)
                .post('/api/auth/register')
                .send(testUser)
                .expect(201);

            expect(attendeeResponse.body.user).toHaveProperty('id');
            expect(attendeeResponse.body.user.username).toBe(testUser.username);
            expect(attendeeResponse.body.user).not.toHaveProperty('password');

            // Test organizer registration
            const organizerResponse = await request(app)
                .post('/api/auth/register')
                .send({ ...testUser, username: 'organizer', email: 'org@example.com', role: 'organizer' })
                .expect(201);

            expect(organizerResponse.body.user.role).toBe('organizer');
        });

        it('should handle validation errors', async () => {
            // Missing fields
            await request(app)
                .post('/api/auth/register')
                .send({ username: 'testuser' })
                .expect(400);

            // Short password
            await request(app)
                .post('/api/auth/register')
                .send({ ...testUser, password: '123' })
                .expect(400);

            // Duplicate username
            await request(app).post('/api/auth/register').send(testUser);
            await request(app)
                .post('/api/auth/register')
                .send({ ...testUser, email: 'different@example.com' })
                .expect(400);
        });
    });

    describe('POST /api/auth/login', () => {
        beforeEach(async () => {
            await request(app).post('/api/auth/register').send(testUser);
        });

        it('should login successfully with valid credentials', async () => {
            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    username: testUser.username,
                    password: testUser.password
                })
                .expect(200);

            expect(response.body).toHaveProperty('token');
            expect(response.body.user.username).toBe(testUser.username);
            authToken = response.body.token;
        });

        it('should handle login failures', async () => {
            // Invalid username
            await request(app)
                .post('/api/auth/login')
                .send({ username: 'nonexistent', password: testUser.password })
                .expect(401);

            // Invalid password
            await request(app)
                .post('/api/auth/login')
                .send({ username: testUser.username, password: 'wrongpassword' })
                .expect(401);

            // Missing credentials
            await request(app)
                .post('/api/auth/login')
                .send({ username: testUser.username })
                .expect(400);
        });
    });

    describe('GET /api/auth/profile', () => {
        beforeEach(async () => {
            await request(app).post('/api/auth/register').send(testUser);
            const loginResponse = await request(app)
                .post('/api/auth/login')
                .send({ username: testUser.username, password: testUser.password });
            authToken = loginResponse.body.token;
        });

        it('should get profile with valid token', async () => {
            const response = await request(app)
                .get('/api/auth/profile')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body.user.username).toBe(testUser.username);
        });

        it('should handle authentication failures', async () => {
            // No token
            await request(app).get('/api/auth/profile').expect(401);
            
            // Invalid token
            await request(app)
                .get('/api/auth/profile')
                .set('Authorization', 'Bearer invalidtoken')
                .expect(403);
        });
    });

    describe('GET /api/auth/users', () => {
        beforeEach(async () => {
            // Create organizer
            const organizer = { username: 'organizer', email: 'org@example.com', password: 'password123', role: 'organizer' };
            await request(app).post('/api/auth/register').send(organizer);
            
            const loginResponse = await request(app)
                .post('/api/auth/login')
                .send({ username: organizer.username, password: organizer.password });
            organizerToken = loginResponse.body.token;
        });

        it('should enforce role-based access', async () => {
            // Organizer can access
            await request(app)
                .get('/api/auth/users')
                .set('Authorization', `Bearer ${organizerToken}`)
                .expect(200);

            // Attendee cannot access
            await request(app).post('/api/auth/register').send(testUser);
            const attendeeLogin = await request(app)
                .post('/api/auth/login')
                .send({ username: testUser.username, password: testUser.password });
            
            await request(app)
                .get('/api/auth/users')
                .set('Authorization', `Bearer ${attendeeLogin.body.token}`)
                .expect(403);
        });
    });
});
