<script setup lang="ts">
import CreateLinkModal from '~/features/links/components/CreateLinkModal.vue';
import LinksTable from '~/features/links/components/LinksTable.vue';

definePageMeta({ guard: 'authOnly' });

const overlay = useOverlay();
const modal = overlay.create(CreateLinkModal);
</script>

<template>
  <div class="flex items-center justify-between shrink-0 mb-5">
    <h2 class="font-medium text-lg">Your links</h2>
    <UButton icon="i-lucide-plus" @click="void modal.open()">New</UButton>
  </div>

  <LinksTable class="h-full" />
</template>
