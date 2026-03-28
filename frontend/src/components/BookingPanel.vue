<template>
  <div class="panel">
    <p class="panel-title">Selected Seats</p>

    <div class="seats-list">
      <span v-for="seat in seats" :key="seat.id" class="seat-tag">
        {{ seat.row }}{{ seat.number }}
      </span>
    </div>

    <div class="price-row">
      <span>{{ seats.length }} seat(s) × ฿200</span>
      <strong>฿{{ seats.length * 200 }}</strong>
    </div>

    <p v-if="message" class="msg" :class="messageType">{{ message }}</p>

    <button
      @click="$emit('proceed')"
      :disabled="loading || !seats.length"
      class="btn-proceed"
    >
      {{ loading ? "Locking..." : "Proceed to Payment" }}
    </button>
  </div>
</template>

<script setup>
defineProps({
  seats: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  message: { type: String, default: "" },
  messageType: { type: String, default: "success" },
});
defineEmits(["proceed"]);
</script>

<style scoped>
.panel {
  margin-top: 28px;
  padding: 20px;
  background: #1a1a1a;
  border-radius: 12px;
  border: 1px solid #333;
}
.panel-title {
  font-size: 12px;
  color: #888;
  text-transform: uppercase;
  margin-bottom: 12px;
}
.seats-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
  min-height: 32px;
}
.seat-tag {
  background: #1565c0;
  color: #fff;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 13px;
}
.price-row {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #ccc;
  border-top: 1px solid #333;
  padding-top: 12px;
  margin-bottom: 16px;
}
.price-row strong {
  color: #fff;
  font-size: 16px;
}

.msg {
  font-size: 13px;
  margin-bottom: 12px;
}
.msg.success {
  color: #1db954;
}
.msg.error {
  color: #ff6b6b;
}

.btn-proceed {
  width: 100%;
  padding: 13px;
  background: #e50914;
  border: none;
  border-radius: 8px;
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: opacity 0.2s;
}
.btn-proceed:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
