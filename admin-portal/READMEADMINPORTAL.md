# Fleet Management System - Admin Portal

A modern, responsive admin dashboard built with React, TypeScript, and Tailwind CSS for managing the Fleet Management System.

## 🚀 Tech Stack

- **React 19.2.0** - UI library
- **TypeScript 5.9** - Type safety
- **Vite 7.2** - Build tool & dev server
- **React Router 7.11** - Client-side routing
- **Tailwind CSS 4.1** - Utility-first CSS framework
- **@tailwindcss/postcss** - PostCSS plugin for Tailwind v4

## ✨ Features

- 🔐 **Secure Authentication** - Admin-only access with JWT
- 📊 **Analytics Dashboard** - Real-time KPIs and metrics
- 👥 **User Management** - Manage customers, drivers, owners, and admins
- 🚗 **Vehicle Management** - CRUD operations for fleet vehicles
- 👨‍✈️ **Driver Management** - View, block/unblock, and remove drivers
- 🛣️ **Trip Monitoring** - Real-time trip tracking and history
- 🎨 **Modern UI/UX** - Beautiful, responsive interface
- ⚡ **Performance Optimized** - React.memo, lazy loading, pagination
- 🎯 **Type-Safe** - Full TypeScript coverage

## 📁 Project Structure

```
admin-portal/
├── src/
│   ├── components/
│   │   ├── ui/              # Reusable UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Table.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Skeleton.tsx
│   │   │   ├── ErrorBanner.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   └── Pagination.tsx
│   │   ├── Layout.tsx       # Main layout with navigation
│   │   └── ProtectedRoute.tsx
│   ├── pages/
│   │   ├── LoginPage.tsx    # Admin authentication
│   │   ├── DashboardPage.tsx # Analytics & KPIs
│   │   ├── UsersPage.tsx    # User management
│   │   ├── VehiclesPage.tsx # Vehicle CRUD
│   │   ├── DriversPage.tsx  # Driver management
│   │   └── TripsPage.tsx    # Trip monitoring
│   ├── context/
│   │   └── AuthContext.tsx  # Authentication state
│   ├── App.tsx             # Router configuration
│   ├── main.tsx            # App entry point
│   └── index.css           # Global styles
├── public/
├── index.html
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
└── package.json
```

## ⚙️ Environment Variables

Create a `.env` file in the admin-portal directory:

```env
VITE_API_URL=http://localhost:5000/api
```

## 🛠️ Installation

### Prerequisites
- Node.js >= 18
- Backend API running on port 5000

### Steps

1. **Install dependencies:**
   ```bash
   cd admin-portal
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   echo "VITE_API_URL=http://localhost:5000/api" > .env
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
Portal will start on `http://localhost:5174`

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## 🔐 Authentication

### Admin Login
Only users with `role: 'ADMIN'` can access the portal.

**Default Admin Credentials** (if seeded in backend):
- Email: `admin1@test.com`
- Password: `Admin@123`

### Authentication Flow
1. Login with admin credentials
2. Access token stored in memory (AuthContext)
3. Token included in all API requests
4. Auto-redirect to login if unauthorized

## 📄 Pages & Routes

### `/login`
- Admin authentication page
- Validates admin role
- Redirects to dashboard on success

### `/dashboard`
- Analytics overview
- **Total Revenue Generated** - Sum of all completed trip fares
- **Admin Earnings (20%)** - Your share from all completed trips (highlighted in green)
- **Total Trips** - All trips in the system
- KPI cards for vehicles, drivers, and cancelled trips
- Real-time statistics

### `/users`
- Filter users by role (ALL, CUSTOMER, OWNER, DRIVER, ADMIN)
- Block/unblock users
- Delete users (soft delete)
- Pagination support

### `/vehicles`
- View all vehicles
- Edit vehicle details (name, type, price per km)
- Delete vehicles
- Pagination support

### `/drivers`
- View all registered drivers
- Block/unblock drivers
- Delete drivers
- Status badges (Active/Blocked)

### `/trips`
- View all trips (read-only)
- Customer and driver information
- Route details
- Trip status and fare
- Pagination support

## 🎨 UI Components

All components built with Tailwind CSS and optimized with `React.memo`:

