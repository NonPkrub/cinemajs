import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Clean up stale data before seeding
  await prisma.auditLog.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.seat.deleteMany();
  await prisma.showtime.deleteMany();
  await prisma.movie.deleteMany();
  await prisma.user.deleteMany();

  // Create admin user
  await prisma.user.upsert({
    where: { email: "admin@cinema.com" },
    update: {},
    create: { email: "admin@cinema.com", name: "Admin", role: "ADMIN" },
  });

  // Create sample movie with showtime + seats
  const movie = await prisma.movie.create({
    data: {
      title: "Inception",
      description: "A thief who enters the dreams of others.",
      posterUrl:
        "https://cdn.shopify.com/s/files/1/1416/8662/products/inception_2010_imax_original_film_art_2000x.jpg?v=1551890318",
      showtimes: {
        create: [
          {
            startTime: new Date("2026-07-01T14:00:00Z"),
            endTime: new Date("2026-07-01T16:30:00Z"),
            seats: { create: generateSeats(5, 8) },
          },
          {
            startTime: new Date("2026-07-01T19:00:00Z"),
            endTime: new Date("2026-07-01T21:30:00Z"),
            seats: { create: generateSeats(5, 8) },
          },
        ],
      },
    },
  });

  console.log("Seeded:", movie.title);
}

function generateSeats(rows, seatsPerRow) {
  const seats = [];
  const rowLetters = "ABCDE".slice(0, rows);
  for (const row of rowLetters) {
    for (let n = 1; n <= seatsPerRow; n++) {
      seats.push({ row, number: n });
    }
  }
  return seats;
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
