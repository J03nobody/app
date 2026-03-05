import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('agora_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('agora_token');
      localStorage.removeItem('agora_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

export interface User {
  id: string;
  username: string;
  display_name: string;
  email?: string;
  bio?: string;
  location?: string;
  website?: string;
  avatar_color: string;
  created_at: string;
  followers_count: number;
  following_count: number;
  posts_count: number;
  language?: string;
  is_verified: number;
  is_following?: boolean;
  is_follower?: boolean;
}

export interface Post {
  id: string;
  user_id: string;
  content: string;
  reply_to_id?: string;
  repost_of_id?: string;
  created_at: string;
  likes_count: number;
  reposts_count: number;
  replies_count: number;
  author: Pick<User, 'id' | 'username' | 'display_name' | 'avatar_color' | 'is_verified'>;
  liked: boolean;
  reposted: boolean;
  reply_to?: { id: string; username: string } | null;
  repost_of?: (Post & { author: Pick<User, 'id' | 'username' | 'display_name' | 'avatar_color' | 'is_verified'> }) | null;
}

export interface Notification {
  id: string;
  user_id: string;
  type: 'like' | 'repost' | 'follow' | 'reply' | 'mention';
  actor_id: string;
  post_id?: string;
  created_at: string;
  is_read: number;
  actor_username: string;
  actor_display_name: string;
  actor_avatar_color: string;
  post_content?: string;
}
