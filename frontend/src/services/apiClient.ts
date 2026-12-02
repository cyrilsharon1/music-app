import type { Account, Role } from '../features/auth/authTypes';
import type { ApiSongsResponse, Song } from '../features/music/musicTypes';

const API_ROOT = (import.meta.env.VITE_API_URL || 'http://localhost:7070/api').replace(/\/$/, '');
const API_ORIGIN = API_ROOT.replace(/\/api$/, '');

interface RequestOptions extends RequestInit {
  token?: string | null;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  if (options.token) headers.set('Authorization', `Bearer ${options.token}`);

  const response = await fetch(`${API_ROOT}${path}`, { ...options, headers });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || `Request failed (${response.status})`);
  return payload as T;
}

export const mediaUrl = (url: string) => (url.startsWith('http') ? url : `${API_ORIGIN}${url}`);

export const api = {
  register: (details: { name: string; email: string; password: string; role: Role }) =>
    request<{ message: string }>('/auth/register', { method: 'POST', body: JSON.stringify(details) }),
  login: (details: { email: string; password: string }) =>
    request<{ token: string; user: Account }>('/auth/login', { method: 'POST', body: JSON.stringify(details) }),
  updateProfile: (token: string, details: { name?: string; email?: string; password?: string }) =>
    request<{ user: Account }>('/user/profile', { method: 'PUT', token, body: JSON.stringify(details) }),
  songs: () => request<ApiSongsResponse>('/user/songs'),
  streams: (token: string) => request<ApiSongsResponse>('/user/songs/streams', { token }),
  stream: (token: string, id: string) =>
    request<{ audioUrl: string; streams: number }>(`/user/songs/${id}/stream`, { method: 'POST', token }),
  mySongs: (token: string) => request<ApiSongsResponse>('/musician/songs/my-songs', { token }),
  upload: (token: string, data: FormData) =>
    request<{ song: Song }>('/musician/songs', { method: 'POST', token, body: data }),
  editSong: (token: string, id: string, details: { title: string; album: string; genre: string }) =>
    request<{ song: Song }>(`/musician/songs/${id}`, { method: 'PUT', token, body: JSON.stringify(details) }),
  deleteMySong: (token: string, id: string) =>
    request<{ message: string }>(`/musician/songs/${id}`, { method: 'DELETE', token }),
  adminStats: (token: string) => request<{ musicCount: number; userCount: number; musicianCount: number; totalStreams: number }>('/admin/stats', { token }),
  adminUsers: (token: string) => request<{ users: Account[] }>('/admin/users', { token }),
  adminSongs: (token: string) => request<ApiSongsResponse>('/admin/songs', { token }),
  updateUser: (token: string, id: string, details: { role?: Role; status?: 'active' | 'suspended' }) =>
    request<{ user: Account }>(`/admin/users/${id}`, { method: 'PATCH', token, body: JSON.stringify(details) }),
  removeUser: (token: string, id: string) => request<{ message: string }>(`/admin/users/${id}`, { method: 'DELETE', token }),
  updateSongStatus: (token: string, id: string, status: 'active' | 'suspended') =>
    request<{ song: Song }>(`/admin/songs/${id}`, { method: 'PATCH', token, body: JSON.stringify({ status }) }),
  removeSong: (token: string, id: string) => request<{ message: string }>(`/admin/songs/${id}`, { method: 'DELETE', token }),
};
