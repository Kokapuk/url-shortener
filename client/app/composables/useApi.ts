import type { UseFetchOptions } from '#app';

export function useApi<T>(url: string | (() => string), options?: UseFetchOptions<T>) {
  return useFetch(url, { $fetch: useNuxtApp().$api as typeof $fetch, ...options });
}
