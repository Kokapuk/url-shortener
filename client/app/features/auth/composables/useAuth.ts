import type { AuthResponse, TokensResponse, User } from '~/features/auth/types';

export interface Credentials {
  username: string;
  password: string;
}

export const useAuth = () => {
  const { $api } = useNuxtApp();

  const secure = !import.meta.dev;
  const accessToken = useCookie<string | null>('access_token', { sameSite: 'lax', secure });
  const refreshToken = useCookie<string | null>('refresh_token', { sameSite: 'lax', secure });

  const user = useState<User | null>('auth:user', () => null);

  const updateSession = (data: TokensResponse) => {
    accessToken.value = data.accessToken;
    refreshToken.value = data.refreshToken;
  };

  const setSession = (data: AuthResponse) => {
    accessToken.value = data.accessToken;
    refreshToken.value = data.refreshToken;
    user.value = data.user;
  };

  const clearSession = () => {
    accessToken.value = null;
    refreshToken.value = null;
    user.value = null;
  };

  const auth = async (credentials: Credentials, endpoint: 'sign-up' | 'sign-in') => {
    const data = await $api<AuthResponse>(`/auth/${endpoint}`, {
      method: 'POST',
      body: credentials,
    });
    setSession(data);

    const redirect = useRoute().query.redirect;
    await navigateTo(typeof redirect === 'string' ? redirect : '/links');

    return data;
  };

  const signUp = (credentials: Credentials) => auth(credentials, 'sign-up');
  const signIn = (credentials: Credentials) => auth(credentials, 'sign-in');

  const signOut = async () => {
    try {
      await $api('/auth/sign-out', { method: 'POST' });
    } finally {
      clearSession();
      await navigateTo('/sign-in');
    }
  };

  const fetchUser = async () => {
    user.value = await $api<User>('/auth/self');
    return user.value;
  };

  return {
    user,
    accessToken,
    refreshToken,
    signUp,
    signIn,
    signOut,
    updateSession,
    setSession,
    clearSession,
    fetchUser,
  };
};
