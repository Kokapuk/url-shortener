<script setup lang="ts">
import LinkForm from '~/features/links/components/LinkForm.vue';
import type { Link, UpdateLinkDto } from '~/features/links/types';

const route = useRoute();
const slug = route.params.slug as string;
const { data: link, error: linkFetchError } = await useApi<Link>(`/links/${slug}`);

if (linkFetchError.value) {
  throw createError({
    statusCode: linkFetchError.value.statusCode || 500,
    statusMessage: linkFetchError.value.statusMessage,
    fatal: true,
  });
}

const { $api } = useNuxtApp();
const isPending = ref(false);
const error = ref<string | null>(null);
const toast = useToast();

const handleSubmit = async (updatedLink: UpdateLinkDto) => {
  isPending.value = true;
  error.value = null;

  try {
    await $api(`/links/${link.value?.id}`, {
      method: 'PATCH',
      body: {
        ...updatedLink,
        expiresAt: updatedLink.expiresAt ? updatedLink.expiresAt.toISOString() : null,
      },
    });
    toast.add({ title: 'Updated', icon: 'i-lucide-circle-check' });
  } catch (err) {
    error.value = getErrorMessage(err);
    console.error(err);
  } finally {
    isPending.value = false;
  }
};
</script>

<template>
  <UCard title="Edit link" variant="subtle" class="max-w-md w-full mx-auto">
    <LinkForm
      :default-link="{
        slug: link?.slug,
        url: link?.url,
        isActive: link?.isActive,
        expiresAt: link?.expiresAt ? new Date(link.expiresAt) : undefined,
        visitsLimit: link?.visitsLimit,
      }"
      @submit="handleSubmit"
    >
      <template #submit>
        <ErrorLabel v-if="error" :error="error" />
        <UButton type="submit" :loading="isPending">Save</UButton>
      </template>
    </LinkForm>
  </UCard>
</template>
