<script setup lang="ts">
import { useAuth } from '~/features/auth/composables/useAuth';

const config = useRuntimeConfig();

const { user } = useAuth();
const { data, pending } = useApi<{ code: string; expiresAt: string }>('/telegram/code');
const telegramBotUsername = config.public.telegramBotUsername;
const command = computed(() =>
  user.value && data.value ? `/start ${user.value?.username} ${data.value?.code}` : null,
);

const toast = useToast();

const copyCode = () => {
  if (!command.value) {
    return;
  }

  navigator.clipboard.writeText(command.value);
  toast.add({ title: 'Copied!', icon: 'i-lucide-clipboard' });
};
</script>

<template>
  <UModal title="Connect telegram" class="w-md">
    <template v-if="pending" #body>
      <UProgress animation="carousel" />
    </template>

    <template v-else-if="data && command" #body>
      <UFormField label="Command" class="mb-2">
        <UInput :default-value="command" readonly :ui="{ trailing: 'pe-1' }" class="w-full">
          <template #trailing>
            <UButton
              variant="link"
              size="sm"
              icon="i-lucide-copy"
              aria-label="Copy code"
              @click="copyCode()"
            />
          </template>
        </UInput>
      </UFormField>

      <p class="text-sm text-neutral-400 mb-2">
        Copy this command and send it to our telegram bot to link accounts and receive visit
        notifications there:
        <StyledLink :to="`https://t.me/${telegramBotUsername}`" target="_blank">
          @{{ telegramBotUsername }}
        </StyledLink>
      </p>

      <p class="text-xs text-neutral-400">
        Code expires at {{ new Date(data.expiresAt).toLocaleTimeString() }}
        <br />
        Refresh page after successful connection
      </p>
    </template>
  </UModal>
</template>
