import { movieHandler } from "../handlers/movie.handler.js";

export default async function movieRoutes(app) {
  app.get(
    "/",
    {
      schema: { tags: ["Movies"], summary: "Get all movies with showtimes" },
    },
    movieHandler.getAll,
  );

  app.get(
    "/:id/showtimes",
    {
      schema: { tags: ["Movies"], summary: "Get movie with showtimes by ID" },
    },
    movieHandler.getById,
  );
}
