<script setup lang="ts">
import { useRouteQuery } from '@vueuse/router';
import CreateLinkModal from '~/features/links/components/CreateLinkModal.vue';
import LinksTable from '~/features/links/components/LinksTable.vue';
import type { Link } from '~/features/links/types';
import type { PaginatableResponse } from '~/types/response';
import ConfirmModal from '~/ui/ConfirmModal.vue';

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

const isDeletingLink = ref(false);
const { $api } = useNuxtApp();

const deleteLink = async (link: Link) => {
  const confirmDeleteModal = overlay.create(ConfirmModal, {
    props: { message: `Are you sure you want to delete link ${link.slug}` },
  });
  const shouldProceed = await confirmDeleteModal.open();

  console.log(shouldProceed);

  if (!shouldProceed) {
    return;
  }

  isDeletingLink.value = true;

  try {
    await $api(`/links/${link.id}`, { method: 'DELETE' });
    refresh();
  } catch (err) {
    console.error(err);
  } finally {
    isDeletingLink.value = false;
  }
};
</script>

<template>
  <div class="flex items-center justify-between shrink-0 mb-5">
    <h2 class="font-medium text-lg">Your links ({{ data?.total }})</h2>
    <UButton icon="i-lucide-plus" @click="createLink">New</UButton>
  </div>

  <LinksTable
    :links="data?.data ?? []"
    :loading="pending || isDeletingLink"
    @delete="deleteLink"
    class="h-full mb-5"
  />

  <UPagination
    v-model:page="page"
    :items-per-page="PER_PAGE"
    :total="data?.total ?? 0"
    class="mx-auto"
  />
</template>
