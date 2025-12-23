# Fleet Management System - User App

A full-featured Next.js application for customers, drivers, and fleet owners to manage bookings, trips, and vehicles.

## 🚀 Tech Stack

- **Next.js 16.1** - React framework with App Router
- **React 19.2** - UI library
- **TypeScript 5** - Type safety
- **NextAuth.js 4.24** - Authentication
- **Tailwind CSS 3.4** - Styling
- **React Hook Form 7.69** - Form management
- **Zod 4.2** - Schema validation

## ✨ Features

### For Customers 👤
- 🚗 **Browse & Book Vehicles** - View available vehicles and make bookings
- 📅 **Booking Management** - Track and manage your bookings
- 🛣️ **Trip History** - View past and ongoing trips
- 👤 **Profile Management** - Update personal information
- 💳 **Payment Tracking** - View booking costs and payments

### For Drivers 👨‍✈️
- 📋 **Trip Management** - View assigned trips
- ✅ **Update Trip Status** - Mark trips as started, in-progress, or completed
- 👤 **Profile Management** - Update driver profile and license details
- 📊 **Trip History** - View completed trips and earnings

### For Owners 🏢
- 🚗 **Vehicle Management** - Add, edit, and manage fleet vehicles
- 👨‍✈️ **Driver Management** - Assign and manage drivers
- 📊 **Analytics Dashboard** - View bookings, trips, and revenue
- 📋 **Booking Overview** - Monitor all bookings
- 🛣️ **Trip Monitoring** - Track active and completed trips

### General Features
- 🔐 **Secure Authentication** - NextAuth with JWT
- 📱 **Responsive Design** - Works on all devices
- 🎨 **Modern UI/UX** - Clean and intuitive interface
- ⚡ **Server-Side Rendering** - Fast page loads
- 🔄 **Real-time Updates** - Dynamic data fetching
- 🎯 **Type-Safe** - Full TypeScript coverage

## 📁 Project Structure

```
user-app/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/            # Auth routes (login, signup)
│   │   │   ├── login/
│   │   │   └── signup/
│   │   ├── dashboard/         # Protected dashboard routes
│   │   │   ├── customer/      # Customer-specific pages
│   │   │   │   ├── page.tsx   # Customer dashboard
│   │   │   │   ├── book/      # Vehicle booking
│   │   │   │   └── trips/     # Trip history
│   │   │   ├── driver/        # Driver-specific pages
│   │   │   │   ├── page.tsx   # Driver dashboard
│   │   │   │   └── trips/     # Trip management
│   │   │   └── owner/         # Owner-specific pages
│   │   │       ├── page.tsx   # Owner dashboard
│   │   │       ├── vehicles/  # Vehicle management
│   │   │       ├── drivers/   # Driver management
│   │   │       ├── bookings/  # Booking overview
│   │   │       └── trips/     # Trip monitoring
│   │   ├── api/               # API routes
│   │   │   └── auth/          # NextAuth configuration
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Home page
│   │   └── providers.tsx      # Context providers
│   ├── components/            # Reusable components
│   │   ├── ui/                # UI components
│   │   ├── layout/            # Layout components
│   │   └── forms/             # Form components
│   ├── features/              # Feature-specific components
│   │   ├── booking/
│   │   ├── trip/
│   │   ├── vehicle/
│   │   └── driver/
│   ├── lib/                   # Utilities & helpers
│   │   ├── api.ts             # API client
│   │   └── utils.ts           # Helper functions
│   └── types/                 # TypeScript types
│       └── index.ts
├── public/                    # Static assets
├── next.config.ts            # Next.js configuration
├── tailwind.config.js        # Tailwind CSS configuration
├── tsconfig.json             # TypeScript configuration
└── package.json
```

## ⚙️ Environment Variables

Create a `.env.local` file in the user-app directory:

```env
# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret-here

# Backend API
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# OAuth Providers (optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

## 🛠️ Installation

### Prerequisites
- Node.js >= 18
- Backend API running on port 5000

### Steps

1. **Install dependencies:**
   ```bash
   cd user-app
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your configuration
   ```

3. **Ensure backend is running:**
   ```bash
   # Backend should be running on http://localhost:5000
   ```

## 🚦 Running the Application

### Development Mode
```bash
npm run dev
```
App will start on `http://localhost:3000`

### Build for Production
```bash
npm run build
```

### Start Production Server
```bash
npm start
```

## 🔐 Authentication

### User Registration
Users can sign up as:
- **Customer** - For booking vehicles
- **Driver** - For driving trips (requires license info)
- **Owner** - For managing fleet

### Login Flow
1. Navigate to `/login`
2. Enter credentials
3. Redirected to role-specific dashboard
4. Session managed by NextAuth

### Protected Routes
- All `/dashboard/*` routes require authentication
- Role-based access control enforced
- Automatic redirect to login if unauthenticated

## 📄 User Roles & Dashboards

### Customer Dashboard (`/dashboard/customer`)
- **Overview**: Recent bookings and trips
- **Book Vehicle**: Browse and book available vehicles
- **My Trips**: View trip history
- **Profile**: Update personal information

### Driver Dashboard (`/dashboard/driver`)
- **Overview**: Assigned trips and earnings
  - **Total Revenue** - Sum of all completed trip fares
  - **Your Earnings (35%)** - Driver's share (highlighted in green)
  - **Completed Trips** - Successfully finished trips
