import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { authApi } from "../api/auth.js";
import { setAuthToken, clearAuthToken } from "../api/index.js";

export const useAuthStore = defineStore("auth", () => {
  const token = ref(localStorage.getItem("token") || "");
  const user = ref(JSON.parse(localStorage.getItem("user") || "null"));

  const isAdmin = computed(() => user.value?.role === "ADMIN");
  const isLoggedIn = computed(() => !!token.value);

  async function login(email, name, role) {
    const res = await authApi.login(email, name, role);
    token.value = res.data.token;
    user.value = res.data.user;
    localStorage.setItem("token", token.value);
    localStorage.setItem("user", JSON.stringify(user.value));
    setAuthToken(token.value);
  }

  function logout() {
    token.value = "";
    user.value = null;
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    clearAuthToken();
  }

  // Restore on init
  if (token.value) setAuthToken(token.value);

  return { token, user, isAdmin, isLoggedIn, login, logout };
});
