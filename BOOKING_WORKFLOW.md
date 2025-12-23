# Complete Booking Workflow

## Overview
The fleet management system now follows a complete booking workflow where customers request trips, owners review and assign drivers, and both customers and drivers see the confirmed trips.

## Workflow Steps

### 1. Customer Books a Trip
- **Page**: `/dashboard/customer/book`
- **Action**: Customer selects a vehicle, enters pickup/drop locations, and distance
- **API**: `POST /api/bookings`
- **Status**: Booking is created with status `PENDING`
- **What Customer Sees**: Booking appears in "My Trips" with status "Pending"

### 2. Owner Reviews Pending Bookings
- **Page**: `/dashboard/owner/bookings` (NEW)
- **Action**: Owner views all pending booking requests for their vehicles
- **API**: `GET /api/bookings/pending`
- **What Owner Sees**: 
  - Customer name
  - Vehicle requested
  - Pickup and drop locations
  - Distance and estimated fare
  - "Assign Driver" button

### 3. Owner Assigns Driver to Booking
- **Page**: `/dashboard/owner/bookings`
- **Action**: Owner clicks "Assign Driver", selects a driver from dropdown, confirms
- **API**: `PATCH /api/bookings/:id/confirm` with `{ driverId }`
- **Backend Actions**:
  - Updates booking status from `PENDING` → `CONFIRMED`
  - Creates a new Trip with status `ASSIGNED`
  - Links Trip to the Booking via `bookingId`
  - Sends confirmation email to customer
- **Result**: Booking confirmed, Trip created and assigned to driver

### 4. Customer Sees Confirmed Booking
- **Page**: `/dashboard/customer/trips`
- **What Changed**: 
  - Booking status badge changes from "Pending" to "Confirmed"
  - Can no longer cancel the booking
- **API**: `GET /api/bookings/me` (refreshes automatically)

### 5. Driver Sees Assigned Trip
- **Page**: `/dashboard/driver/trips`
- **What Driver Sees**:
  - New trip appears with status "Assigned"
  - Customer information (name/email)
  - Pickup and drop locations
  - Estimated distance
  - Vehicle details
  - "Start Trip" button
- **API**: `GET /api/trips/driver`

### 6. Driver Manages Trip
- **Start Trip**: 
  - Button: "Start Trip"
  - API: `PATCH /api/trips/:id/start`
  - Status: `ASSIGNED` → `ONGOING`
  
- **Complete Trip**:
  - Button: "Complete Trip"
  - API: `PATCH /api/trips/:id/complete`
  - Status: `ONGOING` → `COMPLETED`
  - Also updates the linked Booking status to `COMPLETED`

### 7. Everyone Sees Updated Status
- **Customer**: Booking status shows "Completed"
- **Driver**: Trip status shows "Completed" with final fare
- **Owner**: Trip appears in owner's trip list with all details

## Backend Changes

### New Models/Fields
- **Booking Model**: Already has `customerId`, `vehicleId`, `status`, locations, etc.
- **Trip Model**: Now properly linked via `bookingId` reference

### New API Endpoints
1. `GET /api/bookings/pending` (OWNER only) - Get pending booking requests
2. `PATCH /api/bookings/:id/confirm` (OWNER only) - Confirm booking and assign driver

### Updated Services
- `booking.service.js`:
  - `createBooking()` - Now creates with `PENDING` status
  - `getOwnerPendingBookings()` - Get pending bookings for owner's vehicles
  - `confirmBooking()` - Confirm booking, assign driver, create trip

- `trip.service.js`:
  - `getOwnerTrips()` - Now populates bookingId with customer info
  - `getDriverTrips()` - Now populates bookingId with customer info and locations

## Frontend Changes

### New Pages
- `/dashboard/owner/bookings` - View and assign drivers to pending bookings

### Updated Pages
- `/dashboard/owner/trips` - Now shows customer info and trip details from booking
- `/dashboard/driver/trips` - Now shows customer info, pickup/drop locations from booking
- `/dashboard/customer/trips` - Already existed, no changes needed

### Updated Components
- `Sidebar.tsx` - Added "Booking Requests" link for OWNER role
- `PendingBookingsPage.tsx` - NEW component to manage pending bookings

## User Experience

### Customer Perspective
1. Book a trip → Status: "Pending"
2. Wait for owner to confirm
3. Receive confirmation → Status: "Confirmed"
4. Driver starts trip → Can see trip is ongoing
5. Driver completes trip → Status: "Completed"

### Owner Perspective
1. Receive booking request notification (count badge)
2. Review booking details (customer, vehicle, route, fare)
3. Assign available driver
4. See trip in trips list with full details
5. Track trip status (Assigned → Ongoing → Completed)

### Driver Perspective
1. Receive trip assignment
2. See customer and trip details
3. Start trip when ready
4. Complete trip when finished
5. See completed trips in history

## Data Flow

```
Customer books trip
    ↓
Booking created (PENDING)
    ↓
Owner sees in /bookings
    ↓
Owner assigns driver
    ↓
Booking status → CONFIRMED
Trip created (ASSIGNED)
    ↓
Driver sees trip
Customer sees confirmed booking
    ↓
Driver starts trip → ONGOING
    ↓
Driver completes trip → COMPLETED
Booking status → COMPLETED
```

## Key Features
✅ Customer can only cancel PENDING bookings
✅ Owner sees all pending requests for their vehicles
✅ Owner can only assign available drivers (no active trips)
✅ Driver sees customer and location info
✅ All status updates reflect in real-time across roles
✅ Complete audit trail from booking to completion
