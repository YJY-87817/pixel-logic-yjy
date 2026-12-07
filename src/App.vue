<script setup lang="ts">
import { RouterView } from 'vue-router'
import AchievementToasts from '@/components/AchievementToasts.vue'
</script>

<template>
  <!-- Keyed by path so moving to another puzzle starts a fresh game state. -->
  <RouterView :key="$route.fullPath" />
  <AchievementToasts />
</template>
