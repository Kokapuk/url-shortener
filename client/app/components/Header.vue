<script setup lang="ts">
import UserMenu from '~/features/auth/components/UserMenu.vue';
</script>

<template>
  <UHeader>
    <template #left>
      <NuxtLink to="/links">
        <h1 class="font-bold text-xl">URL Shortener</h1>
      </NuxtLink>
    </template>

    <template #right>
      <UserMenu />
    </template>
  </UHeader>
</template>
