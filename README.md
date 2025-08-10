# Event Management Platform - Backend

A robust backend system for a virtual event management platform built with Node.js, Express.js, and JWT authentication. The system provides secure user authentication, comprehensive event management, and participant registration capabilities.

## 🚀 Features

### User Authentication & Authorization
- **User Registration**: Secure user registration with bcrypt password hashing
- **User Login**: JWT-based authentication with role-based access control
- **Role Management**: Support for both event organizers and attendees
- **Profile Management**: Users can view and manage their profiles

### Event Management
- **Event CRUD Operations**: Create, read, update, and delete events
- **Event Validation**: Comprehensive validation for dates, times, and required fields
- **Organizer Controls**: Only event organizers can create, update, or delete events
- **Event Details**: Rich event information including title, description, date, time, location, and participant limits

### Participant Management
- **Event Registration**: Users can register for events
- **Registration Validation**: Prevents duplicate registrations and past event registrations
- **Participant Tracking**: Real-time participant count and list management
- **Unregistration**: Users can unregister from events

### Security Features
- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt for secure password storage
- **Role-Based Access Control**: Different permissions for organizers and attendees
- **Input Validation**: Comprehensive validation for all user inputs

### Email Notifications
- **Registration Confirmations**: Email notifications for successful event registrations
- **Event Updates**: Notify participants when events are modified
- **Configurable SMTP**: Support for various email providers

## 🛠️ Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Email Service**: Nodemailer
- **Testing**: Jest + Supertest
- **Data Storage**: In-memory (arrays/objects)
- **Validation**: Custom validation middleware

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn package manager

## 🚀 Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd EventManagement/backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration** (Optional)
   Create a `.env` file in the backend directory:
   ```env
   NODE_ENV=development
   PORT=3000
   JWT_SECRET=your-super-secret-jwt-key
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   ```

4. **Start the server**
   ```bash
   # Development mode with auto-reload
   npm run dev
   
   # Production mode
   npm start
   ```

5. **Health Check**
   Visit `http://localhost:3000/health` to verify the server is running.

## 🧪 Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run tests in watch mode
npm test -- --watch
```

## 📚 API Endpoints

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `POST` | `/api/auth/register` | User registration | No |
| `POST` | `/api/auth/login` | User login | No |
| `GET` | `/api/auth/profile` | Get user profile | Yes |
| `GET` | `/api/auth/users` | Get all users (organizers only) | Yes |

### Event Endpoints

| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|---------------|
| `GET` | `/api/events` | Get all events | No | None |
| `GET` | `/api/events/:id` | Get event by ID | No | None |
| `POST` | `/api/events` | Create new event | Yes | Organizer |
| `PUT` | `/api/events/:id` | Update event | Yes | Organizer |
| `DELETE` | `/api/events/:id` | Delete event | Yes | Organizer |
| `POST` | `/api/events/:id/register` | Register for event | Yes | Any |
| `DELETE` | `/api/events/:id/register` | Unregister from event | Yes | Any |
| `GET` | `/api/events/user/events` | Get user's events | Yes | Any |

## 🔐 Authentication

### JWT Token Format
Include the JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### User Roles
- **attendee**: Can view events, register/unregister for events
- **organizer**: Can create, update, delete events, and view all users

## 📊 Data Models

### User
```javascript
{
  id: "uuid",
  username: "string",
  email: "string",
  password: "hashed-string",
  role: "attendee" | "organizer",
  createdAt: "ISO-date-string",
  events: ["event-ids"]
}
```

### Event
```javascript
{
  id: "uuid",
  title: "string",
  description: "string",
  date: "YYYY-MM-DD",
  time: "HH:MM",
  location: "string",
  organizerId: "user-uuid",
  organizerUsername: "string",
  maxParticipants: "number|null",
  currentParticipants: "number",
  participants: ["participant-objects"],
  createdAt: "ISO-date-string",
  updatedAt: "ISO-date-string"
}
```

### Event Registration
```javascript
{
  id: "uuid",
  eventId: "event-uuid",
  userId: "user-uuid",
  username: "string",
  registeredAt: "ISO-date-string"
}
```

## 🔒 Security Features

- **Password Requirements**: Minimum 6 characters
- **JWT Expiration**: 24-hour token validity
- **Input Sanitization**: All user inputs are validated and sanitized
- **Role-Based Access**: Strict permission controls based on user roles
- **Secure Headers**: CORS enabled with proper security headers

## 📧 Email Configuration

The system supports email notifications through SMTP. Configure your email provider in the environment variables:

### Gmail Example
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

**Note**: For Gmail, you'll need to generate an "App Password" in your Google Account settings.

## 🧪 Testing

The project includes comprehensive test coverage for:
- User authentication (registration, login, profile)
- Event management (CRUD operations)
- Event registration and participation
- Authorization and access control
- Input validation and error handling

### Test Structure
```
tests/
├── auth.test.js      # Authentication tests
└── events.test.js    # Event management tests
```

## 🚀 Deployment

### Production Considerations
1. **Environment Variables**: Set proper JWT_SECRET and SMTP credentials
2. **Database**: Consider migrating from in-memory to persistent database
3. **Rate Limiting**: Implement API rate limiting
4. **Logging**: Add comprehensive logging
5. **Monitoring**: Implement health checks and monitoring

### Docker Support
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the API documentation
- Review the test cases for usage examples

## 🔮 Future Enhancements

- [ ] Database integration (MongoDB/PostgreSQL)
- [ ] Real-time notifications (WebSocket)
- [ ] File upload support for event images
- [ ] Advanced search and filtering
- [ ] Calendar integration
- [ ] Payment processing for paid events
- [ ] Analytics and reporting
- [ ] Mobile app support

---

**Built with ❤️ for learning Low Level Design principles**
