# Fleet Management System - Backend API

A robust Node.js/Express backend API for the Fleet Management System, providing authentication, vehicle management, driver management, booking, and trip tracking capabilities.

## 🚀 Tech Stack

- **Node.js** (>=18)
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **Redis** - Caching & session management
- **JWT** - Authentication
- **Nodemailer** - Email notifications
- **Joi** - Request validation
- **bcryptjs** - Password hashing

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration files
│   │   ├── db.js        # MongoDB connection
│   │   ├── redis.js     # Redis client setup
│   │   └── mail.js      # Email configuration
│   ├── controllers/     # Route handlers
│   │   ├── auth.controller.js
│   │   ├── admin.controller.js
│   │   ├── vehicle.controller.js
│   │   ├── driver.controller.js
│   │   ├── booking.controller.js
│   │   └── trip.controller.js
│   ├── models/          # Mongoose schemas
│   │   ├── User.js
│   │   ├── Vehicle.js
│   │   ├── Driver.js
│   │   ├── Booking.js
│   │   ├── Trip.js
│   │   └── RefreshToken.js
│   ├── routes/          # API routes
│   ├── middleware/      # Custom middleware
│   │   ├── auth.middleware.js
│   │   ├── admin.middleware.js
│   │   ├── validate.middleware.js
│   │   ├── cache.middleware.js
│   │   └── rateLimiter.middleware.js
│   ├── services/        # Business logic
│   ├── validators/      # Joi schemas
│   ├── utils/           # Helper functions
│   ├── helpers/         # Additional helpers
│   ├── app.js           # Express app setup
│   └── server.js        # Server entry point
├── tests/               # Test files
├── docker-compose.yml   # Docker services
├── Dockerfile          # Container definition
└── package.json
```

## ⚙️ Environment Variables

Create a `.env` file in the backend directory:

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGO_URI=mongodb://localhost:27017/fleet-management

# JWT Secrets
JWT_ACCESS_SECRET=your_access_secret_key_here
JWT_REFRESH_SECRET=your_refresh_secret_key_here

# Redis
REDIS_HOST=127.0.0.1
REDIS_PORT=6379

# Email Configuration (for notifications)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=your_email@gmail.com
MAIL_PASS=your_email_password
MAIL_FROM=noreply@fleetmanagement.com
```

## 🛠️ Installation

### Prerequisites
- Node.js >= 18
- MongoDB running locally or remotely
- Redis (optional, for caching)

### Steps

1. **Install dependencies:**
   ```bash
   cd backend
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start MongoDB:**
   ```bash
   # Using Docker
   docker-compose up -d mongodb

   # Or use local MongoDB
   mongod
   ```

4. **Start Redis (optional):**
   ```bash
   # Using Docker
   docker-compose up -d redis

   # Or use local Redis
   redis-server
   ```

## 🚦 Running the Application

### Development Mode
```bash
npm run dev
```
Server will start on `http://localhost:5000` with hot-reload enabled.

### Production Mode
```bash
npm start
```

### Using Docker
```bash
docker-compose up
```

## 📡 API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - User login
- `POST /refresh` - Refresh access token
- `POST /logout` - User logout

### Admin Routes (`/api/admin`) - Admin Only
- `GET /users` - Get all users
- `PATCH /users/:id/toggle-status` - Block/unblock user
- `DELETE /users/:id` - Delete user
- `GET /vehicles` - Get all vehicles
- `PATCH /vehicles/:id` - Update vehicle
- `DELETE /vehicles/:id` - Delete vehicle
- `GET /drivers` - Get all drivers
- `DELETE /drivers/:id` - Delete driver
- `GET /trips` - Get all trips
- `GET /bookings` - Get all bookings
- `GET /analytics` - Get dashboard analytics (includes admin earnings)

### Vehicles (`/api/vehicles`)
- `GET /` - Get all available vehicles
- `GET /:id` - Get vehicle by ID
- `POST /` - Create vehicle (Owner only)
- `GET /me` - Get owner's vehicles
- `PATCH /:id` - Update vehicle (Owner only)
- `DELETE /:id` - Delete vehicle (Owner only)
- `GET /analytics` - Get owner analytics (includes owner earnings)

### Drivers (`/api/drivers`)
- `POST /register` - Register as driver
- `GET /profile` - Get driver profile
- `PATCH /profile` - Update driver profile
- `GET /analytics` - Get driver analytics (includes driver earnings)

### Bookings (`/api/bookings`)
- `POST /` - Create new booking
- `GET /` - Get user's bookings
- `GET /:id` - Get booking details
- `PATCH /:id/cancel` - Cancel booking

### Trips (`/api/trips`)
- `POST /` - Create trip (Driver only)
- `GET /` - Get all trips
- `GET /driver` - Get driver's trips
- `GET /owner` - Get owner's trips
- `PATCH /:id/start` - Start trip
- `PATCH /:id/complete` - Complete trip
- `PATCH /:id/status` - Update trip status

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication:

1. **Access Token**: Short-lived (15 minutes), used for API requests
2. **Refresh Token**: Long-lived (7 days), used to obtain new access tokens

### Making Authenticated Requests

Include the access token in the Authorization header:
```
Authorization: Bearer <access_token>
```

## 👥 User Roles

- **ADMIN** - Full system access
- **OWNER** - Vehicle owner privileges
- **DRIVER** - Driver-specific features
- **CUSTOMER** - Regular user/customer

## 💰 Revenue Distribution System

The system automatically calculates and distributes revenue from completed trips:

### Revenue Split
When a trip is marked as **COMPLETED**, the total fare is distributed as follows:
- **Driver**: 35% of total fare
- **Owner**: 45% of total fare
- **Admin**: 20% of total fare

### How It Works
1. Driver completes a trip using the `/trips/:id/complete` endpoint
2. Backend calculates: `totalFare = actualDistanceKm × pricePerKm`
3. Analytics endpoints calculate earnings for each role:
   - `GET /drivers/analytics` - Returns driver's 35% earnings
   - `GET /vehicles/analytics` - Returns owner's 45% earnings
   - `GET /admin/analytics` - Returns admin's 20% earnings

### Analytics Response Format
```json
{
  "success": true,
  "data": {
    "totalRevenue": 10000,      // 100% of completed trips
    "driverEarnings": 3500,     // 35% for drivers
    "ownerEarnings": 4500,      // 45% for owners
    "adminEarnings": 2000,      // 20% for admin
    "totalTrips": 25,
    "completedTrips": 20
  }
}
```

## 🧪 Testing

```bash
npm test
```

## 📝 API Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message here"
}
```

## 🔧 Key Features

- ✅ JWT-based authentication with refresh tokens
- ✅ Role-based access control (RBAC)
- ✅ Password hashing with bcrypt
- ✅ Request validation using Joi
- ✅ Redis caching for performance
- ✅ Rate limiting to prevent abuse
- ✅ Email notifications
- ✅ Error handling middleware
- ✅ Soft delete pattern
- ✅ MongoDB aggregation for analytics
- ✅ RESTful API design

## 🐳 Docker Support

Build and run with Docker:

```bash
# Build image
docker build -t fleet-backend .

# Run container
docker run -p 5000:5000 --env-file .env fleet-backend

# Or use docker-compose
docker-compose up
```

## 📊 Database Models

- **User** - User accounts (all roles)
- **Vehicle** - Fleet vehicles
- **Driver** - Driver-specific information
- **Booking** - Customer bookings
- **Trip** - Active trips
- **RefreshToken** - JWT refresh tokens

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📄 License

Private - All rights reserved

---

**Backend API Documentation** | Fleet Management System
