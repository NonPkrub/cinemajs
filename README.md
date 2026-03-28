# 🎬 Cinema Ticket Booking System

## วิธีรันระบบ

```bash
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:3000
- Health check: http://localhost:3000/health

---

## System Architecture

```
┌─────────────┐       ┌──────────────────────────────────────────┐
│   Vue 3     │──HTTP─▶         Fastify Backend (Node.js)         │
│  Frontend   │◀──WS──│                                          │
└─────────────┘       │  Routes: auth / movies / bookings / admin │
                       └──────┬──────────┬──────────┬────────────┘
                              │          │          │
                        ┌─────▼──┐ ┌────▼──┐ ┌────▼──────┐
                        │Postgres│ │ Redis │ │   Kafka   │
                        │  (ORM: │ │ Lock  │ │  Events   │
                        │ Prisma)│ │       │ │           │
                        └────────┘ └───────┘ └───────────┘
```

---

## Tech Stack

| Layer      | Technology                     |
|------------|-------------------------------|
| Backend    | Node.js + Fastify + Prisma ORM |
| Database   | PostgreSQL                     |
| Cache/Lock | Redis (Distributed Lock only)  |
| Realtime   | WebSocket (@fastify/websocket) |
| Queue      | Kafka (KafkaJS)                |
| Auth       | JWT (Mock — no OAuth)          |
| Frontend   | Vue 3 + Pinia + Vite           |
| Deploy     | Docker + docker-compose        |

---

## Booking Flow (ทีละ Step)

```
1. User เลือกที่นั่งบน Seat Map
2. กด "Lock Seat"
   → POST /api/bookings/lock
   → Backend เช็ค seat.status === AVAILABLE
   → Redis SET seat:lock:{seatId} EX 300 NX   ← Distributed Lock (5 นาที)
   → UPDATE seat SET status = 'LOCKED'
   → Broadcast ผ่าน WebSocket → ทุก client เห็น seat เปลี่ยนเป็น LOCKED ทันที
3. User กด "Confirm & Pay" (mock)
   → POST /api/bookings/confirm
   → ตรวจว่า Redis lock ยังอยู่
   → Transaction: CREATE booking + UPDATE seat = 'BOOKED'
   → DEL lock key
   → Broadcast SEAT_BOOKED ผ่าน WebSocket
   → Publish event ไปยัง Kafka topic: booking-events
4. หาก User ไม่ยืนยันภายใน 5 นาที
   → setTimeout ใน backend จะ release lock
   → UPDATE seat = 'AVAILABLE'
   → Broadcast SEAT_RELEASED
   → บันทึก AuditLog: BOOKING_TIMEOUT
```

---

## Redis Lock Strategy

ใช้ **SET key value EX ttl NX** (atomic operation) เพื่อ Distributed Lock

```
Key:   seat:lock:{seatId}
TTL:   300 วินาที (5 นาที)
Value: "1"
```

**ทำไมถึงใช้แบบนี้:**
- `NX` (Not eXists) = สร้างได้เฉพาะถ้า key ยังไม่มี → ป้องกัน race condition
- `EX` = auto-expire → ถ้า backend crash, lock จะหมดเองไม่ทำให้ seat ค้าง
- เป็น atomic single command → ไม่ต้องใช้ Lua script สำหรับ use case นี้

**Trade-off:** ใช้ setTimeout ใน Node.js สำหรับ auto-release ซึ่งถ้า backend restart จะ timeout แต่ Redis TTL จะยังทำงานถูกต้อง — seat จะถูก release ตอน backend ขึ้นมาใหม่และตรวจ state

---

## Message Queue (Kafka)

**Use case:** Publish event หลัง booking สำเร็จ

Topic: `booking-events`

```json
{
  "type": "BOOKING_CONFIRMED",
  "data": { "bookingId": "...", "userId": "...", "seatId": "..." },
  "timestamp": "2025-07-01T14:00:00.000Z"
}
```

Consumer (ใน `kafka.js`) รับ event และ log — สามารถต่อ notification (Email/Line) ได้ในอนาคต

---

## Assumptions & Trade-offs

| เรื่อง | การตัดสินใจ |
|--------|------------|
| Auth | ใช้ Mock JWT (ไม่ใช้ Google OAuth) เพื่อความเรียบง่าย |
| DB | เปลี่ยนจาก MongoDB → PostgreSQL เพราะ Prisma รองรับ transaction เต็มรูปแบบ |
| Auto-release | ใช้ `setTimeout` แทน cron job — เพียงพอสำหรับ demo |
| Payment | Mock (กด confirm = จ่ายแล้ว) |
| Kafka consumer | อยู่ใน process เดียวกับ backend — production ควรแยก service |

---

## API Endpoints สำคัญ

```
POST /api/auth/login          - Login (mock)
GET  /api/movies              - ดูหนังทั้งหมด
GET  /api/showtimes/:id/seats - ดู seat map
WS   /api/showtimes/:id/ws    - WebSocket real-time
POST /api/bookings/lock       - Lock seat (auth required)
POST /api/bookings/confirm    - Confirm booking (auth required)
GET  /api/bookings/my         - My bookings
GET  /api/admin/bookings      - All bookings (admin only)
GET  /api/admin/logs          - Audit logs (admin only)
POST /api/admin/movies        - Create movie (admin only)
```
