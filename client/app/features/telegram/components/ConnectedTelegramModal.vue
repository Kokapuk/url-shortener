<script setup lang="ts">
import { useAuth } from '~/features/auth/composables/useAuth';

const emit = defineEmits<{ close: [] }>();

const { user, fetchUser } = useAuth();

const { $api } = useNuxtApp();
const isDisconnecting = ref(false);

const disconnectTelegram = async () => {
  isDisconnecting.value = true;

  try {
    await $api('/telegram/disconnect', { method: 'DELETE' });
    await fetchUser();

    emit('close');
  } catch (err) {
    console.error(err);
  } finally {
    isDisconnecting.value = false;
  }
};
</script>

<template>
  <UModal title="Telegram" class="w-md" :ui="{ footer: 'justify-end' }">
    <template #body>
      <p>
        Connected telegram account:
        <StyledLink :to="`https://t.me/${user?.telegramAccount?.username}`" target="_blank">
          @{{ user?.telegramAccount?.username }}
        </StyledLink>
      </p>
    </template>

    <template #footer>
      <UButton @click="disconnectTelegram" :loading="isDisconnecting" color="error">
        Disconnect
      </UButton>
    </template>
  </UModal>
</template>
