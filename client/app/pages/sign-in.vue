<script setup lang="ts">
import AuthForm from '~/features/auth/components/AuthForm.vue';

definePageMeta({ layout: 'auth', guard: 'guestOnly' });
</script>

<template>
  <AuthForm auth-method="signIn" />
</template>
