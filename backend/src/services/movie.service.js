import { movieRepo } from "../repos/movie.repo.js";

function generateSeats(rows = 5, seatsPerRow = 8) {
  const seats = [];
  const rowLetters = "ABCDEFGHIJ".slice(0, rows);
  for (const row of rowLetters) {
    for (let n = 1; n <= seatsPerRow; n++) {
      seats.push({ row, number: n });
    }
  }
  return seats;
}

export const movieService = {
  getAll: () => movieRepo.findAll(),

  getById: async (id) => {
    const movie = await movieRepo.findById(id);
    if (!movie) throw { status: 404, message: "Not found" };
    return movie;
  },

  create: ({ title, description, posterUrl, showtimes }) => {
    if (!title) throw { status: 400, message: "title required" };
    return movieRepo.create({
      title,
      description,
      posterUrl,
      showtimes: showtimes
        ? {
            create: showtimes.map((s) => ({
              startTime: new Date(s.startTime),
              endTime: new Date(s.endTime),
              seats: { create: generateSeats(s.rows, s.seatsPerRow) },
            })),
          }
        : undefined,
    });
  },
};
