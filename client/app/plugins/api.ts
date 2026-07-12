import type { NitroFetchOptions, NitroFetchRequest } from 'nitropack';
import { FetchError } from 'ofetch';
import { useAuth } from '~/features/auth/composables/useAuth';
import type { TokensResponse } from '~/features/auth/types';

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig();
  const { accessToken, refreshToken, updateSession, clearSession } = useAuth();

  let refreshPromise: Promise<void> | null = null;

  const rawApi = $fetch.create({
    baseURL: config.public.apiURL,

    onRequest({ options }) {
      options.headers.set('Authorization', `Bearer ${accessToken.value}`);
    },
  });

  const refreshTokens = async () => {
    try {
      const tokens = await $fetch<TokensResponse>('/auth/refresh', {
        baseURL: config.public.apiURL,
        method: 'POST',
        body: { refreshToken: refreshToken.value },
      });

      updateSession(tokens);
    } catch (err) {
      clearSession();
      await nuxtApp.runWithContext(() => navigateTo('/sign-in'));
      throw err;
    }
  };

  const api = async <T>(
    request: NitroFetchRequest,
    options?: NitroFetchOptions<NitroFetchRequest>,
  ) => {
    if (refreshPromise) {
      await refreshPromise;
    }

    try {
      return await rawApi<T>(request, options);
    } catch (err) {
      if (!(err instanceof FetchError) || err.status !== 401 || options?._isRetry) {
        throw err;
      }

      refreshPromise ??= refreshTokens().finally(() => {
        refreshPromise = null;
      });

      await refreshPromise;

      return await rawApi<T>(request, {
        ...options,
        _isRetry: true,
      });
    }
  };

  return {
    provide: {
      api,
    },
  };
});
