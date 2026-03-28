import { defineStore } from "pinia";
import { ref, computed } from "vue";
import api from "../api/index.js";

export const useSeatsStore = defineStore("seats", () => {
  const seats = ref([]);
  const loading = ref(false);

  const groupedByRow = computed(() => {
    const g = {};
    for (const s of seats.value) {
      if (!g[s.row]) g[s.row] = [];
      g[s.row].push(s);
    }
    return g;
  });

  async function fetchSeats(showtimeId) {
    loading.value = true;
    const res = await api.get(`/showtimes/${showtimeId}/seats`);
    seats.value = res.data;
    loading.value = false;
  }

  function updateSeatStatus(seatId, status) {
    const seat = seats.value.find((s) => s.id === seatId);
    if (seat) seat.status = status;
  }

  function reset() {
    seats.value = [];
  }

  return { seats, loading, groupedByRow, fetchSeats, updateSeatStatus, reset };
});
