export interface TelegramAccount {
  id: string;
  username: string;
}

export interface User {
  id: string;
  username: string;
  telegramAccount: TelegramAccount | null;
}

export interface TokensResponse {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse extends TokensResponse {
  user: User;
}
