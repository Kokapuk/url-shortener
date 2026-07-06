<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui';
import { useAuth } from '~/features/auth/composables/useAuth';

const { user, signOut } = useAuth();
const isSigningOut = ref(false);

const items = ref<DropdownMenuItem[][]>([
  [
    {
      label: 'Logout',
      icon: 'i-lucide-log-out',
      color: 'error',
      onSelect: async () => {
        isSigningOut.value = true;
        await signOut();
        isSigningOut.value = false;
      },
    },
  ],
]);
</script>

<template>
  <UDropdownMenu :items="items">
    <button :disabled="isSigningOut" title="User menu" aria-label="Open user menu">
      <UAvatar color="primary" :alt="user?.username.toUpperCase()" />
    </button>
  </UDropdownMenu>
</template>
