import { ref, computed } from "vue";
import { bookingApi } from "../api/bookings.js";
import { useCountdown } from "./useCountdown.js";

export function useBooking() {
  const selectedSeats = ref([]);
  const isLocked = ref(false);
  const loading = ref(false);
  const message = ref("");
  const messageType = ref("success");
  const showPaymentModal = ref(false);

  const {
    countdown,
    isRunning,
    start: startCountdown,
    stop: stopCountdown,
  } = useCountdown();

  const totalPrice = computed(() => selectedSeats.value.length * 200); // mock 200 baht/seat

  function toggleSeat(seat) {
    if (isLocked.value) return;
    if (seat.status !== "AVAILABLE") return;
    const idx = selectedSeats.value.findIndex((s) => s.id === seat.id);
    if (idx >= 0) {
      selectedSeats.value.splice(idx, 1);
    } else {
      selectedSeats.value.push(seat);
    }
    message.value = "";
  }

  function isSelected(seatId) {
    return selectedSeats.value.some((s) => s.id === seatId);
  }

  async function lockSeats() {
    if (!selectedSeats.value.length) return;
    loading.value = true;
    try {
      const res = await bookingApi.lock(selectedSeats.value.map((s) => s.id));
      isLocked.value = true;
      showPaymentModal.value = true;
      startCountdown(res.data.expiresIn, onLockExpired);
      message.value = "";
    } catch (e) {
      selectedSeats.value = [];
      message.value = e.response?.data?.error || "Failed to lock seats";
      messageType.value = "error";
    } finally {
      loading.value = false;
    }
  }

  async function confirmBooking() {
    loading.value = true;
    try {
      const res = await bookingApi.confirm(
        selectedSeats.value.map((s) => s.id),
      );
      stopCountdown();
      showPaymentModal.value = false;
      message.value = `✅ Booking confirmed for ${selectedSeats.value.length} seat(s)!`;
      messageType.value = "success";
      selectedSeats.value = [];
      isLocked.value = false;
      return res.data;
    } catch (e) {
      message.value = e.response?.data?.error || "Booking failed";
      messageType.value = "error";
    } finally {
      loading.value = false;
    }
  }

  function onLockExpired() {
    isLocked.value = false;
    showPaymentModal.value = false;
    selectedSeats.value = [];
    message.value = "Lock expired. Please select seats again.";
    messageType.value = "error";
  }

  function closeModal() {
    showPaymentModal.value = false;
  }

  async function cancelLock() {
    loading.value = true;
    try {
      await bookingApi.cancel(selectedSeats.value.map((s) => s.id));
      stopCountdown();
      showPaymentModal.value = false;
      isLocked.value = false;
      selectedSeats.value = [];
      message.value = "Booking cancelled";
      messageType.value = "error";
    } catch (e) {
      message.value = e.response?.data?.error || "Cancel failed";
      messageType.value = "error";
    } finally {
      loading.value = false;
    }
  }

  return {
    selectedSeats,
    isLocked,
    loading,
    message,
    messageType,
    countdown,
    isRunning,
    showPaymentModal,
    totalPrice,
    toggleSeat,
    isSelected,
    lockSeats,
    confirmBooking,
    closeModal,
    cancelLock,
  };
}
