import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "./stores/auth.js";

const routes = [
  { path: "/", component: () => import("./views/Login.vue") },
  {
    path: "/movies",
    component: () => import("./views/Movies.vue"),
    meta: { auth: true },
  },
  {
    path: "/showtime/:id",
    component: () => import("./views/SeatMap.vue"),
    meta: { auth: true },
  },
  {
    path: "/my-bookings",
    component: () => import("./views/MyBookings.vue"),
    meta: { auth: true },
  },
  {
    path: "/admin",
    component: () => import("./views/Admin.vue"),
    meta: { auth: true, admin: true },
  },
];

const router = createRouter({ history: createWebHistory(), routes });

router.beforeEach((to) => {
  const auth = useAuthStore();
  if (to.meta.auth && !auth.isLoggedIn) return "/";
  if (to.meta.admin && !auth.isAdmin) return "/movies";
});

export default router;