### Button
4 variants: `primary`, `secondary`, `destructive`, `ghost`

### Card
Container component with consistent styling

### Badge
5 variants: `primary`, `secondary`, `success`, `warning`, `error`

### Table
Generic table with column configuration and custom renderers

### Modal
Confirmation dialogs with cancel/confirm actions

### Skeleton
Loading placeholders

### ErrorBanner
Error message display

### EmptyState
Empty data state with icon and description

### Pagination
Page navigation component

## 💰 Revenue Distribution

The admin portal displays revenue distribution from completed trips:

### Admin Earnings
- Admin receives **20%** of all completed trip fares
- Displayed prominently on the dashboard in a green card
- Calculated automatically from backend analytics

### Dashboard Metrics
1. **Total Revenue Generated** - 100% of all completed trips
2. **Admin Earnings (20%)** - Platform commission
3. **Total Trips** - All trips (completed, ongoing, cancelled)
4. **System Overview** - Vehicles, drivers, cancellations

### How Earnings Are Calculated
```
Total Fare = actualDistanceKm × pricePerKm
Admin Earnings = Total Fare × 0.20 (20%)
```

Example:
- Trip fare: ₹10,000
- Admin earns: ₹2,000 (20%)
- Owner earns: ₹4,500 (45%)
- Driver earns: ₹3,500 (35%)

## 🔧 Key Features

### Performance Optimizations
- ✅ React.memo for component memoization
- ✅ useMemo for expensive computations
- ✅ useCallback for function memoization
- ✅ Lazy loading for routes
- ✅ Pagination (10 items per page)

### Code Quality
- ✅ TypeScript strict mode
- ✅ ESLint configuration
- ✅ Consistent code style
- ✅ Type-safe API calls

### User Experience
- ✅ Loading states with skeletons
- ✅ Error handling with banners
- ✅ Empty states
- ✅ Confirmation modals
- ✅ Responsive design
- ✅ Accessible UI

## 🎯 API Integration

All API calls follow this pattern:

```typescript
const res = await fetch(`${import.meta.env.VITE_API_URL}/admin/endpoint`, {
  method: 'GET',
  headers: { 
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json'
  },
});

const data = await res.json();
// Expected format: { success: true, data: [...] }
```

## 🚧 Development Guidelines

### Adding a New Page
1. Create component in `src/pages/`
2. Add route in `App.tsx`
3. Add navigation link in `Layout.tsx`
4. Use lazy loading for code splitting

### Creating UI Components
1. Use TypeScript for type safety
2. Wrap with `React.memo` for optimization
3. Use Tailwind classes only (no inline styles)
4. Follow existing component patterns

### Making API Calls
1. Use `useAuth()` hook for access token
2. Handle loading states
3. Handle errors with `ErrorBanner`
4. Show empty states when appropriate

## 🔨 Build Configuration

### Vite
- Fast HMR (Hot Module Replacement)
- Optimized production builds
- Asset optimization

### Tailwind CSS v4
- JIT (Just-In-Time) compilation
- PostCSS plugin required
- Custom configuration in `tailwind.config.js`

### TypeScript
- Strict mode enabled
- Path aliases configured
- Verbatim module syntax

## 📱 Responsive Design

The portal is fully responsive:
- Desktop: Full layout with sidebar
- Tablet: Adaptive layout
- Mobile: Responsive tables and forms

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill process on port 5174
lsof -ti:5174 | xargs kill -9
npm run dev
```

### Tailwind CSS Not Working
Ensure `@tailwindcss/postcss` is installed:
```bash
npm install @tailwindcss/postcss
```

### API Connection Issues
Check `.env` file and ensure backend is running:
```bash
curl http://localhost:5000/api/health
```

### Authentication Errors
Clear browser storage and re-login:
```javascript
// In browser console
localStorage.clear()
sessionStorage.clear()
```

## 🧪 Testing

```bash
npm run lint
```

## 🤝 Contributing

1. Create a feature branch
2. Follow TypeScript and ESLint rules
3. Test all user interactions
4. Submit a pull request

## 📄 License

Private - All rights reserved

---

**Admin Portal** | Fleet Management System | Built with React + TypeScript + Tailwind CSS
