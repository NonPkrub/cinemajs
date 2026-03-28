import { adminService } from "../services/admin.service.js";

export const adminHandler = {
  async getBookings(req) {
    return adminService.getBookings(req.query);
  },

  async getLogs(req) {
    return adminService.getLogs(req.query);
  },
};
