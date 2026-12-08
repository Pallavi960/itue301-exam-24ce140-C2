# MediSlot Clinic Appointment Booking System

MediSlot is a clinic appointment booking application built with React, Vite, Express, and MongoDB. Patients can create an account, find doctors, book and cancel visits, and review their appointments. Doctors can review their assigned appointments, advance appointment statuses, see their clinic profile, and change availability.

This README documents the implementation currently present in this repository. Where practical-exam evidence or a value must be collected from a local run, it is marked **TODO** instead of being guessed.

## Project information

| Item | Details |
| --- | --- |
| Project | MediSlot Clinic Appointment Booking System |
| Course / practical | ITUE301 Web Application Development Practical, Set B |
| Author | TODO: Add student name |
| Roll number | TODO: Add roll number |
| Batch / section | TODO: Add batch or section |
| Repository | [Pallavi960/itue301-exam-24ce140-C2](https://github.com/Pallavi960/itue301-exam-24ce140-C2) |

## Technology used

| Part | Technology |
| --- | --- |
| Frontend | React, Vite, React Router, Context API, Fetch API |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Token (`jsonwebtoken`), `bcryptjs` |
| In-memory cache | `node-cache` |

React Router protects patient and doctor pages. DoctorPanel is loaded with `React.lazy` and `Suspense`. The frontend API helper uses `fetch()`; Axios is present as an installed dependency but is not used by the current API helper. The current application does not use EventEmitter.

## Features currently implemented

- Patient registration and login. Public registration always creates a patient account.
- JWT authentication with a one-hour token lifetime and role-based backend middleware.
- Public doctor list with availability, speciality and consultation fee.
- Patient appointment booking with server-side date, doctor, slot and visit-type validation.
- Server-side fee calculation: the full fee for in-person visits and 80% (rounded) for video visits.
- Patient appointment list with status and visit-type filters, and cancellation of booked visits.
- Doctor dashboard with appointment summary, appointments and filters, doctor profile, and availability control.
- Forward-only doctor appointment status updates: `booked` → `checked-in` → `in-consultation` → `completed`.
- A 60-second in-memory cache for the public doctor list. Availability changes invalidate that cache.
- A separate lazy-loaded JavaScript chunk for the doctor panel in the Vite production build.

## Project structure

```text
.
├── client/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── style.css
│       ├── components/
│       │   ├── AppointmentCard.jsx
│       │   ├── NavBar.jsx
│       │   └── ProtectedRoute.jsx
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── pages/
│       │   ├── BookAppointmentPage.jsx
│       │   ├── DoctorPanel.jsx
│       │   ├── LoginPage.jsx
│       │   ├── MyAppointmentsPage.jsx
│       │   └── RegisterPage.jsx
│       └── services/
│           └── api.js
└── server/
    ├── .env.example
    ├── package.json
    ├── server.js
    ├── config/
    │   ├── cache.js
    │   └── db.js
    ├── controllers/
    │   ├── appointmentController.js
    │   ├── authController.js
    │   └── doctorController.js
    ├── middleware/
    │   ├── authGuard.js
    │   ├── authorize.js
    │   ├── requestLogger.js
    │   └── validateAppointment.js
    ├── models/
    │   ├── Appointment.js
    │   ├── Doctor.js
    │   └── User.js
    ├── routes/
    │   ├── appointmentRoutes.js
    │   ├── authRoutes.js
    │   └── doctorRoutes.js
    └── scripts/
        ├── rebuildIndexes.js
        ├── seedDoctors.js
        └── testApis.js
```

## Requirements

- Node.js and npm installed.
- MongoDB Community Server running locally, or a MongoDB connection string you control.
- Git, if cloning the repository.

## Installation and local setup

Clone the repository and enter its folder:

```bash
git clone https://github.com/Pallavi960/itue301-exam-24ce140-C2.git
cd itue301-exam-24ce140-C2
```

Create local environment files from the examples. PowerShell users can run:

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

Edit `server/.env` and replace `JWT_SECRET` with a private random value. The `.env` files are for local use and must not be committed. The `.env.example` files contain placeholders/default local settings only.

Install backend and frontend dependencies in separate terminals:

```bash
cd server
npm install
```

```bash
cd client
npm install
```

### Environment variables

`server/.env`:

| Variable | Example | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | Express port |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/medislot` | MongoDB connection |
| `JWT_SECRET` | Replace the example with a private secret | Signs and verifies login tokens |

`client/.env`:

| Variable | Example | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:5000/api/v1` | Base URL used by the frontend API helper |

Vite reads environment variables at startup. Restart the frontend dev server after changing `client/.env`.

## Start the application

Start MongoDB first. On Windows, if the MongoDB service is installed, an Administrator PowerShell window can start it with:

```powershell
Start-Service MongoDB
```

In a backend terminal:

```bash
cd server
npm run dev
```

The backend also supports a regular start with `npm start`. It connects to MongoDB before listening on the configured port. With the example settings, the API is at `http://localhost:5000`.

In another terminal, start the frontend:

```bash
cd client
npm run dev
```

Open the Vite URL printed in the terminal, usually `http://localhost:5173`.

The basic API check is `GET http://localhost:5000/api/v1/test`. It returns an API success message. MongoDB connection errors are reported during backend startup.

## Database models and rules

### User

- `name`, `email`, `password`, and `phone` are required.
- Email is lowercase and unique.
- Password is excluded from normal Mongoose query results (`select: false`).
- Phone must contain exactly 10 digits.
- Role is `patient`, `doctor`, or `admin`; the model default is `patient`.
- Mongoose timestamps are enabled.

### Doctor

- `name` and `specialization` are required.
- `consultationFee` is required and must be between ₹100 and ₹5000.
- `isAvailable` is a Boolean that defaults to `true`.
- Optional `userId` links a doctor profile to a doctor login account.
- Mongoose timestamps are enabled.

### Appointment

- Each appointment has a required unique `appointmentNo`, patient reference, doctor reference, date and allowed time slot.
- Time slots are `09:00`, `09:30`, `10:00`, `10:30`, `11:00`, `11:30`, `12:00`, and `12:30`.
- `visitType` is `in-person` or `video`; it defaults to `in-person`.
- Fee cannot be below zero. The API computes the booking fee from the doctor profile; it does not trust a submitted fee.
- Status is `booked`, `checked-in`, `in-consultation`, `completed`, or `cancelled`; it defaults to `booked`.
- Mongoose timestamps are enabled.
- Compound indexes: `{ doctorId: 1, date: 1, timeSlot: 1 }` and `{ patientId: 1, date: -1 }`.

The doctor/date/slot index is not declared unique. The booking controller checks for an existing non-cancelled appointment before creating a new one. This handles normal sequential requests, but simultaneous competing requests could still race; use a concurrency-safe database constraint/transaction design before relying on this as a production booking system.

## API reference

Base URL: `http://localhost:5000/api/v1` (unless `PORT` or the frontend `VITE_API_URL` is changed).

Protected requests use the header `Authorization: Bearer <JWT>`. JSON request bodies use `Content-Type: application/json`.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/test` | Public | Basic API health response |
| `POST` | `/auth/register` | Public | Register a patient account |
| `POST` | `/auth/login` | Public | Log in and receive a JWT |
| `GET` | `/doctors` | Public | List doctors; response includes `X-Cache` |
| `PATCH` | `/doctors/:id` | Doctor | Toggle the linked doctor's availability |
| `POST` | `/appointments` | Patient | Book an appointment |
| `GET` | `/appointments/my` | Patient | List the logged-in patient's appointments |
| `GET` | `/appointments/doctor` | Doctor | List appointments for the logged-in doctor's linked profile |
| `PATCH` | `/appointments/:id/cancel` | Patient | Cancel an owned appointment while it is booked |
| `PATCH` | `/appointments/:id/status` | Doctor | Advance an assigned appointment to its next status |

### Authentication and roles

Registration accepts `name`, `email`, `password`, and `phone`. The controller assigns `patient` regardless of any role sent by a client. Passwords are hashed with `bcryptjs` before saving. Login compares the password hash and returns a one-hour JWT containing the user ID and role. The response does not include the password hash.

`authGuard` checks the Bearer token and returns `401` when it is missing, invalid, or expired. `authorize` restricts protected routes by role and returns `403` when the role is not allowed. Doctor routes also look up the doctor profile linked to the authenticated user.

Public registration does not create doctor accounts. To use the doctor panel in a local database, an administrator/developer must create a `User` with role `doctor` and link the doctor's `Doctor.userId` to that user's MongoDB ObjectId. The included doctor seed script creates doctor profiles, but does not create doctor login credentials or link doctor users. TODO: add a safe, repeatable doctor account provisioning procedure if one is required for the practical demonstration.

### Example request bodies

Register a patient:

```json
{
  "name": "Sam Patient",
  "email": "sam@example.com",
  "password": "replace-with-a-local-test-password",
  "phone": "9876543210"
}
```

Log in:

```json
{
  "email": "sam@example.com",
  "password": "replace-with-a-local-test-password"
}
```

Book an appointment (send with a patient Bearer token; use a future date and a real doctor ID):

```json
{
  "doctorId": "TODO: doctor ObjectId from GET /doctors",
  "date": "TODO: future date in YYYY-MM-DD format",
  "timeSlot": "09:00",
  "visitType": "in-person"
}
```

The booking API returns `201` with an appointment number on success. A conflicting non-cancelled doctor/date/time slot returns `409`. A missing or unavailable doctor returns `400`. Do not include a fee; the server calculates it.

Advance appointment status (doctor Bearer token):

```json
{
  "status": "checked-in"
}
```

Only the next status in the allowed progression is accepted. A skipped, backward, or otherwise invalid transition returns `400`.

### API error responses

API errors use JSON with `success: false` and a message. Relevant status codes include:

- `400` for invalid request fields, Mongoose validation/cast errors, past dates, unavailable doctors, or invalid status transitions.
- `401` for missing, invalid, or expired authentication tokens, or incorrect login credentials.
- `403` for a role mismatch, a patient trying to cancel another patient's appointment, or a doctor acting on another doctor's appointment.
- `404` when a route, appointment, or linked doctor profile is not found.
- `409` for duplicate email or an already-booked slot.
- `500` for an unexpected server error. The global handler does not return stack traces.

## Appointment workflow

1. A patient registers and logs in. The frontend stores the returned user/token in local storage through AuthContext.
2. The patient page fetches public doctors and presents available profiles.
3. The booking form submits doctor ID, date, time slot, and visit type with the patient token.
4. The backend validates the fields, confirms the doctor exists and is available, normalizes the appointment date to midnight UTC, and checks for a non-cancelled appointment in the same slot.
5. The backend calculates the fee, generates an `MS...` appointment number, saves the appointment, and returns `201`.
6. The patient can view appointments and cancel an appointment only while its status is `booked`. A cancelled appointment is ignored by the duplicate-slot check.
7. A doctor sees appointments for the doctor profile linked to their account. The doctor can advance status one step at a time and toggle availability.

## Doctor list cache

The backend creates one `NodeCache` instance with `stdTTL: 60` seconds and `checkperiod: 120` seconds. Only `GET /api/v1/doctors` uses the `doctors:all` key. Appointment data is not cached.

| Request | Expected `X-Cache` | Explanation |
| --- | --- | --- |
| First `GET /doctors` after expiry or invalidation | `MISS` | MongoDB is queried and the list is cached |
| Next `GET /doctors` within the TTL | `HIT` | The list is served from memory |
| Following `GET /doctors` within the TTL | `HIT` | The cached list is still used |
| After a successful availability `PATCH`, next `GET /doctors` | `MISS` | The update deletes the cache key |
| Following `GET /doctors` | `HIT` | The refreshed list is cached |

The cache is in process memory. If the backend runs in multiple processes or server instances, each instance has its own cache and invalidation state. A shared cache would be needed for consistent cross-instance caching.

### Postman cache timing measurements

Record the values shown by Postman for the same local environment. No response-time measurements are included here because they must come from an actual run.

| Cache state | Sample 1 | Sample 2 | Sample 3 | Average |
| --- | --- | --- | --- | --- |
| `MISS` | TODO: ___ ms | TODO: ___ ms | TODO: ___ ms | TODO: ___ ms |
| `HIT` | TODO: ___ ms | TODO: ___ ms | TODO: ___ ms | TODO: ___ ms |

## React lazy loading

`App.jsx` uses `React.lazy(() => import('./pages/DoctorPanel'))` and wraps the doctor route in `Suspense`. The fallback text is “Loading doctor tools…”. `ProtectedRoute` checks authentication and the doctor role before rendering the page. Vite emits DoctorPanel in a separate JavaScript chunk in a production build.

Build and inspect the output:

```bash
cd client
npm run build
```

Look in `client/dist/assets/` for a JavaScript filename containing `DoctorPanel`. The actual names and byte counts are generated by the current build and can change with code or dependency updates.

### Bundle size comparison (fill from build output)

| Measurement | Before lazy loading | After lazy loading |
| --- | --- | --- |
| Initial JavaScript bundle | TODO: record from the non-lazy baseline build | TODO: record from current Vite build |
| DoctorPanel JavaScript chunk | Included in initial bundle / TODO: verify baseline | TODO: filename and size from `client/dist/assets/` |

TODO: Save the exact baseline and current build outputs with this report if the practical requires measured bundle sizes. Do not treat a previous build filename or byte count as a current measurement.

## EventEmitter status

**Not implemented in the current repository.** There is no EventEmitter instance, appointment-booked event, reminder listener, or `[REMINDER] done` log in the server code. Appointment creation currently saves the appointment and returns its response without a reminder event. Therefore, there is no emitter/listener sequence to document as working and no valid terminal screenshot of that sequence yet.

TODO: If EventEmitter is implemented for the practical, document the actual event name, the point at which it is emitted, listener behavior, and observed terminal output. Do not use a fabricated log as evidence.

## Scalability notes

- The current doctors cache is local to one Node.js process. Multiple backend instances will not share cache contents or invalidations; a shared cache service would be needed if the app is scaled horizontally.
- The booking controller checks the slot and then inserts the appointment. Because the compound index is not unique, simultaneous requests for the same slot may race. A concurrency-safe database strategy is needed for production.
- EventEmitter has not been added. If a future implementation uses Node's in-process EventEmitter, events and listeners would also be local to one process; it would not provide durable or cross-instance delivery. A persistent queue/message broker is a possible later design if reminders must survive restarts or run across instances.
- The project is a practical application and does not currently provide production deployment, monitoring, or distributed scheduling infrastructure.

## Testing and useful commands

Seed or update the three example doctor profiles (MongoDB and `server/.env` must be ready):

```bash
cd server
node scripts/seedDoctors.js
```

The script upserts Dr. Meera Sharma (Cardiology, ₹800, available), Dr. Arjun Patel (Dermatology, ₹600, available), and Dr. Kavita Rao (Pediatrics, ₹500, unavailable). These are sample doctor profiles, not login accounts.

The repository also contains database/API business-rule scripts and a testing guide:

```bash
cd server
node scripts/testApis.js
```

Read `server/API_TEST_GUIDE.md` for example API scenarios. **Caution:** the current `testApis.js` script deletes users whose email matches `^test` and deletes all appointments before running. Run it only against a disposable local exam database where that data loss is acceptable. It performs database/script checks; it is not a full automated HTTP API test suite.

Other useful commands:

```bash
# Backend, from server/
npm run dev
npm start

# Frontend, from client/
npm run dev
npm run build
npm run preview
```

## Evidence screenshots

Add genuine screenshots from the local application/Postman run. Keep secrets, JWTs, and personal information out of screenshots.

1. **Patient appointments page** — TODO: screenshot showing real appointment cards, status badges, and both filters.
2. **Successful booking** — TODO: Postman `201` response showing a generated appointment number; redact the token.
3. **Duplicate booking** — TODO: Postman `409` response for the same non-cancelled doctor/date/time slot.
4. **Lazy-loaded doctor panel** — TODO: production build output and browser Network panel showing the separate DoctorPanel chunk; use a throttled network profile if required by the practical.
5. **Cache behavior** — TODO: Postman response headers showing `MISS`, then `HIT`, and `MISS` after availability changes.
6. **EventEmitter reminder output** — TODO: not available until EventEmitter and reminder handling are implemented; do not present a placeholder as a real screenshot.
7. **MongoDB appointment record** — TODO: MongoDB Compass screenshot of a real appointment record with sensitive patient data hidden where appropriate.

## Known limits and TODOs

- EventEmitter-based appointment reminders are not implemented.
- Doctor login accounts are not created by public registration or by `seedDoctors.js`; a doctor `User` and its linked `Doctor.userId` must be provisioned separately.
- Fill in student details and collect local response-time, bundle-size, and screenshot evidence if required by the practical.
- Booking duplicate prevention uses an application-level check and is not protected against simultaneous booking races by a unique compound constraint.
