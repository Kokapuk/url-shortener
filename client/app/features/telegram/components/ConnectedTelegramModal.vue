<script setup lang="ts">
import { useAuth } from '~/features/auth/composables/useAuth';

const { user } = useAuth();
</script>

<template>
  <UModal title="Telegram" class="w-md">
    <template #body>
      <p>
        Connected telegram account:
        <StyledLink :to="`https://t.me/${user?.telegramAccount?.username}`" target="_blank">
          @{{ user?.telegramAccount?.username }}
        </StyledLink>
      </p>
    </template>
  </UModal>
</template>
