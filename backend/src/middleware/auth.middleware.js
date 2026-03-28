export async function authenticate(req, reply) {
  try {
    await req.jwtVerify();
  } catch {
    reply.status(401).send({ error: "Unauthorized" });
  }
}

export async function adminOnly(req, reply) {
  try {
    await req.jwtVerify();
    if (req.user.role !== "ADMIN") {
      reply.status(403).send({ error: "Forbidden" });
    }
  } catch {
    reply.status(401).send({ error: "Unauthorized" });
  }
}
