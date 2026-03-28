export async function requestLogger(req) {
  req.log.info({
    method: req.method,
    url: req.url,
    userId: req.user?.id ?? "guest",
  });
}
