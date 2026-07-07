import { type AnonymousLink } from '~/features/links/types';

export default defineEventHandler(async (event) => {
  const headers = getRequestHeaders(event);

  if (
    headers['sec-purpose']?.includes('prefetch') ||
    headers['sec-purpose']?.includes('prerender')
  ) {
    setResponseStatus(event, 204);
    return null;
  }

  const slug = getRouterParam(event, 'slug');
  const config = useRuntimeConfig(event);

  try {
    const target = await $fetch<AnonymousLink>(`/links/${slug}`, { baseURL: config.public.apiURL });

    return sendRedirect(event, target.url, 302);
  } catch (err) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Slug not found',
    });
  }
});
