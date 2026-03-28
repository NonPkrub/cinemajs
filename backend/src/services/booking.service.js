import { prisma } from "../plugins/prisma.js";
import {
  acquireLock,
  releaseLock,
  seatLockKey,
  redis,
} from "../plugins/redis.js";
import { publishBookingEvent } from "../plugins/kafka.js";
import { broadcastSeatUpdate } from "../plugins/wsManager.js";
import { seatRepo } from "../repos/seat.repo.js";
import { bookingRepo } from "../repos/booking.repo.js";
import { auditRepo } from "../repos/audit.repo.js";

const LOCK_TTL = 300;

export const bookingService = {
  // Lock multiple seats atomically
  async lockSeats(userId, seatIds) {
    if (!seatIds?.length) throw { status: 400, message: "seatIds required" };

    // Verify all seats are available first
    const seats = await Promise.all(seatIds.map((id) => seatRepo.findById(id)));
    for (const seat of seats) {
      if (!seat) throw { status: 404, message: `Seat not found` };
      if (seat.status !== "AVAILABLE")
        throw {
          status: 409,
          message: `Seat ${seat.row}${seat.number} is not available`,
        };
    }

    // Acquire all locks — if any fail, release already-acquired locks
    const acquiredLocks = [];
    for (const seat of seats) {
      const locked = await acquireLock(seatLockKey(seat.id), LOCK_TTL);
      if (!locked) {
        await Promise.all(
          acquiredLocks.map((id) => releaseLock(seatLockKey(id))),
        );
        throw {
          status: 409,
          message: `Seat ${seat.row}${seat.number} is being held by another user`,
        };
      }
      acquiredLocks.push(seat.id);
    }

    // Update all seats to LOCKED
    await Promise.all(
      seats.map((seat) => seatRepo.updateStatus(seat.id, "LOCKED")),
    );

    // Broadcast each seat change
    const showtimeId = seats[0].showtimeId;
    for (const seat of seats) {
      broadcastSeatUpdate(showtimeId, {
        type: "SEAT_LOCKED",
        seatId: seat.id,
        status: "LOCKED",
      });
      await auditRepo.create("SEAT_LOCKED", { seatId: seat.id, userId });
    }

    // Auto-release each seat after TTL
    for (const seat of seats) {
      setTimeout(() => autoRelease(seat.id, seat.showtimeId), LOCK_TTL * 1000);
    }

    return { seatIds, expiresIn: LOCK_TTL };
  },

  // Confirm multiple seats in one transaction
  async confirmBookings(userId, seatIds) {
    if (!seatIds?.length) throw { status: 400, message: "seatIds required" };

    // Verify all locks still exist
    for (const seatId of seatIds) {
      const isLocked = await redis.exists(seatLockKey(seatId));
      if (!isLocked)
        throw {
          status: 409,
          message: "Lock expired. Please select seats again.",
        };
    }

    const seats = await Promise.all(seatIds.map((id) => seatRepo.findById(id)));
    for (const seat of seats) {
      if (!seat || seat.status !== "LOCKED")
        throw {
          status: 409,
          message: `Seat ${seat?.row}${seat?.number} is not locked`,
        };
    }

    // Single transaction: create all bookings + mark all seats BOOKED
    const bookings = await prisma.$transaction(async (tx) => {
      const created = await Promise.all(
        seatIds.map((seatId) =>
          tx.booking.create({ data: { userId, seatId, status: "CONFIRMED" } }),
        ),
      );
      await Promise.all(
        seatIds.map((seatId) =>
          tx.seat.update({ where: { id: seatId }, data: { status: "BOOKED" } }),
        ),
      );
      return created;
    });

    // Release all locks + broadcast
    const showtimeId = seats[0].showtimeId;
    for (const seatId of seatIds) {
      await releaseLock(seatLockKey(seatId));
      broadcastSeatUpdate(showtimeId, {
        type: "SEAT_BOOKED",
        seatId,
        status: "BOOKED",
      });
    }

    await publishBookingEvent("BOOKING_CONFIRMED", {
      bookingIds: bookings.map((b) => b.id),
      userId,
      seatIds,
    });
    await auditRepo.create("BOOKING_SUCCESS", {
      userId,
      detail: { bookingIds: bookings.map((b) => b.id), seatIds },
    });

    return bookings;
  },

  getMyBookings: (userId) => bookingRepo.findByUser(userId),
};

async function autoRelease(seatId, showtimeId) {
  try {
    const seat = await seatRepo.findById(seatId);
    if (seat?.status === "LOCKED") {
      await seatRepo.updateStatus(seatId, "AVAILABLE");
      broadcastSeatUpdate(showtimeId, {
        type: "SEAT_RELEASED",
        seatId,
        status: "AVAILABLE",
      });
      await auditRepo.create("BOOKING_TIMEOUT", { seatId });
    }
  } catch (err) {
    await auditRepo.create("SYSTEM_ERROR", {
      seatId,
      detail: { error: err.message },
    });
  }
}
