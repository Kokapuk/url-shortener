<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui';
import type { Visit } from '../types';

const { visits, loading } = defineProps<{ visits: Visit[]; loading?: boolean }>();

const columns: TableColumn<Visit>[] = [
  { accessorKey: 'ipAddress', header: 'IP address' },
  { accessorKey: 'userAgent', header: 'User agent' },
  { accessorKey: 'referrer', header: 'referrer' },
  { accessorKey: 'language', header: 'language' },
  {
    accessorKey: 'visitedAt',
    header: 'Visited at',
    meta: { class: { td: 'w-0' } },
    cell: ({ row }) => formatDate(new Date(row.getValue('visitedAt'))),
  },
];
</script>

<template>
  <UTable
    sticky
    :data="visits"
    :columns="columns"
    :ui="{ td: 'truncate', th: 'whitespace-nowrap' }"
    :loading="loading"
  />
</template>
