import { useAuth } from '~/features/auth/composables/useAuth';
import { useAuthTokens } from '~/features/auth/composables/useAuthToken';

export default defineNuxtRouteMiddleware(async (to) => {
  const { accessToken } = useAuthTokens();
  const { user, fetchUser } = useAuth();
  const isAuthenticated = !!accessToken.value;
  const guard: NonNullable<PageMeta['guard']> = to.meta.guard ?? 'authOnly';

  if (isAuthenticated && !user.value) {
    await fetchUser().catch((err) => console.log(err));
  }

  if (guard === 'authOnly' && !isAuthenticated) {
    return navigateTo({ path: '/sign-in', query: { redirect: to.fullPath } }, { replace: true });
  }

  if (guard === 'guestOnly' && isAuthenticated) {
    return navigateTo('/links', { replace: true });
  }
});
