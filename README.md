# Doctor & Patient Clinic API (NestJS)

Full-featured clinic API with JWT auth, role-based access, appointment CRUD, DTO validation, Swagger docs, and HTML login pages.

## Project structure

```
src/
├── main.ts                          # Bootstrap, Swagger, global pipes/filters
├── app.module.ts                    # Root module
├── common/
│   ├── enums/                       # Role, AppointmentStatus
│   ├── decorators/                  # @CurrentUser()
│   ├── filters/                     # HttpExceptionFilter
│   └── interceptors/                # ResponseInterceptor
├── users/
│   ├── entities/user.entity.ts      # User domain model
│   ├── users.service.ts
│   └── users.module.ts
├── auth/
│   ├── dto/                         # Login, Register DTOs
│   ├── guards/                      # JwtAuthGuard, RolesGuard
│   ├── decorators/                  # @Roles()
│   ├── interfaces/                  # JwtPayload
│   ├── auth.controller.ts           # Register & Login
│   ├── auth.service.ts
│   └── auth.module.ts
├── doctor/
│   ├── doctor.controller.ts         # GET /doctor/profile
│   └── doctor.module.ts
├── patient/
│   ├── patient.controller.ts        # GET /patient/profile
│   └── patient.module.ts
└── appointments/
    ├── entities/appointment.entity.ts
    ├── dto/                         # Create, Update DTOs
    ├── appointments.controller.ts   # CRUD
    ├── appointments.service.ts
    └── appointments.module.ts

test/unit/                           # Unit tests (controllers/, services/, repositories/ per module)
public/                              # HTML login UI
```

## Quick start

```bash
npm install
npm run start:dev
```

| URL | Description |
|-----|-------------|
| http://localhost:3000/api/docs | **Swagger UI** — test all APIs |
| http://localhost:3000/index.html | Login pages |

## API summary

### Auth (public)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/doctor/register` | Register doctor |
| POST | `/api/auth/doctor/login` | Doctor login → JWT |
| POST | `/api/auth/patient/register` | Register patient |
| POST | `/api/auth/patient/login` | Patient login → JWT |

### Profile (JWT + role)

| Method | Endpoint | Role |
|--------|----------|------|
| GET | `/api/doctor/profile` | Doctor |
| GET | `/api/patient/profile` | Patient |

Returns `{ profile, appointments }`.

### Appointments CRUD (JWT required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/appointments` | Create |
| GET | `/api/appointments` | List (own only) |
| GET | `/api/appointments/:id` | Get one |
| PATCH | `/api/appointments/:id` | Update |
| DELETE | `/api/appointments/:id` | Delete |

**Create body example:**

```json
{
  "doctorId": "1",
  "patientId": "2",
  "appointmentDate": "2026-06-15",
  "time": "10:00 AM",
  "reason": "General checkup"
}
```

### Response format

**Success:**

```json
{
  "success": true,
  "message": "Request successful",
  "data": { }
}
```

**Error:**

```json
{
  "success": false,
  "statusCode": 401,
  "message": "Invalid email or password",
  "timestamp": "2026-05-24T..."
}
```

## Swagger testing

1. Open http://localhost:3000/api/docs
2. Call `POST /api/auth/doctor/login` with demo credentials
3. Click **Authorize** → paste `access_token` as Bearer token
4. Test profile and appointment endpoints

## Demo accounts

| Role | Email | Password |
|------|-------|----------|
| Doctor | dr.smith@clinic.com | doctor123 |
| Patient | jane.doe@email.com | patient123 |

## Tests

```bash
npm test
```
