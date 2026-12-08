# API Testing Guide for Step 6

This guide demonstrates how to test all appointment business rules and error handling.

## Prerequisites

1. MongoDB must be running
2. Run the seed script first: `node scripts/seedDoctors.js`
3. Start the server: `npm run dev`

## Available Doctors (after seeding)

1. **Dr. Meera Sharma** - Cardiology, ₹800, Available
2. **Dr. Arjun Patel** - Dermatology, ₹600, Available  
3. **Dr. Kavita Rao** - Pediatrics, ₹500, **Unavailable**

## Test Scenarios

### 1. Register and Login

```bash
# Register a patient
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "phone": "9876543210",
    "role": "patient"
  }'

# Login to get JWT token
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

**Expected:** Returns JWT token. Save this for subsequent requests as `TOKEN`.

---

### 2. Test Model Validation Errors (400)

#### Invalid Phone Number
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Invalid User",
    "email": "invalid@example.com",
    "password": "password123",
    "phone": "123",
    "role": "patient"
  }'
```

**Expected:** 400 - Validation error for phone format (must be 10 digits)

#### Duplicate Email (11000 Error)
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "phone": "9876543210",
    "role": "patient"
  }'
```

**Expected:** 409 - "A record with this value already exists."

---

### 3. Get Available Doctors

```bash
curl http://localhost:5000/api/v1/doctors
```

**Expected:** List of all 3 doctors with their availability status

---

### 4. Book Appointment - Success (201)

```bash
curl -X POST http://localhost:5000/api/v1/appointments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "doctorId": "DOCTOR_ID_HERE",
    "date": "2026-12-15",
    "timeSlot": "09:00",
    "visitType": "in-person"
  }'
```

**Expected:**
- 201 status
- Appointment created with unique appointmentNo (MS...)
- Fee equals doctor's consultationFee (₹800 for in-person)
- Date stored at midnight UTC
- Status is "booked"

---

### 5. Book Video Appointment - Fee Discount

```bash
curl -X POST http://localhost:5000/api/v1/appointments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "doctorId": "DOCTOR_ID_HERE",
    "date": "2026-12-15",
    "timeSlot": "10:00",
    "visitType": "video"
  }'
```

**Expected:**
- 201 status
- Fee is 80% of doctor's consultationFee (₹640 for video if doctor charges ₹800)

---

### 6. Unavailable Doctor (400)

```bash
curl -X POST http://localhost:5000/api/v1/appointments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "doctorId": "KAVITA_RAO_ID_HERE",
    "date": "2026-12-15",
    "timeSlot": "11:00",
    "visitType": "in-person"
  }'
```

**Expected:** 400 - "Doctor does not exist or is not available."

---

### 7. Duplicate Time Slot (409)

```bash
# Try to book same doctor, date, and time as Test 4
curl -X POST http://localhost:5000/api/v1/appointments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "doctorId": "SAME_DOCTOR_ID",
    "date": "2026-12-15",
    "timeSlot": "09:00",
    "visitType": "in-person"
  }'
```

**Expected:** 409 - "This doctor already has an appointment for that date and time."

---

### 8. Invalid Date - Past Date (400)

```bash
curl -X POST http://localhost:5000/api/v1/appointments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "doctorId": "DOCTOR_ID_HERE",
    "date": "2020-01-01",
    "timeSlot": "09:00",
    "visitType": "in-person"
  }'
```

**Expected:** 400 - "Date must be valid and cannot be in the past."

---

### 9. Invalid Time Slot (400)

```bash
curl -X POST http://localhost:5000/api/v1/appointments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "doctorId": "DOCTOR_ID_HERE",
    "date": "2026-12-15",
    "timeSlot": "15:00",
    "visitType": "in-person"
  }'
```

**Expected:** 400 - "A valid timeSlot is required."

**Valid slots:** 09:00, 09:30, 10:00, 10:30, 11:00, 11:30, 12:00, 12:30

---

### 10. Invalid Doctor ID - CastError (400)

```bash
curl -X POST http://localhost:5000/api/v1/appointments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "doctorId": "invalid-id",
    "date": "2026-12-15",
    "timeSlot": "09:00",
    "visitType": "in-person"
  }'
```

**Expected:** 400 - "A valid doctorId is required."

---

### 11. Get My Appointments

```bash
curl http://localhost:5000/api/v1/appointments/my \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Expected:** List of patient's appointments sorted by date (newest first)

---

### 12. Cancel Appointment - Success

