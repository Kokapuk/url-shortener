<script setup lang="ts">
import CreateLinkModal from '~/features/links/components/CreateLinkModal.vue';
import LinksTable from '~/features/links/components/LinksTable.vue';
import type { Link } from '~/features/links/types';
import type { PaginatableResponse } from '~/types/response';
import { useRouteQuery } from '@vueuse/router';

definePageMeta({ guard: 'authOnly' });

const PER_PAGE = 15;
const page = useRouteQuery('page', 1, { transform: Number });
const query = computed(() => ({
  limit: PER_PAGE,
  skip: (page.value - 1) * PER_PAGE,
}));
const { data, pending, refresh } = await useApi<PaginatableResponse<Link>>('/links', {
  query,
});

const overlay = useOverlay();
const createLinkModal = overlay.create(CreateLinkModal);

const createLink = async () => {
  const created = await createLinkModal.open();

  if (created) {
    refresh();
  }
};
</script>

<template>
  <div class="flex items-center justify-between shrink-0 mb-5">
    <h2 class="font-medium text-lg">Your links ({{ data?.total }})</h2>
    <UButton icon="i-lucide-plus" @click="createLink()">New</UButton>
  </div>

  <LinksTable :links="data?.data ?? []" :loading="pending" class="h-full mb-5" />

  <UPagination
    v-model:page="page"
    :items-per-page="PER_PAGE"
    :total="data?.total ?? 0"
    class="mx-auto"
  />
</template>