- **My Trips**: Manage active and completed trips
  - View trip status (Assigned, Ongoing, Completed, Cancelled)
  - Start trips and complete trips with automatic fare calculation
- **Profile**: Update driver profile and license

### Owner Dashboard (`/dashboard/owner`)
- **Overview**: Analytics and statistics
  - **Total Revenue** - Sum of all trips from owner's vehicles
  - **Your Earnings (45%)** - Owner's share (highlighted in blue)
  - **Completed Trips** - Successfully finished trips
- **Vehicles**: Manage fleet vehicles
- **Drivers**: Assign and manage drivers
- **Bookings**: View all bookings
- **Trips**: Monitor trip status

## 🎨 UI Components

### Reusable Components
- Button, Card, Badge, Input, Select
- Form components with validation
- Loading states and skeletons
- Error boundaries
- Modal dialogs

### Layout Components
- Navigation bar
- Sidebar navigation
- Footer
- Dashboard layout

## 💰 Revenue Distribution System

The user app displays role-specific earnings from completed trips:

### For Drivers
- **Your Earnings**: 35% of total trip fare
- Displayed on driver dashboard with:
  - Total revenue from all completed trips
  - Driver's 35% share (highlighted in green)
  - Number of completed trips

### For Owners
- **Your Earnings**: 45% of total trip fare
- Displayed on owner dashboard with:
  - Total revenue from trips using their vehicles
  - Owner's 45% share (highlighted in blue)
  - Number of completed trips

### How It Works
1. **Driver completes trip**: Uses "Complete Trip" button in My Trips page
2. **Automatic calculation**: 
   ```
   Total Fare = actualDistanceKm × vehicle.pricePerKm
   Driver Share = Total Fare × 0.35 (35%)
   Owner Share = Total Fare × 0.45 (45%)
   Admin Share = Total Fare × 0.20 (20%)
   ```
3. **Dashboard updates**: Earnings display refreshes automatically

### Example Trip
- Distance: 100 km
- Price: ₹50/km
- **Total Fare**: ₹5,000
- **Driver earns**: ₹1,750 (35%)
- **Owner earns**: ₹2,250 (45%)
- **Admin earns**: ₹1,000 (20%)

## 🔧 Key Features

### Form Handling
- React Hook Form for form state management
- Zod schema validation
- Error handling and display
- Async submission handling

### API Integration
- Centralized API client
- Automatic token management
- Error handling
- Loading states

### State Management
- React Context for global state
- NextAuth session management
- Local state with hooks

### Performance Optimizations
- Server-side rendering (SSR)
- Static generation where possible
- Image optimization
- Code splitting
- Lazy loading

## 🎯 API Integration

API calls use the centralized client:

```typescript
import { apiClient } from '@/lib/api';

// GET request
const vehicles = await apiClient.get('/vehicles');

// POST request
const booking = await apiClient.post('/bookings', {
  vehicleId: '123',
  startDate: '2024-01-01',
  endDate: '2024-01-05',
});
```

## 🚧 Development Guidelines

### Adding a New Feature
1. Create feature folder in `src/features/`
2. Add components, hooks, and types
3. Create API functions in `lib/api.ts`
4. Add routes in `app/` directory
5. Update navigation if needed

### Creating Forms
1. Define Zod schema for validation
2. Use React Hook Form
3. Handle loading and error states
4. Show success feedback

### Styling Guidelines
- Use Tailwind CSS utility classes
- Follow existing component patterns
- Ensure responsive design
- Maintain consistent spacing

## 🔨 Build Configuration

### Next.js
- App Router with server components
- API routes for backend integration
- Image optimization
- Font optimization

### Tailwind CSS
- JIT (Just-In-Time) compilation
- Custom theme configuration
- Responsive breakpoints
- Dark mode support (optional)

### TypeScript
- Strict mode enabled
- Path aliases (@/ for src/)
- Type-safe API calls

## 📱 Responsive Design

The app is fully responsive:
- **Desktop**: Full layout with sidebar
- **Tablet**: Adaptive layout
- **Mobile**: Hamburger menu, stacked layout

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
npm run dev
```

### NextAuth Configuration Issues
Ensure `NEXTAUTH_SECRET` is set:
```bash
openssl rand -base64 32
# Copy output to NEXTAUTH_SECRET in .env.local
```

### API Connection Issues
Check environment variables and backend status:
```bash
echo $NEXT_PUBLIC_API_URL
curl http://localhost:5000/api/health
```

### Build Errors
Clear cache and rebuild:
```bash
rm -rf .next
npm run build
```

## 🧪 Testing

```bash
npm run lint
```

## 📦 Deployment

### Vercel (Recommended)
```bash
npm i -g vercel
vercel
```

### Docker
```bash
docker build -t fleet-user-app .
docker run -p 3000:3000 fleet-user-app
```

### Environment Variables
Ensure all environment variables are set in production:
- `NEXTAUTH_URL` - Production URL
- `NEXTAUTH_SECRET` - Secure random string
- `NEXT_PUBLIC_API_URL` - Production API URL

## 🤝 Contributing

1. Create a feature branch
2. Follow TypeScript and ESLint rules
3. Test on all user roles
4. Submit a pull request

## 📄 License

Private - All rights reserved

---

**User App** | Fleet Management System | Built with Next.js + TypeScript + Tailwind CSS
