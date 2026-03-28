<template>
  <div style="padding: 32px; max-width: 1000px; margin: 0 auto">
    <h2 style="margin-bottom: 24px">Admin Dashboard</h2>

    <div style="display: flex; gap: 8px; margin-bottom: 24px">
      <button
        v-for="t in tabs"
        :key="t"
        @click="activeTab = t"
        :style="{
          padding: '8px 16px',
          borderRadius: '8px',
          border: 'none',
          cursor: 'pointer',
          background: activeTab === t ? '#e50914' : '#2a2a2a',
          color: '#fff',
          fontWeight: '600',
        }"
      >
        {{ t }}
      </button>
    </div>

    <!-- Bookings -->
    <div v-if="activeTab === 'Bookings'">
      <div style="display: flex; gap: 12px; margin-bottom: 16px">
        <input
          v-model="filters.userId"
          placeholder="Filter by userId"
          style="
            padding: 8px 12px;
            background: #2a2a2a;
            border: 1px solid #444;
            border-radius: 8px;
            color: #fff;
            font-size: 13px;
          "
        />
        <button
          @click="loadBookings"
          style="
            padding: 8px 16px;
            background: #333;
            border: none;
            border-radius: 8px;
            color: #fff;
            cursor: pointer;
          "
        >
          Apply
        </button>
      </div>
      <div v-if="loadingB" style="color: #888">Loading...</div>
      <table
        v-else
        style="width: 100%; border-collapse: collapse; font-size: 13px"
      >
        <thead>
          <tr
            style="color: #888; text-align: left; border-bottom: 1px solid #333"
          >
            <th style="padding: 8px">User</th>
            <th style="padding: 8px">Movie</th>
            <th style="padding: 8px">Seat</th>
            <th style="padding: 8px">Status</th>
            <th style="padding: 8px">Time</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="b in bookings"
            :key="b.id"
            style="border-bottom: 1px solid #222"
          >
            <td style="padding: 8px">{{ b.user?.email }}</td>
            <td style="padding: 8px">{{ b.seat?.showtime?.movie?.title }}</td>
            <td style="padding: 8px">{{ b.seat?.row }}{{ b.seat?.number }}</td>
            <td style="padding: 8px">
              <span
                :style="{
                  color: b.status === 'CONFIRMED' ? '#1db954' : '#f0a500',
                }"
                >{{ b.status }}</span
              >
            </td>
            <td style="padding: 8px; color: #888">
              {{ formatTime(b.createdAt) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Logs -->
    <div v-if="activeTab === 'Audit Logs'">
      <div v-if="loadingL" style="color: #888">Loading...</div>
      <table
        v-else
        style="width: 100%; border-collapse: collapse; font-size: 13px"
      >
        <thead>
          <tr
            style="color: #888; text-align: left; border-bottom: 1px solid #333"
          >
            <th style="padding: 8px">Event</th>
            <th style="padding: 8px">SeatId</th>
            <th style="padding: 8px">UserId</th>
            <th style="padding: 8px">Time</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="log in logs"
            :key="log.id"
            style="border-bottom: 1px solid #222"
          >
            <td style="padding: 8px">
              <span :style="logColor(log.event)">{{ log.event }}</span>
            </td>
            <td style="padding: 8px; color: #888; font-size: 11px">
              {{ log.seatId?.slice(0, 8) }}...
            </td>
            <td style="padding: 8px; color: #888; font-size: 11px">
              {{ log.userId?.slice(0, 8) }}...
            </td>
            <td style="padding: 8px; color: #888">
              {{ formatTime(log.createdAt) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { adminApi } from "../api/admin.js";

const tabs = ["Bookings", "Audit Logs"];
const activeTab = ref("Bookings");
const bookings = ref([]);
const logs = ref([]);
const loadingB = ref(false);
const loadingL = ref(false);
const filters = ref({ userId: "" });

async function loadBookings() {
  loadingB.value = true;
  const res = await adminApi.getBookings(
    filters.value.userId ? { userId: filters.value.userId } : {},
  );
  bookings.value = res.data;
  loadingB.value = false;
}

async function loadLogs() {
  loadingL.value = true;
  const res = await adminApi.getLogs();
  logs.value = res.data;
  loadingL.value = false;
}

function formatTime(iso) {
  return new Date(iso).toLocaleString("th-TH", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function logColor(event) {
  const colors = {
    BOOKING_SUCCESS: "#1db954",
    BOOKING_TIMEOUT: "#f0a500",
    SYSTEM_ERROR: "#e50914",
    SEAT_LOCKED: "#64b5f6",
  };
  return { color: colors[event] || "#ccc", fontWeight: "600" };
}

watch(activeTab, (tab) => {
  if (tab === "Audit Logs") loadLogs();
});
onMounted(loadBookings);
</script>
