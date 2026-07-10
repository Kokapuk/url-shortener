<script setup lang="ts">
import type { LinkStatus } from '../utils';

const { status } = defineProps<{ status: LinkStatus }>();

const display = computed<{ label: string; color: string }>(() => {
  switch (status) {
    case 'active':
      return { label: 'Active', color: 'success' };
    case 'inactive':
      return { label: 'Inactive', color: 'error' };
    case 'expired-visits-limit-reached':
      return { label: 'Expired & visits limit reach', color: 'warning' };
    case 'expired':
      return { label: 'Expired', color: 'warning' };
    case 'visits-limit-reached':
      return { label: 'Visits limit reached', color: 'warning' };
  }
});
</script>

<template>
  <UBadge :color="display.color as any" variant="subtle">{{ display.label }}</UBadge>
</template>
