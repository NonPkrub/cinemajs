<template>
  <div class="page">
    <div class="header">
      <button @click="$router.back()" class="back-btn">← Back</button>
      <div>
        <h2 class="title">Select Seats</h2>
        <p class="subtitle">{{ movie }} · {{ formatTime(startTime) }}</p>
      </div>
    </div>

    <div v-if="seatsStore.loading" style="color: #888; padding: 32px">
      Loading...
    </div>

    <template v-else>
      <SeatGrid
        :groupedByRow="seatsStore.groupedByRow"
        :isSelected="booking.isSelected"
        @toggle="booking.toggleSeat"
      />

      <BookingPanel
        v-if="booking.selectedSeats.value.length || booking.message.value"
        :seats="booking.selectedSeats.value"
        :loading="booking.loading.value"
        :message="booking.message.value"
        :messageType="booking.messageType.value"
        @proceed="handleProceed"
      />
    </template>

    <!-- Payment Modal -->
    <PaymentModal
      v-if="booking.showPaymentModal.value"
      :seats="booking.selectedSeats.value"
      :totalPrice="booking.totalPrice.value"
      :loading="booking.loading.value"
      :countdown="booking.countdown.value"
      :isRunning="booking.isRunning.value"
      :cancelling="booking.loading.value"
      @confirm="handleConfirm"
      @close="handleClose"
      @cancel="handleCancel"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSeatsStore } from "../stores/seats.js";
import { useWebSocket } from "../composables/useWebSocket.js";
import { useBooking } from "../composables/useBooking.js";
import { movieApi } from "../api/movies.js";
import SeatGrid from "../components/SeatGrid.vue";
import BookingPanel from "../components/BookingPanel.vue";
import PaymentModal from "../components/PaymentModal.vue";

const route = useRoute();
const router = useRouter();
const showtimeId = route.params.id;
const seatsStore = useSeatsStore();
const booking = useBooking();
const { connect } = useWebSocket(showtimeId);

async function handleConfirm() {
  const result = await booking.confirmBooking();
  if (result) router.push("/movies");
}

const movie = ref("");
const startTime = ref("");

async function handleProceed() {
  await booking.lockSeats();
}

async function handleClose() {
  booking.showPaymentModal.value = false;
}

async function handleCancel() {
  await booking.cancelLock();
  booking.showPaymentModal.value = false;
}

function formatTime(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

onMounted(async () => {
  await seatsStore.fetchSeats(showtimeId);
  connect();
  // fetch showtime info for header
  try {
    const allMovies = await movieApi.getAll();
    for (const m of allMovies.data) {
      const st = m.showtimes?.find((s) => s.id === showtimeId);
      if (st) {
        movie.value = m.title;
        startTime.value = st.startTime;
        break;
      }
    }
  } catch {}
});
</script>

<style scoped>
.page {
  padding: 24px;
  max-width: 860px;
  margin: 0 auto;
}

.header {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 28px;
}
.back-btn {
  background: #2a2a2a;
  border: 1px solid #444;
  color: #ccc;
  padding: 8px 14px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
  flex-shrink: 0;
}
.title {
  font-size: 22px;
  margin-bottom: 4px;
}
.subtitle {
  color: #888;
  font-size: 13px;
}

@media (max-width: 600px) {
  .page {
    padding: 16px;
  }
  .title {
    font-size: 18px;
  }
}
</style>
