<template>
  <Teleport to="body">
    <div class="overlay" @click.self="$emit('close')">
      <div class="modal">
        <!-- Header -->
        <div class="modal-header">
          <h3>💳 Payment</h3>
          <div
            v-if="isRunning"
            class="timer"
            :class="{ warning: countdown < 60 }"
          >
            ⏱ {{ Math.floor(countdown / 60) }}:{{
              String(countdown % 60).padStart(2, "0")
            }}
          </div>
        </div>

        <!-- Order summary -->
        <div class="summary">
          <p class="summary-title">Order Summary</p>
          <div v-for="seat in seats" :key="seat.id" class="seat-item">
            <span>Seat {{ seat.row }}{{ seat.number }}</span>
            <span>฿200</span>
          </div>
          <div class="total">
            <span>Total</span>
            <span>฿{{ totalPrice }}</span>
          </div>
        </div>

        <!-- Mock card form -->
        <div class="card-form">
          <p class="summary-title">Card Details</p>
          <input
            v-model="card.number"
            placeholder="1234 5678 9012 3456"
            maxlength="19"
            @input="formatCardNumber"
            class="input"
          />
          <div class="row2">
            <input
              v-model="card.expiry"
              placeholder="MM/YY"
              maxlength="5"
              @input="formatExpiry"
              class="input"
            />
            <input
              v-model="card.cvv"
              placeholder="CVV"
              maxlength="3"
              type="password"
              class="input"
            />
          </div>
          <input
            v-model="card.name"
            placeholder="Cardholder Name"
            class="input"
          />
        </div>

        <p v-if="error" class="error-msg">{{ error }}</p>

        <!-- Actions -->
        <div class="actions">
          <button
            @click="$emit('cancel')"
            :disabled="cancelling || loading"
            class="btn-cancel"
          >
            {{ cancelling ? "Cancelling..." : "Cancel" }}
          </button>
          <button @click="handlePay" :disabled="loading" class="btn-pay">
            <span v-if="loading" class="spinner"></span>
            {{ loading ? "Processing..." : `Pay ฿${totalPrice}` }}
          </button>
        </div>

        <p class="mock-note">🔒 Mock payment — no real charge</p>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { reactive, ref } from "vue";

const props = defineProps({
  seats: { type: Array, required: true },
  totalPrice: { type: Number, required: true },
  loading: { type: Boolean, default: false },
  countdown: { type: Number, default: 0 },
  isRunning: { type: Boolean, default: false },
  cancelling: { type: Boolean, default: false },
});
const emit = defineEmits(["confirm", "close", "cancel"]);

const card = reactive({ number: "", expiry: "", cvv: "", name: "" });
const error = ref("");

function formatCardNumber() {
  card.number = card.number
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(.{4})/g, "$1 ")
    .trim();
}

function formatExpiry() {
  const v = card.expiry.replace(/\D/g, "").slice(0, 4);
  card.expiry = v.length >= 3 ? `${v.slice(0, 2)}/${v.slice(2)}` : v;
}

function handlePay() {
  error.value = "";
  const rawNum = card.number.replace(/\s/g, "");
  if (rawNum.length < 16) return (error.value = "Invalid card number");
  if (card.expiry.length < 5) return (error.value = "Invalid expiry date");
  if (card.cvv.length < 3) return (error.value = "Invalid CVV");
  if (!card.name.trim()) return (error.value = "Cardholder name required");
  emit("confirm");
}
</script>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 16px;
}
.modal {
  background: #1a1a1a;
  border: 1px solid #333;
  border-radius: 16px;
  padding: 28px;
  width: 100%;
  max-width: 420px;
  max-height: 90vh;
  overflow-y: auto;
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.modal-header h3 {
  font-size: 18px;
}
.timer {
  font-size: 14px;
  color: #f0a500;
  font-weight: 600;
  background: #2a2000;
  padding: 4px 10px;
  border-radius: 20px;
}
.timer.warning {
  color: #ff6b6b;
  background: #2a0000;
}

.summary {
  background: #111;
  border-radius: 10px;
  padding: 16px;
  margin-bottom: 20px;
}
.summary-title {
  font-size: 12px;
  color: #888;
  text-transform: uppercase;
  margin-bottom: 10px;
}
.seat-item {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #ccc;
  margin-bottom: 6px;
}
.total {
  display: flex;
  justify-content: space-between;
  font-weight: 700;
  font-size: 16px;
  border-top: 1px solid #333;
  margin-top: 10px;
  padding-top: 10px;
}

.card-form {
  margin-bottom: 20px;
}
.input {
  width: 100%;
  padding: 11px 14px;
  background: #2a2a2a;
  border: 1px solid #444;
  border-radius: 8px;
  color: #fff;
  font-size: 14px;
  margin-bottom: 10px;
  outline: none;
  transition: border-color 0.2s;
  box-sizing: border-box;
}
.input:focus {
  border-color: #1565c0;
}
.row2 {
  display: flex;
  gap: 10px;
}
.row2 .input {
  flex: 1;
}

.error-msg {
  color: #ff6b6b;
  font-size: 13px;
  margin-bottom: 12px;
}

.actions {
  display: flex;
  gap: 10px;
}
.btn-cancel {
  flex: 1;
  padding: 12px;
  background: #2a2a2a;
  border: 1px solid #444;
  border-radius: 8px;
  color: #fff;
  cursor: pointer;
  font-size: 14px;
}
.btn-pay {
  flex: 2;
  padding: 12px;
  background: #1db954;
  border: none;
  border-radius: 8px;
  color: #fff;
  font-weight: 700;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.btn-pay:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.mock-note {
  text-align: center;
  font-size: 11px;
  color: #555;
  margin-top: 14px;
}

@media (max-width: 480px) {
  .modal {
    padding: 20px;
  }
}
</style>
