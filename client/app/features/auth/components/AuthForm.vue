<script setup lang="ts">
import { type Credentials, useAuth } from '~/features/auth/composables/useAuth';
import { getErrorMessage } from '~/utils/error';

const { authMethod } = defineProps<{ authMethod: 'signUp' | 'signIn' }>();

const credentials = reactive<Credentials>({
  username: '',
  password: '',
});
const exposePassword = ref(false);
const isPending = ref(false);
const error = ref<string | null>(null);
const { signUp, signIn } = useAuth();

const action = computed(
  () =>
    ({
      signUp: 'Sign Up',
      signIn: 'Sign In',
    })[authMethod],
);
const alternativeAction = computed(
  () =>
    ({
      signUp: { label: 'Already have an account?', link: '/sign-in' },
      signIn: { label: "Don't have an account yet?", link: '/sign-up' },
    })[authMethod],
);

const handleSubmit = async () => {
  isPending.value = true;
  error.value = null;

  try {
    switch (authMethod) {
      case 'signUp':
        await signUp(credentials);
        break;
      case 'signIn':
        await signIn(credentials);
        break;
    }
  } catch (err) {
    error.value = getErrorMessage(err);
    console.error(err);
  } finally {
    isPending.value = false;
  }
};
</script>

<template>
  <UCard
    as="form"
    @submit.prevent="handleSubmit"
    :title="action"
    variant="subtle"
    class="max-w-sm w-full"
    :ui="{ header: 'flex gap-3 items-center', body: 'flex flex-col gap-6' }"
  >
    <template #header>
      <UIcon name="i-lucide-lock" class="size-[1.2em]" />
      <h1 class="font-bold text-lg">{{ action }}</h1>
    </template>

    <UFormField label="Username">
      <UInput
        v-model.trim="credentials.username"
        required
        autofocus
        type="text"
        name="username"
        class="w-full"
      />
    </UFormField>

    <UFormField label="Password">
      <UInput
        v-model="credentials.password"
        required
        :type="exposePassword ? 'text' : 'password'"
        name="password"
        class="w-full"
      >
        <template #trailing>
          <UButton
            @click="void (exposePassword = !exposePassword)"
            color="neutral"
            variant="link"
            size="sm"
            :icon="exposePassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
            aria-label="Toggle password exposed"
          />
        </template>
      </UInput>
    </UFormField>

    <UButton type="submit" :loading="isPending">{{ action }}</UButton>

    <ErrorLabel v-if="error" :error="error" />

    <NuxtLink :to="alternativeAction.link" class="w-fit">
      <UButton variant="link" color="secondary">{{ alternativeAction.label }}</UButton>
    </NuxtLink>
  </UCard>
</template>
