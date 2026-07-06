<script setup lang="ts">
import type { AnonymousLink } from '../types';

const { defaultLink } = defineProps<{ defaultLink?: Partial<AnonymousLink> }>();
const emit = defineEmits<{ submit: [AnonymousLink] }>();

const link = ref<AnonymousLink>({ slug: '', url: '', isActive: true, ...defaultLink });
</script>

<template>
  <form @submit.prevent="emit('submit', link)" class="flex flex-col gap-6">
    <UFormField label="Slug">
      <UInput
        v-model.trim="link.slug"
        required
        type="text"
        name="slug"
        placeholder="xyz-123"
        class="w-full"
      />
    </UFormField>

    <UFormField label="Url">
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

    <slot name="submit" />
  </form>
</template>
