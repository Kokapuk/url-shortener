<script setup lang="ts">
import { useRouteQuery } from '@vueuse/router';
import EditLink from '~/features/links/components/EditLink.vue';
import VisitsTable from '~/features/links/components/VisitsTable.vue';
import type { Visit } from '~/features/links/types';
import type { PaginatableResponse } from '~/types/response';

const PER_PAGE = 15;
const page = useRouteQuery('page', 1, { transform: Number });
const query = computed(() => ({
  limit: PER_PAGE,
  skip: (page.value - 1) * PER_PAGE,
}));
const route = useRoute();
const slug = route.params.slug as string;
const { data, pending, refresh } = await useApi<PaginatableResponse<Visit>>(
  `/links/${slug}/visits`,
  {
    query,
  },
);
</script>

<template>
  <div class="overflow-auto">
    <EditLink class="mx-auto mb-15" />

    <USeparator label="Visits" class="mb-5" />

    <VisitsTable :visits="data?.data ?? []" :loading="pending" class="h-fit mb-5" />

    <UPagination
      v-model:page="page"
      :items-per-page="PER_PAGE"
      :total="data?.total ?? 0"
      class="w-fit mx-auto"
    />
  </div>
</template>
