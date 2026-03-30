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
  async lockSeats(userId, seatIds) {
    console.log("[LOCK] start — userId:", userId, "seatIds:", seatIds);

    if (!seatIds?.length) throw { status: 400, message: "seatIds required" };

    const seats = await Promise.all(seatIds.map((id) => seatRepo.findById(id)));
    for (const seat of seats) {
      if (!seat) throw { status: 404, message: `Seat not found` };
      if (seat.status !== "AVAILABLE") {
        console.log(
          "[LOCK] seat not available:",
          seat.id,
          "status:",
          seat.status,
        );
        throw {
          status: 409,
          message: `Seat ${seat.row}${seat.number} is not available`,
        };
      }
    }

    const acquiredLocks = [];
    for (const seat of seats) {
      console.log("[REDIS] acquiring lock for seat:", seat.id);
      const locked = await acquireLock(seatLockKey(seat.id), LOCK_TTL);
      console.log(
        "[REDIS] lock result:",
        locked ? "SUCCESS" : "FAILED",
        "— seatId:",
        seat.id,
      );

      if (!locked) {
        console.log("[REDIS] releasing already-acquired locks:", acquiredLocks);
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

    await Promise.all(
      seats.map((seat) => seatRepo.updateStatus(seat.id, "LOCKED")),
    );
    console.log("[DB] seats updated to LOCKED:", seatIds);

    const showtimeId = seats[0].showtimeId;
    for (const seat of seats) {
      broadcastSeatUpdate(showtimeId, {
        type: "SEAT_LOCKED",
        seatId: seat.id,
        status: "LOCKED",
      });
      console.log(
        "[WS] broadcasted SEAT_LOCKED — seatId:",
        seat.id,
        "showtimeId:",
        showtimeId,
      );
      await auditRepo.create("SEAT_LOCKED", { seatId: seat.id, userId });
    }

    for (const seat of seats) {
      console.log(
        "[TIMER] auto-release scheduled in",
        LOCK_TTL,
        "s for seat:",
        seat.id,
      );
      setTimeout(() => autoRelease(seat.id, seat.showtimeId), LOCK_TTL * 1000);
    }

    console.log("[LOCK] done — expiresIn:", LOCK_TTL);
    return { seatIds, expiresIn: LOCK_TTL };
  },

  async confirmBookings(userId, seatIds) {
    console.log("[CONFIRM] start — userId:", userId, "seatIds:", seatIds);

    if (!seatIds?.length) throw { status: 400, message: "seatIds required" };

    for (const seatId of seatIds) {
      const isLocked = await redis.exists(seatLockKey(seatId));
      console.log(
        "[REDIS] lock exists for seat:",
        seatId,
        "—",
        isLocked ? "YES" : "NO (expired)",
      );
      if (!isLocked)
        throw {
          status: 409,
          message: "Lock expired. Please select seats again.",
        };
    }

    const seats = await Promise.all(seatIds.map((id) => seatRepo.findById(id)));
    for (const seat of seats) {
      if (!seat || seat.status !== "LOCKED") {
        console.log(
          "[CONFIRM] seat not locked:",
          seat?.id,
          "status:",
          seat?.status,
        );
        throw {
          status: 409,
          message: `Seat ${seat?.row}${seat?.number} is not locked`,
        };
      }
    }

    console.log("[DB] starting transaction...");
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
    console.log(
      "[DB] transaction done — bookingIds:",
      bookings.map((b) => b.id),
    );

    const showtimeId = seats[0].showtimeId;
    for (const seatId of seatIds) {
      await releaseLock(seatLockKey(seatId));
      console.log("[REDIS] lock released for seat:", seatId);

      broadcastSeatUpdate(showtimeId, {
        type: "SEAT_BOOKED",
        seatId,
        status: "BOOKED",
      });
      console.log(
        "[WS] broadcasted SEAT_BOOKED — seatId:",
        seatId,
        "showtimeId:",
        showtimeId,
      );
    }

    await publishBookingEvent("BOOKING_CONFIRMED", {
      bookingIds: bookings.map((b) => b.id),
      userId,
      seatIds,
    });
    console.log(
      "[KAFKA] published BOOKING_CONFIRMED — bookingIds:",
      bookings.map((b) => b.id),
    );

    await auditRepo.create("BOOKING_SUCCESS", {
      userId,
      detail: { bookingIds: bookings.map((b) => b.id), seatIds },
    });

    console.log("[CONFIRM] done");
    return bookings;
  },

  getMyBookings: (userId) => bookingRepo.findByUser(userId),

  async cancelLock(userId, seatIds) {
    console.log("[CANCEL] start — userId:", userId, "seatIds:", seatIds);

    const seats = await Promise.all(seatIds.map((id) => seatRepo.findById(id)));
    const showtimeId = seats[0].showtimeId;

    for (const seatId of seatIds) {
      await releaseLock(seatLockKey(seatId));
      await seatRepo.updateStatus(seatId, "AVAILABLE");
      broadcastSeatUpdate(showtimeId, {
        type: "SEAT_RELEASED",
        seatId,
        status: "AVAILABLE",
      });
      console.log("[CANCEL] released seat:", seatId);
    }

    console.log("[CANCEL] done");
    return { seatIds, status: "released" };
  },
};

async function autoRelease(seatId, showtimeId) {
  console.log("[AUTO-RELEASE] triggered for seat:", seatId);
  try {
    const seat = await seatRepo.findById(seatId);
    if (seat?.status === "LOCKED") {
      await seatRepo.updateStatus(seatId, "AVAILABLE");
      console.log("[AUTO-RELEASE] seat released back to AVAILABLE:", seatId);
      broadcastSeatUpdate(showtimeId, {
        type: "SEAT_RELEASED",
        seatId,
        status: "AVAILABLE",
      });
      console.log("[WS] broadcasted SEAT_RELEASED — seatId:", seatId);
      await auditRepo.create("BOOKING_TIMEOUT", { seatId });
    } else {
      console.log(
        "[AUTO-RELEASE] seat already moved on, skipping — status:",
        seat?.status,
      );
    }
  } catch (err) {
    console.log("[AUTO-RELEASE] error:", err.message);
    await auditRepo.create("SYSTEM_ERROR", {
      seatId,
      detail: { error: err.message },
    });
  }
}
