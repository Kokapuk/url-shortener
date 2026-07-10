<script setup lang="ts">
import type { CreateLinkDto, Link } from '../types/index.js';
import LinkForm from './LinkForm.vue';

const emit = defineEmits<{ close: [true | undefined] }>();

const { $api } = useNuxtApp();

const isPending = ref(false);
const error = ref<string | null>(null);

const handleSubmit = async (link: CreateLinkDto) => {
  isPending.value = true;
  error.value = null;

  try {
    await $api<Link>('/links', {
      method: 'POST',
      body: { ...link, expiresAt: link.expiresAt?.toISOString() },
    });
    emit('close', true);
  } catch (err) {
    error.value = getErrorMessage(err);
    console.error(err);
  } finally {
    isPending.value = false;
  }
};
</script>

<template>
  <UModal title="Create link" class="w-md">
    <template #body>
      <LinkForm @submit="handleSubmit">
        <template #submit>
          <ErrorLabel v-if="error" :error="error" />
          <UButton type="submit" :loading="isPending">Create</UButton>
        </template>
      </LinkForm>
    </template>
  </UModal>
</template>
