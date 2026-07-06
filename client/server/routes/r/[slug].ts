import { type AnonymousLink } from '~/features/links/types';

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug');
  const config = useRuntimeConfig(event);

  const target = await $fetch<AnonymousLink>(`/links/${slug}`, { baseURL: config.public.apiURL });

  if (!target) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Slug not found',
    });
  }

  return sendRedirect(event, target.url, 302);
});
