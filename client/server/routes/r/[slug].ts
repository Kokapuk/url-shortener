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

  try {
    const newHeaders = new Headers();
    const userAgent = headers['user-agent'];
    const referer = headers['referer'];
    const acceptLanguage = headers['accept-language'];
    userAgent && newHeaders.set('user-agent', userAgent);
    referer && newHeaders.set('referer', referer);
    acceptLanguage && newHeaders.set('accept-language', acceptLanguage);

    const target = await $fetch<AnonymousLink>(`/links/${slug}`, {
      baseURL: config.public.apiURL,
      headers: newHeaders,
    });

    return sendRedirect(event, target.url, 302);
  } catch (err) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Slug not found',
    });
  }
});
