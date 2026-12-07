<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'

defineProps<{ title: string; to: RouteLocationRaw; linkText: string }>()
</script>

<template>
  <div class="message-page">
    <h1>{{ title }}</h1>
    <p><slot /></p>
    <RouterLink class="btn btn-primary" :to="to">{{ linkText }}</RouterLink>
  </div>
</template>

<style scoped>
.message-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  max-width: 480px;
  margin: 3rem auto;
  padding: 0 1rem;
  text-align: center;
}

h1 {
  margin: 0;
  font-size: 1.3rem;
}
</style>