```bash
curl -X PATCH http://localhost:5000/api/v1/appointments/APPOINTMENT_ID/cancel \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Expected:**
- 200 status
- Status changed to "cancelled"
- Slot becomes available for other bookings

---

### 13. Cancel Non-Booked Appointment (400)

```bash
# Try to cancel the same appointment again
curl -X PATCH http://localhost:5000/api/v1/appointments/APPOINTMENT_ID/cancel \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Expected:** 400 - "Only booked appointments can be cancelled."

---

### 14. Cancel Someone Else's Appointment (403)

```bash
# Register another user, login, try to cancel first user's appointment
curl -X PATCH http://localhost:5000/api/v1/appointments/APPOINTMENT_ID/cancel \
  -H "Authorization: Bearer DIFFERENT_USER_TOKEN"
```

**Expected:** 403 - "You do not own this appointment."

---

### 15. Update Appointment Status - Sequential Transitions

#### Register and login as doctor
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Dr. Test",
    "email": "doctor@example.com",
    "password": "password123",
    "phone": "9876543211",
    "role": "doctor"
  }'

curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "doctor@example.com",
    "password": "password123"
  }'
```

#### Valid transition: booked → checked-in
```bash
curl -X PATCH http://localhost:5000/api/v1/appointments/APPOINTMENT_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer DOCTOR_TOKEN" \
  -d '{ "status": "checked-in" }'
```

**Expected:** 200 - Status updated to "checked-in"

#### Valid transition: checked-in → in-consultation
```bash
curl -X PATCH http://localhost:5000/api/v1/appointments/APPOINTMENT_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer DOCTOR_TOKEN" \
  -d '{ "status": "in-consultation" }'
```

**Expected:** 200 - Status updated to "in-consultation"

#### Valid transition: in-consultation → completed
```bash
curl -X PATCH http://localhost:5000/api/v1/appointments/APPOINTMENT_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer DOCTOR_TOKEN" \
  -d '{ "status": "completed" }'
```

**Expected:** 200 - Status updated to "completed"

---

### 16. Invalid Status Transition - Skip Steps (400)

```bash
# Try to jump from booked to completed
curl -X PATCH http://localhost:5000/api/v1/appointments/APPOINTMENT_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer DOCTOR_TOKEN" \
  -d '{ "status": "completed" }'
```

**Expected:** 400 - "Appointment status must move to the next step in order."

---

### 17. Invalid JSON Body (400)

```bash
curl -X POST http://localhost:5000/api/v1/appointments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{ invalid json }'
```

**Expected:** 400 - "Request body contains invalid JSON."

---

## Business Rules Summary

### ✅ Validation Rules
- User phone: exactly 10 digits
- Doctor consultationFee: 100-5000
- Appointment timeSlot: one of 8 allowed slots
- Appointment visitType: "in-person" or "video"
- Appointment status: enum values only

### ✅ Compound Indexes
1. `{ doctorId: 1, date: 1, timeSlot: 1 }` - Fast duplicate checking
2. `{ patientId: 1, date: -1 }` - Fast patient appointment retrieval

### ✅ Booking Business Rules
1. Doctor must exist and be available (400)
2. Duplicate slot check: same doctor + date + time + non-cancelled status (409)
3. Date stored at midnight UTC for consistent comparisons
4. Fee calculated on backend:
   - In-person: full consultationFee
   - Video: 80% of consultationFee (20% discount)
5. Unique appointment number generated (MS + timestamp + random)
6. Returns 201 on success

### ✅ Cancellation Business Rules
1. Only appointment owner can cancel (403 forbidden)
2. Only "booked" status can be cancelled (400)
3. Cancelled slot becomes available (status changed to "cancelled")

### ✅ Status Update Business Rules
1. Must follow sequence: booked → checked-in → in-consultation → completed
2. Cannot skip steps (400)
3. Cannot move backward (400)
4. Only doctors can update status (authorization required)

### ✅ Error Handling
- **ValidationError** (400): Detailed validation messages
- **Duplicate Key** (11000 → 409): Conflict response
- **CastError** (400): Invalid ObjectId format
- **Invalid JSON** (400): Malformed request body
- **500**: Generic internal server error (no stack trace exposed)

## Running the Tests

```bash
# 1. Seed doctors
cd server
node scripts/seedDoctors.js

# 2. Run automated database tests
node scripts/testApis.js

# 3. Start server
npm run dev

# 4. Test APIs with curl commands above
# Or use Postman/Thunder Client with the examples above
```

## Notes

- All endpoints except `/api/v1/doctors` and `/api/v1/auth/*` require authentication
- Replace `YOUR_TOKEN_HERE` with actual JWT from login response
- Replace `DOCTOR_ID_HERE` with actual doctor ObjectId from GET /doctors
- Replace `APPOINTMENT_ID` with actual appointment ObjectId from booking response
- The test script verifies database-level rules; API tests verify business logic
