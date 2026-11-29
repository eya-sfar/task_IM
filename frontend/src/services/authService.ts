
import api from "./api";

export interface AuthUser {
  id: number;
  full_name: string;
  email: string;
  department_id: number;
  role: string;
}

interface LoginResponse {
  access_token: string;
  user: AuthUser;
}

export const authService = {
  async login(email: string, password: string): Promise<AuthUser> {
    const response = await api.post<LoginResponse>("/auth/login", {
      email,
      password,
    });

    const { access_token, user } = response.data;

    sessionStorage.setItem("access_token", access_token);

    return user;
  },

  async getCurrentUser(): Promise<AuthUser> {
    const response = await api.get<AuthUser>("/auth/me");
    return response.data;
  },

  logout(): void {
    sessionStorage.removeItem("access_token");
  },

  isAuthenticated(): boolean {
    return Boolean(sessionStorage.getItem("access_token"));
  },
};
