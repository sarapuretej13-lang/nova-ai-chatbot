import api from './api';

export interface User {
  id: string;
  username: string;
  email: string;
  preferences: {
    chatbotName: string;
    theme: 'light' | 'dark';
    chatCategory: 'casual' | 'professional' | 'creative';
  };
}

export interface AuthResponse {
  token: string;
  user: User;
}

export const authService = {
  async register(username: string, email: string, password: string): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/register', {
      username,
      email,
      password,
    });
    return data;
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/login', { email, password });
    return data;
  },

  async getMe(): Promise<{ user: User }> {
    const { data } = await api.get<{ user: User }>('/auth/me');
    return data;
  },

  async updatePreferences(preferences: Partial<User['preferences']>): Promise<{ preferences: User['preferences'] }> {
    const { data } = await api.patch<{ preferences: User['preferences'] }>('/auth/preferences', preferences);
    return data;
  },
};
