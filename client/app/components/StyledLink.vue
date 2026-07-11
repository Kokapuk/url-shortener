<script setup lang="ts">
import type { ClassValue } from 'vue';

const {
  to,
  target,
  class: className,
} = defineProps<{
  to: string;
  target?: '_blank' | '_parent' | '_self' | '_top';
  class?: ClassValue;
}>();
</script>

<template>
  <NuxtLink :to="to" :target="target" :class="['text-info hover:underline', className]">
    <slot />
  </NuxtLink>
</template>
