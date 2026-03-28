import { userRepo } from "../repos/user.repo.js";

export const authService = {
  async loginOrRegister(email, name, role) {
    if (!email) throw { status: 400, message: "email required" };

    let user = await userRepo.findByEmail(email);
    if (!user) {
      user = await userRepo.create(
        email,
        name || email.split("@")[0],
        role === "ADMIN" ? "ADMIN" : "USER",
      );
    }
    return user;
  },

  getMe: (id) => userRepo.findById(id),
};
