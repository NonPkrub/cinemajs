<template>
  <div>
    <nav v-if="auth.isLoggedIn" class="navbar">
      <span class="brand">🎬 Cinema</span>
      <div class="nav-links">
        <router-link to="/movies">Movies</router-link>
        <router-link to="/my-bookings">My Bookings</router-link>
        <router-link v-if="auth.isAdmin" to="/admin" class="admin-link"
          >Admin</router-link
        >
      </div>
      <div class="nav-right">
        <span class="email">{{ auth.user?.email }}</span>
        <button @click="handleLogout" class="logout-btn">Logout</button>
      </div>
    </nav>
    <router-view />
  </div>
</template>

<script setup>
import { useRouter } from "vue-router";
import { useAuthStore } from "./stores/auth.js";
const auth = useAuthStore();
const router = useRouter();
function handleLogout() {
  auth.logout();
  router.push("/");
}
</script>

<style>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
body {
  font-family: system-ui, sans-serif;
  background: #0f0f0f;
  color: #fff;
}
a {
  color: inherit;
}
</style>

<style scoped>
.navbar {
  background: #1a1a2e;
  padding: 12px 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  border-bottom: 1px solid #2a2a3e;
  flex-wrap: wrap;
}
.brand {
  font-weight: 700;
  font-size: 18px;
  margin-right: 8px;
}
.nav-links {
  display: flex;
  gap: 16px;
}
.nav-links a {
  color: #bbb;
  text-decoration: none;
  font-size: 14px;
}
.nav-links a.router-link-active {
  color: #fff;
  font-weight: 600;
}
.admin-link {
  color: #f0a500 !important;
}
.nav-right {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 12px;
}
.email {
  font-size: 12px;
  color: #666;
}
.logout-btn {
  background: #2a2a2a;
  border: 1px solid #444;
  color: #ccc;
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
}

@media (max-width: 480px) {
  .email {
    display: none;
  }
  .navbar {
    gap: 10px;
  }
}
</style>
