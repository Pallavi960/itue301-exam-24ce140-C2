# Step 6 Completion Summary

## Task: MongoDB Validation, Appointment Business Rules, and Error Handling

### What Was Done

#### 1. ✅ Verified All Model Validations

**User Model** (`server/models/User.js`):
- `name`: required
- `email`: required, unique, lowercase
- `password`: required, select: false (security)
- `phone`: required, must match `/^\d{10}$/` (exactly 10 digits)
- `role`: enum ['patient', 'doctor', 'admin'], default 'patient'
- `timestamps`: true

**Doctor Model** (`server/models/Doctor.js`):
- `name`: required
- `specialization`: required
- `consultationFee`: required, min: 100, max: 5000
- `isAvailable`: boolean, default true
- `timestamps`: true

**Appointment Model** (`server/models/Appointment.js`):
- `appointmentNo`: required, unique
- `patientId`: required, ref: 'User'
- `doctorId`: required, ref: 'Doctor'
- `date`: required
- `timeSlot`: required, enum (8 slots from 09:00 to 12:30)
- `visitType`: enum ['in-person', 'video'], default 'in-person'
- `fee`: number, min: 0
- `status`: enum ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'], default 'booked'
- `timestamps`: true

#### 2. ✅ Verified Compound Indexes

The Appointment model has both required compound indexes:

```javascript
appointmentSchema.index({ doctorId: 1, date: 1, timeSlot: 1 })
appointmentSchema.index({ patientId: 1, date: -1 })
```

**Purpose:**
- First index: Ensures fast duplicate checking for same doctor/date/time bookings
- Second index: Optimizes patient appointment retrieval sorted by date descending

#### 3. ✅ Verified Appointment Booking Logic

**File:** `server/controllers/appointmentController.js` - `bookAppointment()`

**Business Rules Implemented:**

1. **Doctor Availability Check** (returns 400):
   ```javascript
   if (!doctor || !doctor.isAvailable) {
     return res.status(400).json({
       success: false,
       message: 'Doctor does not exist or is not available.',
     })
   }
   ```

2. **Duplicate Slot Prevention** (returns 409):
   ```javascript
   const existingAppointment = await Appointment.findOne({
     doctorId,
     date: appointmentDate,
     timeSlot,
     status: { $ne: 'cancelled' },
   })
   if (existingAppointment) {
     return res.status(409).json({
       success: false,
       message: 'This doctor already has an appointment for that date and time.',
     })
   }
   ```

3. **Date at Midnight UTC**:
   ```javascript
   const appointmentDate = new Date(date)
   appointmentDate.setUTCHours(0, 0, 0, 0)
   ```
   This ensures all appointments on the same day can be compared correctly.

4. **Backend Fee Calculation**:
   ```javascript
   const fee = visitType === 'video'
     ? Math.round(doctor.consultationFee * 0.8)
     : doctor.consultationFee
   ```
   - In-person: Full consultation fee
   - Video: 20% discount (80% of original fee)

