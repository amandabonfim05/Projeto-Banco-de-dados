import api from './client'
import type { Idea, Connection, Tag, PagedResponse, GeneratedRoadmap, SavedRoadmap, User } from '../types'

export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post<{ user: User; token: string }>('/api/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post<{ user: User; token: string }>('/api/auth/login', data),

  me: () => api.get<{ user: User }>('/api/auth/me'),
}

export const ideasApi = {
  list: (params?: { search?: string; type?: string; tag?: string; page?: number; limit?: number }) =>
    api.get<PagedResponse>('/api/ideas', { params }),

  get: (id: string) => api.get<Idea>(`/api/ideas/${id}`),

  create: (data: { title: string; content: string; type?: string; sourceUrl?: string; tagIds?: string[] }) =>
    api.post<Idea>('/api/ideas', data),

  update: (id: string, data: Partial<{ title: string; content: string; type: string; sourceUrl: string; tagIds: string[] }>) =>
    api.patch<Idea>(`/api/ideas/${id}`, data),

  delete: (id: string) => api.delete(`/api/ideas/${id}`),

  getConnections: (id: string) => api.get<Connection[]>(`/api/ideas/${id}/connections`),
}

export const connectionsApi = {
  list: () => api.get<Connection[]>('/api/connections'),

  create: (data: { sourceIdeaId: string; targetIdeaId: string; type: string; description?: string }) =>
    api.post<Connection>('/api/connections', data),

  update: (id: string, data: { type?: string; description?: string }) =>
    api.patch<Connection>(`/api/connections/${id}`, data),

  delete: (id: string) => api.delete(`/api/connections/${id}`),
}

export const tagsApi = {
  list: (category?: string) => api.get<{ tags: Tag[]; grouped: Record<string, Tag[]> }>('/api/tags', { params: { category } }),
}

export const roadmapsApi = {
  generate: (startIdeaId: string, maxDepth = 10) =>
    api.get<GeneratedRoadmap>('/api/roadmaps/generate', { params: { startIdeaId, maxDepth } }),

  list: () => api.get<SavedRoadmap[]>('/api/roadmaps'),

  get: (id: string) => api.get<SavedRoadmap>(`/api/roadmaps/${id}`),

  save: (data: { title: string; description?: string; steps: { ideaId: string; stepOrder: number; note?: string }[] }) =>
    api.post<SavedRoadmap>('/api/roadmaps', data),

  delete: (id: string) => api.delete(`/api/roadmaps/${id}`),
}