export function errorHandler(error, req, reply) {
  req.log.error(error);

  if (error.validation) {
    return reply
      .status(400)
      .send({ error: "Validation error", details: error.validation });
  }

  const status = error.statusCode || error.status || 500;
  const message = error.message || "Internal server error";
  reply.status(status).send({ error: message });
}
