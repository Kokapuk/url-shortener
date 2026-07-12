<script setup lang="ts">
const { title = 'Hold on!', message } = defineProps<{ title?: string; message: string }>();
const emit = defineEmits<{ close: [true | undefined] }>();
</script>

<template>
  <UModal :title="title" class="w-md" :ui="{ footer: 'justify-end' }">
    <template #body>
      <p>{{ message }}</p>
    </template>

    <template #footer>
      <UButton @click="emit('close', true)" color="neutral" variant="subtle">Yes</UButton>
      <UButton @click="emit('close', undefined)">No</UButton>
    </template>
  </UModal>
</template>
