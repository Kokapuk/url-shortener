<script setup lang="ts">
const { error } = defineProps<{ error: string }>();
</script>

<template>
  <p class="text-error">{{ error }}</p>
</template>
