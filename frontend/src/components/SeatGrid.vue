<template>
  <div>
    <!-- Legend -->
    <div class="legend">
      <span><span class="dot available"></span> Available</span>
      <span><span class="dot locked"></span> Locked</span>
      <span><span class="dot booked"></span> Booked</span>
      <span><span class="dot selected"></span> Selected</span>
    </div>

    <!-- Screen -->
    <div class="screen-wrap">
      <div class="screen"></div>
      <p class="screen-label">SCREEN</p>
    </div>

    <!-- Rows -->
    <div class="seat-grid">
      <div v-for="(rowSeats, row) in groupedByRow" :key="row" class="seat-row">
        <span class="row-label">{{ row }}</span>
        <div class="seats">
          <button
            v-for="seat in rowSeats"
            :key="seat.id"
            @click="$emit('toggle', seat)"
            :disabled="seat.status === 'BOOKED' || seat.status === 'LOCKED'"
            :class="[
              'seat',
              seat.status.toLowerCase(),
              { selected: isSelected(seat.id) },
            ]"
          >
            {{ seat.number }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  groupedByRow: { type: Object, required: true },
  isSelected: { type: Function, required: true },
});
defineEmits(["toggle"]);
</script>

<style scoped>
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 16px;
  font-size: 13px;
  color: #aaa;
}
.dot {
  display: inline-block;
  width: 12px;
  height: 12px;
  border-radius: 3px;
  margin-right: 4px;
  vertical-align: middle;
}
.dot.available {
  background: #2a2a2a;
  border: 1px solid #555;
}
.dot.locked {
  background: #5a4800;
}
.dot.booked {
  background: #4a1010;
}
.dot.selected {
  background: #1565c0;
}

.screen-wrap {
  margin-bottom: 28px;
}
.screen {
  background: #444;
  height: 6px;
  border-radius: 4px;
}
.screen-label {
  text-align: center;
  font-size: 11px;
  color: #666;
  margin-top: 6px;
}

.seat-grid {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
}

.seat-row {
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: center;
}
.row-label {
  width: 20px;
  text-align: center;
  color: #666;
  font-size: 13px;
  flex-shrink: 0;
}
.seats {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.seat {
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 6px;
  background: #2a2a2a;
  border: 1px solid #444;
  color: #fff;
  font-size: 12px;
  cursor: pointer;
  transition:
    background 0.15s,
    transform 0.1s;
}
.seat:hover:not(:disabled) {
  transform: scale(1.1);
}
.seat.locked {
  background: #5a4800;
  cursor: not-allowed;
}
.seat.booked {
  background: #4a1010;
  cursor: not-allowed;
}
.seat.selected {
  background: #1565c0;
  border-color: #64b5f6;
  outline: 2px solid #64b5f6;
}
.seat:disabled {
  opacity: 0.6;
}

@media (max-width: 480px) {
  .seat {
    width: 30px;
    height: 30px;
    font-size: 10px;
  }
  .seats {
    gap: 4px;
  }
}
</style>
