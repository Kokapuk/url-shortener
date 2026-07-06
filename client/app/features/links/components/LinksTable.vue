<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui';
import type { Link } from '../types';

const NuxtLink = resolveComponent('NuxtLink');
const UButton = resolveComponent('UButton');
const UBadge = resolveComponent('UBadge');

const { data: links } = await useApi<Link[]>('/links', { query: { limit: 15, skip: 0 } });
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
    cell: ({ row }) => {
      return new Date(row.getValue('createdAt')).toLocaleString('en-US', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
    },
  },
  {
    accessorKey: 'isActive',
    header: 'Status',
    meta: { class: { td: 'w-0' } },
    cell: ({ row }) =>
      h(UBadge, { color: row.getValue('isActive') ? 'success' : 'error', variant: 'subtle' }, () =>
        row.getValue('isActive') ? 'Active' : 'Inactive',
      ),
  },
  {
    id: 'edit',
    meta: { class: { td: 'w-0' } },
    cell: ({ row }) =>
      h(
        NuxtLink,
        { to: `/links/${row.getValue('slug')}` },
        { default: () => h(UButton, { variant: 'ghost', icon: 'i-lucide-edit' }) },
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
];
</script>

<template>
  <UTable sticky virtualize :data="links" :columns="columns" :ui="{ base: 'table-fixed' }" />
</template>
