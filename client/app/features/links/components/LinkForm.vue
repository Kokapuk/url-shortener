<script setup lang="ts">
import type { CreateLinkDto } from '../types';

const { defaultLink } = defineProps<{ defaultLink?: Partial<CreateLinkDto> }>();
const emit = defineEmits<{ submit: [CreateLinkDto] }>();

const link = ref<CreateLinkDto>({
  slug: '',
  url: '',
  isActive: true,
  expiresAt: null,
  visitsLimit: null,
  ...defaultLink,
});
</script>

<template>
  <form @submit.prevent="emit('submit', link)" class="flex flex-col gap-6">
    <UFormField label="Slug" required>
      <UInput
        v-model.trim="link.slug"
        required
        type="text"
        name="slug"
        placeholder="xyz-123"
        class="w-full"
      />
    </UFormField>

    <UFormField label="Url" required>
      <UInput
        v-model.trim="link.url"
        required
        type="url"
        name="url"
        placeholder="https://example.com"
        class="w-full"
      />
    </UFormField>

    <UFormField label="Active">
      <USwitch v-model="link.isActive" name="isActive" />
    </UFormField>

    <UFormField label="Expires">
      <DateTimePicker v-model="link.expiresAt" class="w-full" />
    </UFormField>

    <UFormField label="Visits limit">
      <UInputNumber
        :model-value="link.visitsLimit"
        @update:model-value="
          (v) => (link.visitsLimit = typeof v === 'number' ? (v < 0 ? null : v) : null)
        "
        placeholder="Leave blank for unlimited visits"
        class="w-full"
      />
    </UFormField>

    <slot name="submit" />
  </form>
</template>
