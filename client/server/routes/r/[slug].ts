import { isbot } from 'isbot';
import { type AnonymousLink } from '~/features/links/types';

export default defineEventHandler(async (event) => {
  const headers = getRequestHeaders(event);

  if (
    headers['sec-purpose']?.includes('prefetch') ||
    headers['sec-purpose']?.includes('prerender') ||
    isbot(headers['user-agent'])
  ) {
    setResponseStatus(event, 204);
    return null;
  }

  const slug = getRouterParam(event, 'slug');
  const config = useRuntimeConfig(event);

  const clientIp =
    headers['x-vercel-forwarded-for'] ?? headers['x-forwarded-for']?.split(',')[0]?.trim();

  try {
    const target = await $fetch<AnonymousLink>(`/links/${slug}`, {
      baseURL: config.public.apiURL,
      headers: {
        'user-agent': headers['user-agent'] ?? '',
        referer: headers['referer'] ?? '',
        'accept-language': headers['accept-language'] ?? '',
        'x-client-ip': clientIp ?? '',
      },
    });

    return sendRedirect(event, target.url, 302);
  } catch {
    throw createError({
      statusCode: 404,
      statusMessage: 'Slug not found',
    });
  }
});
