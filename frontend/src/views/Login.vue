<template>
  <div
    style="
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #0f0f0f;
    "
  >
    <div
      style="
        background: #1a1a1a;
        padding: 40px;
        border-radius: 12px;
        width: 360px;
        border: 1px solid #333;
      "
    >
      <h1 style="text-align: center; margin-bottom: 8px">🎬 Cinema</h1>
      <p
        style="
          text-align: center;
          color: #888;
          margin-bottom: 28px;
          font-size: 14px;
        "
      >
        Mock Login (dev mode)
      </p>

      <div style="margin-bottom: 16px">
        <label style="font-size: 13px; color: #aaa">Email</label>
        <input
          v-model="form.email"
          type="email"
          placeholder="you@example.com"
          style="
            width: 100%;
            padding: 10px;
            margin-top: 4px;
            background: #2a2a2a;
            border: 1px solid #444;
            border-radius: 8px;
            color: #fff;
            font-size: 14px;
          "
        />
      </div>

      <div style="margin-bottom: 16px">
        <label style="font-size: 13px; color: #aaa">Name (optional)</label>
        <input
          v-model="form.name"
          placeholder="Your name"
          style="
            width: 100%;
            padding: 10px;
            margin-top: 4px;
            background: #2a2a2a;
            border: 1px solid #444;
            border-radius: 8px;
            color: #fff;
            font-size: 14px;
          "
        />
      </div>

      <div style="margin-bottom: 24px">
        <label style="font-size: 13px; color: #aaa">Role</label>
        <select
          v-model="form.role"
          style="
            width: 100%;
            padding: 10px;
            margin-top: 4px;
            background: #2a2a2a;
            border: 1px solid #444;
            border-radius: 8px;
            color: #fff;
            font-size: 14px;
          "
        >
          <option value="USER">User</option>
          <option value="ADMIN">Admin</option>
        </select>
      </div>

      <button
        @click="handleLogin"
        :disabled="loading"
        style="
          width: 100%;
          padding: 12px;
          background: #e50914;
          border: none;
          border-radius: 8px;
          color: #fff;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
        "
      >
        {{ loading ? "Logging in..." : "Login" }}
      </button>

      <p
        v-if="error"
        style="
          color: #ff6b6b;
          text-align: center;
          margin-top: 12px;
          font-size: 13px;
        "
      >
        {{ error }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth.js";

const auth = useAuthStore();
const router = useRouter();
const loading = ref(false);
const error = ref("");
const form = reactive({ email: "", name: "", role: "USER" });

async function handleLogin() {
  if (!form.email) return (error.value = "Email required");
  loading.value = true;
  error.value = "";
  try {
    await auth.login(form.email, form.name, form.role);
    router.push("/movies");
  } catch (e) {
    error.value = e.response?.data?.error || "Login failed";
  } finally {
    loading.value = false;
  }
}
</script>
