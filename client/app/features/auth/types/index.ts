export interface User {
  id: string;
  username: string;
}

export interface TokensResponse {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse extends TokensResponse {
  user: User;
}
