<template>
  <div style="padding: 32px; max-width: 900px; margin: 0 auto">
    <h2 style="margin-bottom: 24px">Now Showing</h2>
    <div v-if="loading" style="color: #888">Loading...</div>
    <div
      v-else
      style="
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
        gap: 20px;
      "
    >
      <MovieCard v-for="movie in movies" :key="movie.id" :movie="movie" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { movieApi } from "../api/movies.js";
import MovieCard from "../components/MovieCard.vue";

const movies = ref([]);
const loading = ref(true);

onMounted(async () => {
  const res = await movieApi.getAll();
  movies.value = res.data;
  loading.value = false;
});
</script>
