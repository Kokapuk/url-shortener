import type { NitroFetchOptions, NitroFetchRequest } from 'nitropack';
import { FetchError } from 'ofetch';
import { useAuth } from '~/features/auth/composables/useAuth';
import { useAuthTokens } from '~/features/auth/composables/useAuthToken';
import type { TokensResponse } from '~/features/auth/types';

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig();
  const { accessToken, refreshToken } = useAuthTokens();
  const { updateSession, clearSession } = useAuth();

  let refreshPromise: Promise<string | null> | null = null;

  const rawApi = $fetch.create({
    baseURL: config.public.apiURL,

    onRequest({ options }) {
      if (accessToken.value && !options._isRetry) {
        options.headers.set('Authorization', `Bearer ${accessToken.value}`);
      }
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
      return tokens.accessToken;
    } catch {
      clearSession();
      await nuxtApp.runWithContext(() => navigateTo('/sign-in'));
      return null;
    }
  };

  const api = async <T>(
    request: NitroFetchRequest,
    options?: NitroFetchOptions<NitroFetchRequest>,
  ) => {
    try {
      return await rawApi<T>(request, options);
    } catch (error) {
      if (!(error instanceof FetchError) || error.status !== 401 || options?._isRetry) {
        throw error;
      }

      refreshPromise ??= refreshTokens().finally(() => {
        refreshPromise = null;
      });
      const newAccessToken = await refreshPromise;

      if (!newAccessToken) {
        throw error;
      }

      const headers = new Headers(options?.headers);
      headers.set('Authorization', `Bearer ${newAccessToken}`);

      return await rawApi<T>(request, {
        ...options,
        headers,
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
