<template>
  <UApp>
    <NuxtLoadingIndicator
      :throttle="0"
      :style="{ backgroundImage: 'none', backgroundColor: 'var(--ui-primary)' }"
    />

    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
