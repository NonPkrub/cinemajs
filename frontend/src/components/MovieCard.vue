<template>
  <div
    style="
      background: #1a1a1a;
      border-radius: 12px;
      border: 1px solid #333;
      overflow: hidden;
    "
  >
    <img
      v-if="movie.posterUrl"
      :src="movie.posterUrl"
      :alt="movie.title"
      style="width: 100%; height: 200px; object-fit: cover; display: block"
    />
    <div style="padding: 20px">
      <h3 style="margin-bottom: 6px">{{ movie.title }}</h3>
      <p style="color: #888; font-size: 13px; margin-bottom: 16px">
        {{ movie.description }}
      </p>
      <router-link
        v-for="st in movie.showtimes"
        :key="st.id"
        :to="`/showtime/${st.id}`"
        style="
          display: block;
          padding: 8px 12px;
          background: #2a2a2a;
          border-radius: 8px;
          color: #fff;
          text-decoration: none;
          font-size: 13px;
          border: 1px solid #444;
          margin-bottom: 8px;
        "
      >
        🕐 {{ formatTime(st.startTime) }}
      </router-link>
    </div>
  </div>
</template>

<script setup>
defineProps({ movie: { type: Object, required: true } });

function formatTime(iso) {
  return new Date(iso).toLocaleString("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
</script>
