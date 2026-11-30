# EventHive

## Project Overview

A scalable, modular backend platform for managing community events, ticket reservations with seat-count inventory, and role-based event organization. Built with Node.js, TypeScript strict mode, Express 5, PostgreSQL using native `pg`, bcrypt, jsonwebtoken, and Zod.

## Live Deployment URL

https://event-hive-zeta-seven.vercel.app/

## Setup Instructions

1. Use Node.js `24.x`.
2. Install dependencies:

```bash
npm install
```

3. Create `.env` in the project root and fill it with the variables shown below.
4. Start the server:

```bash
npm run dev
```

The server runs at `http://localhost:3000`.

## Environment Variables

```env
DATABASE_URL=
PORT=3000
JWT_SECRET=
JWT_EXPIRES_IN=7d
```

## Interview Video Link

- rback: https://drive.google.com/file/d/1QfzYylK6rx6_Dsf2N4FkHde9vJUoFhch/view?usp=sharing
- jwt: https://drive.google.com/file/d/1m6d5UyJfjVUYssL18bjhDg9Te_jjFDMk/view?usp=sharing

## API Documentation

Base URL:

```text
http://localhost:3000/api/v1
```

Protected endpoints accept both:

```text
Authorization: Bearer <JWT_TOKEN>
Authorization: <JWT_TOKEN>
```

JWT payload:

```json
{
  "id": 1,
  "role": "organizer"
}
```

---

### 1. User Registration

`POST /api/v1/auth/signup`

Access: Public

Request body:

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

`role` is optional and defaults to `attendee`. Accepted values are `attendee` and `organizer`.

Success response `201 Created`:

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

Error cases: `400` validation failure, `409` email already registered.

---

### 2. User Login

`POST /api/v1/auth/login`

Access: Public

Request body:

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

Success response `200 OK`:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

Error cases: `400` validation failure, `401` invalid email or password with the same message for both.

---

### 3. Create Event

`POST /api/v1/events`

Access: Protected, organizer only

Headers:

```text
Authorization: Bearer <JWT_TOKEN>
```

Request body:

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

Success response `201 Created`:

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

Error cases: `400` validation failure, `401` missing/invalid token, `403` caller is not an organizer.

---

### 4. Get All Events With Optional Search

`GET /api/v1/events`

`GET /api/v1/events?search=TypeScript`

Access: Public

`search` is optional and performs a case-insensitive partial match on title or description. Without `search`, all events are returned newest first.

Success response `200 OK`:

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

An empty result returns `200 OK` with `"data": []`.

---

### 5. Get Single Event by ID

`GET /api/v1/events/:id`

Access: Public

Success response `200 OK`:

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

Error cases: `400` invalid id, `404` event not found.

---

### 6. Update Event

`PATCH /api/v1/events/:id`

Access: Protected, organizer who created the event

Headers:

```text
Authorization: Bearer <JWT_TOKEN>
```

Updatable fields: `title`, `description`, `category`, `date`, `location`, `total_seats`, `price`. At least one field is required.

Request body:

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

When `total_seats` changes, `available_seats` becomes `new_total_seats - confirmed_tickets_sold`. If the new total is lower than sold tickets, the request is rejected. Changing `price` affects only future bookings.

Success response `200 OK`:

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

Error cases: `400` validation failure, empty body, or total seats below sold tickets; `401` missing/invalid token; `403` not the owner; `404` event not found.

---

### 7. Delete Event

`DELETE /api/v1/events/:id`

Access: Protected, organizer who created the event

Headers:

```text
Authorization: Bearer <JWT_TOKEN>
```

Events with confirmed bookings cannot be deleted. Cancelled bookings of that event are removed with the event.

Success response `200 OK`:

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

Error cases: `400` event has confirmed bookings, `401` missing/invalid token, `403` not the owner, `404` event not found.

---

### 8. Book Event Tickets

`POST /api/v1/bookings`

Access: Protected, attendee or organizer

Headers:

```text
Authorization: Bearer <JWT_TOKEN>
```

Request body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

Business rules: event must exist, organizer cannot book own event, event date must not have passed, available seats must be enough, and `total_price` is calculated as `event.price × tickets_booked`.

Success response `201 Created`:

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

Error cases: `400` validation failure, insufficient seats, or event already passed; `401` missing/invalid token; `403` organizer booking own event; `404` event not found.

---

### 9. Get User Bookings

`GET /api/v1/bookings`

Access: Protected, any authenticated user

Headers:

```text
Authorization: Bearer <JWT_TOKEN>
```

Returns only the authenticated user's bookings, newest first.

Success response `200 OK`:

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

An empty list returns `200 OK` with `"data": []`.

Error cases: `401` missing/invalid token.

---

### 10. Cancel Booking

`PATCH /api/v1/bookings/:id/cancel`

Access: Protected, booking owner only

Headers:

```text
Authorization: Bearer <JWT_TOKEN>
```

Cancelling restores the tickets to the event's `available_seats` and refreshes `updated_at`.

Success response `200 OK`:

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

Error cases: `400` invalid id or event already passed; `401` missing/invalid token; `403` booking belongs to another user; `404` booking not found; `409` already cancelled. 
