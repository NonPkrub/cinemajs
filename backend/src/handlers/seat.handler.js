import { seatRepo } from "../repos/seat.repo.js";
import { joinRoom } from "../plugins/wsManager.js";

export const seatHandler = {
  async getByShowtime(req) {
    return seatRepo.findByShowtime(req.params.showtimeId);
  },

  ws(socket, req) {
    const { showtimeId } = req.params;
    joinRoom(showtimeId, socket);
    socket.send(JSON.stringify({ type: "CONNECTED", showtimeId }));
  },
};
