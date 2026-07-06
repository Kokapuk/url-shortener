export const useAuthTokens = () => {
  const secure = !import.meta.dev;

  const accessToken = useCookie<string | null>('access_token', { sameSite: 'lax', secure });
  const refreshToken = useCookie<string | null>('refresh_token', { sameSite: 'lax', secure });

  return { accessToken, refreshToken };
};