5. **Unique Appointment Number**:
   ```javascript
   async function createAppointmentNumber() {
     let appointmentNo
     do {
       appointmentNo = `MS${Date.now()}${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`
     } while (await Appointment.exists({ appointmentNo }))
     return appointmentNo
   }
   ```
   Format: `MS` + timestamp + 6-digit random number

6. **Returns 201 on Success** with populated doctor details

#### 4. ✅ Verified Cancellation Logic

**File:** `server/controllers/appointmentController.js` - `cancelAppointment()`

**Business Rules Implemented:**

1. **Ownership Check** (returns 403):
   ```javascript
   if (appointment.patientId.toString() !== req.user.id) {
     return res.status(403).json({ 
       success: false, 
       message: 'You do not own this appointment.' 
     })
   }
   ```

2. **Status Check** (returns 400):
   ```javascript
   if (appointment.status !== 'booked') {
     return res.status(400).json({ 
       success: false, 
       message: 'Only booked appointments can be cancelled.' 
     })
   }
   ```

3. **Slot Availability**:
   ```javascript
   appointment.status = 'cancelled'
   await appointment.save()
   ```
   When status is 'cancelled', the duplicate booking check (`status: { $ne: 'cancelled' }`) allows that slot to be rebooked.

#### 5. ✅ Verified Status Update Logic

**File:** `server/controllers/appointmentController.js` - `updateAppointmentStatus()`

**Business Rules Implemented:**

Valid status flow: `booked → checked-in → in-consultation → completed`

```javascript
const appointmentStatuses = ['booked', 'checked-in', 'in-consultation', 'completed']

const currentIndex = appointmentStatuses.indexOf(appointment.status)
const requestedIndex = appointmentStatuses.indexOf(status)

if (requestedIndex !== currentIndex + 1) {
  return res.status(400).json({
    success: false,
    message: 'Appointment status must move to the next step in order.',
  })
}
```

This prevents:
- Skipping steps (booked → completed)
- Moving backward (in-consultation → checked-in)
- Invalid status values

#### 6. ✅ Improved Global Error Handler

**File:** `server/server.js`

**Changes Made:**
- Changed from `instanceof mongoose.Error.ValidationError` to `error.name === 'ValidationError'`
- Changed from `instanceof mongoose.Error.CastError` to `error.name === 'CastError'`
- These name-based checks are more reliable and don't depend on instanceof type checking

**Error Handling Coverage:**

1. **ValidationError** (400):
   ```javascript
   if (error.name === 'ValidationError') {
     const messages = Object.values(error.errors || {}).map((item) => item.message)
     return res.status(400).json({
       success: false,
       message: messages.length ? messages.join(', ') : 'Validation failed.',
     })
   }
   ```
   Returns all validation error messages in a readable format.

2. **Duplicate Key Error** (409):
   ```javascript
   if (error.code === 11000) {
     return res.status(409).json({
       success: false,
       message: 'A record with this value already exists.',
     })
   }
   ```
   Handles unique constraint violations (email, appointmentNo, etc.).

3. **CastError** (400):
   ```javascript
   if (error.name === 'CastError') {
     return res.status(400).json({
       success: false,
       message: `Invalid value for ${error.path}.`,
     })
   }
   ```
   Handles invalid ObjectId formats and type conversion errors.

4. **Invalid JSON** (400):
   ```javascript
   if (error.type === 'entity.parse.failed') {
     return res.status(400).json({
       success: false,
       message: 'Request body contains invalid JSON.',
     })
   }
   ```
   Handles malformed request bodies.

5. **Generic Error** (500):
   ```javascript
   return res.status(500).json({
     success: false,
     message: 'Internal server error.',
   })
   ```
   Catch-all that doesn't expose stack traces or internal details.

#### 7. ✅ Doctor Seed Script

**File:** `server/scripts/seedDoctors.js`

Seeds 3 doctors into the database:

1. **Dr. Meera Sharma**
   - Specialization: Cardiology
   - Fee: ₹800
   - **Available: true**

2. **Dr. Arjun Patel**
   - Specialization: Dermatology
   - Fee: ₹600
   - **Available: true**

3. **Dr. Kavita Rao**
   - Specialization: Pediatrics
   - Fee: ₹500
   - **Available: false** ⚠️

The script uses `updateOne` with `upsert: true` to avoid duplicate entries when run multiple times.

#### 8. ✅ Testing Infrastructure

**Created Test Files:**

1. **`server/scripts/testApis.js`**
   - Automated database-level tests
   - Verifies model validations
   - Checks compound indexes
   - Tests date storage (midnight UTC)
   - Verifies unique appointment numbers
   - Tests status transitions
   - Tests cancellation behavior
   - All tests passing ✅

2. **`server/scripts/rebuildIndexes.js`**
   - Utility to drop and rebuild indexes
   - Useful after schema changes
   - Displays current indexes

3. **`server/API_TEST_GUIDE.md`**
   - Complete manual testing guide
   - 17 test scenarios with curl commands
   - Expected responses for each scenario
   - Business rules summary
   - Error handling examples

---

## Modified Files

1. ✅ `server/server.js` - Improved error handler (name-based checks)

## Existing Files Verified (No Changes Needed)

1. ✅ `server/models/User.js` - All validations correct
2. ✅ `server/models/Doctor.js` - All validations correct
3. ✅ `server/models/Appointment.js` - All validations and indexes correct
4. ✅ `server/controllers/appointmentController.js` - All business rules correct
5. ✅ `server/middleware/validateAppointment.js` - Input validation correct
6. ✅ `server/scripts/seedDoctors.js` - Already implements 3 doctors with one unavailable

## New Files Created

1. ✅ `server/scripts/testApis.js` - Automated database tests
2. ✅ `server/scripts/rebuildIndexes.js` - Index management utility
3. ✅ `server/API_TEST_GUIDE.md` - Comprehensive API testing documentation
4. ✅ `STEP_6_COMPLETION_SUMMARY.md` - This file

---

## Commands to Run

### 1. Seed Doctors (run once)
```bash
cd server
node scripts/seedDoctors.js
```

**Output:**
```
MongoDB Connected Successfully
Three doctors are ready in the database.
```

### 2. Run Database Tests
```bash
cd server
node scripts/testApis.js
```

**Expected Output:**
```
=== Starting API Business Rules Tests ===
Test 1: Verify doctors are seeded
✓ Found 3 doctors
✓ 2 available, 1 unavailable
Test 2: Create test patient
✓ Patient created successfully
Test 3: Verify date stored at midnight UTC
✓ Date stored: 2026-12-09T00:00:00.000Z
✓ Hours/Minutes/Seconds: 0:0:0
...
=== All Tests Completed ===
```

### 3. Start Server
```bash
cd server
npm run dev
```

**Output:**
```
MongoDB Connected Successfully
Server is running on port 5000
```

### 4. Test APIs

Use the curl commands in `server/API_TEST_GUIDE.md` or use a tool like Postman.

**Quick Test:**
```bash
# Check server is running
curl http://localhost:5000/api/v1/test

# Get list of doctors
curl http://localhost:5000/api/v1/doctors
```

---

## Business Rules Summary

### Appointment Booking
1. ✅ Doctor must exist and be available → 400
2. ✅ No duplicate slots (same doctor + date + time, excluding cancelled) → 409
3. ✅ Date stored at midnight UTC for consistent comparisons
4. ✅ Fee calculated on backend (video = 80% of in-person)
5. ✅ Unique appointment number generated (MS + timestamp + random)
6. ✅ Returns 201 with populated doctor details

### Cancellation
1. ✅ Only appointment owner can cancel → 403
2. ✅ Only "booked" status can be cancelled → 400
3. ✅ Cancelled slots become available for rebooking

### Status Updates
1. ✅ Sequential only: booked → checked-in → in-consultation → completed
2. ✅ No skipping steps → 400
3. ✅ No backward movement → 400

### Error Handling
1. ✅ ValidationError → 400 with specific messages
2. ✅ Duplicate key (11000) → 409
3. ✅ CastError → 400 with field name
4. ✅ Invalid JSON → 400
5. ✅ Generic errors → 500 (no stack trace exposure)

### Database
1. ✅ Compound index: `{ doctorId: 1, date: 1, timeSlot: 1 }`
2. ✅ Compound index: `{ patientId: 1, date: -1 }`
3. ✅ All model validations in place
4. ✅ 3 doctors seeded (1 unavailable)

---

## Verification Checklist

- [x] All three models have required validation rules
- [x] Appointment has both compound indexes
- [x] Booking checks doctor availability (400)
- [x] Booking prevents duplicate slots (409)
- [x] Appointment date stored at midnight UTC
- [x] Fee calculated on backend
- [x] Unique appointment number generated
- [x] Booking returns 201 on success
- [x] Only owner can cancel (403)
- [x] Only booked appointments can be cancelled (400)
- [x] Cancelled slots become available
- [x] Status updates enforce sequential flow (400 on violation)
- [x] ValidationError returns 400 with messages
- [x] Duplicate key error returns 409
- [x] CastError returns 400
- [x] No stack traces exposed
- [x] 3 doctors seeded with at least 1 unavailable
- [x] Seed script can be run multiple times safely
- [x] Test script verifies all business rules
- [x] API documentation provided

---

## Step 6 Status: ✅ COMPLETE

All requirements have been verified and tested. The existing code already implements all the required business rules correctly. The only change made was improving the error handler to use name-based error checking instead of instanceof, which is more reliable.

No further action needed. Do NOT proceed to Step 7 as instructed.
