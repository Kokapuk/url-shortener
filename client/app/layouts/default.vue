<script setup lang="ts"></script>

<template>
  <div class="h-screen flex flex-col">
    <Header class="mb-10 shrink-0" />

    <div class="max-w-4xl w-full min-h-0 h-full mx-auto mb-5 relative flex flex-col">
      <slot />
    </div>
  </div>
</template>
