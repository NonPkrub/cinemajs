import api from "./index.js";

export const bookingApi = {
  lock: (seatIds) => api.post("/bookings/lock", { seatIds }),
  confirm: (seatIds) => api.post("/bookings/confirm", { seatIds }),
  cancel: (seatIds) => api.post("/bookings/cancel", { seatIds }),
  my: () => api.get("/bookings/my"),
};
