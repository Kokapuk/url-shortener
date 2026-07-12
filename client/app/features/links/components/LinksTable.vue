<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui';
import type { Link } from '../types';
import { getLinkStatus } from '../utils';
import Status from './Status.vue';

const NuxtLink = resolveComponent('NuxtLink');
const UButton = resolveComponent('UButton');

const { links, loading } = defineProps<{ links: Link[]; loading?: boolean }>();
const emit = defineEmits<{ delete: [Link] }>();

const toast = useToast();

const columns: TableColumn<Link>[] = [
  { accessorKey: 'slug', header: 'Slug' },
  {
    accessorKey: 'url',
    header: 'URL',
    cell: ({ row }) =>
      h(
        'a',
        {
          href: row.getValue('url'),
          target: '_blank',
          class: 'hover:underline text-info block w-fit truncate',
        },
        () => row.getValue('url'),
      ),
  },
  {
    accessorKey: 'createdAt',
    header: 'Created at',
    meta: { class: { td: 'w-0' } },
    cell: ({ row }) => formatDate(new Date(row.getValue('createdAt'))),
  },
  {
    accessorKey: 'expiresAt',
    header: 'Expires at',
    meta: { class: { td: 'w-0' } },
    cell: ({ row }) =>
      row.getValue('expiresAt') ? formatDate(new Date(row.getValue('expiresAt'))) : null,
  },
  {
    accessorKey: 'visitsLimit',
    header: 'Visits limit',
    meta: { class: { td: 'w-0' } },
    cell: ({ row }) => row.getValue('visitsLimit'),
  },
  {
    accessorKey: 'isActive',
    header: 'Status',
    meta: { class: { td: 'w-0' } },
    cell: ({ row }) =>
      h(Status, { status: getLinkStatus(row.original) }, () =>
        row.getValue('isActive') ? 'Active' : 'Inactive',
      ),
  },
  {
    id: 'settings',
    meta: { class: { td: 'w-0' } },
    cell: ({ row }) =>
      h(
        NuxtLink,
        { to: `/links/${row.getValue('slug')}` },
        { default: () => h(UButton, { variant: 'ghost', icon: 'i-lucide-settings' }) },
      ),
  },
  {
    id: 'copy',
    meta: { class: { td: 'w-0' } },
    cell: ({ row }) =>
      h(UButton, {
        variant: 'ghost',
        icon: 'i-lucide-copy',
        onClick: () => {
          const link = new URL(`/r/${row.getValue('slug')}`, window.location.origin).toString();
          navigator.clipboard.writeText(link);
          toast.add({ title: 'Copied!', icon: 'i-lucide-clipboard' });
        },
      }),
  },
  {
    id: 'delete',
    meta: { class: { td: 'w-0' } },
    cell: ({ row }) =>
      h(UButton, {
        variant: 'subtle',
        icon: 'i-lucide-trash',
        color: 'error',
        onClick: () => emit('delete', row.original),
      }),
  },
];
</script>

<template>
  <UTable
    sticky
    :data="links"
    :columns="columns"
    :ui="{ base: 'w-full', th: 'whitespace-nowrap', td: 'truncate' }"
    :loading="loading"
  />
</template>
