<template>
  <div style="padding: 32px; max-width: 800px; margin: 0 auto">
    <h2 style="margin-bottom: 24px">My Bookings</h2>
    <div v-if="loading" style="color: #888">Loading...</div>
    <div v-else-if="!bookings.length" style="color: #888">No bookings yet.</div>
    <div v-else style="display: flex; flex-direction: column; gap: 12px">
      <div
        v-for="b in bookings"
        :key="b.id"
        style="
          background: #1a1a1a;
          border-radius: 10px;
          padding: 16px;
          border: 1px solid #333;
          display: flex;
          justify-content: space-between;
          align-items: center;
        "
      >
        <div>
          <p style="font-weight: 600">{{ b.seat?.showtime?.movie?.title }}</p>
          <p style="color: #888; font-size: 13px; margin-top: 4px">
            Seat {{ b.seat?.row }}{{ b.seat?.number }} ·
            {{ formatTime(b.seat?.showtime?.startTime) }}
          </p>
        </div>
        <span :style="statusStyle(b.status)">{{ b.status }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { bookingApi } from "../api/bookings.js";

const bookings = ref([]);
const loading = ref(true);

onMounted(async () => {
  const res = await bookingApi.my();
  bookings.value = res.data;
  loading.value = false;
});

function formatTime(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function statusStyle(status) {
  const colors = {
    CONFIRMED: "#1db954",
    PENDING: "#f0a500",
    CANCELLED: "#e50914",
  };
  return {
    color: colors[status] || "#888",
    fontWeight: "600",
    fontSize: "13px",
  };
}
</script>
