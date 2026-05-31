export type IdeaType = 'conceito' | 'exemplo' | 'definicao'
export type ConnectionType = 'depende_de' | 'explica' | 'exemplo_de' | 'contradiz' | 'complementa'
export type TagCategory = 'grande_area' | 'area_especifica' | 'dificuldade'
export type DifficultyLevel = 'iniciante' | 'intermediario' | 'avancado'

export interface Tag {
  id: string
  name: string
  category: TagCategory
  difficulty?: DifficultyLevel
}

export interface Idea {
  id: string
  title: string
  content: string
  type: IdeaType
  sourceUrl?: string
  tags: Tag[]
  createdAt: string
  updatedAt: string
}

export interface IdeaSummary {
  id: string
  title: string
  type: IdeaType
}

export interface Connection {
  id: string
  type: ConnectionType
  description?: string
  source: { id: string; title: string; type: string }
  target: { id: string; title: string; type: string }
  createdAt: string
}

export interface User {
  id: string
  name: string
  email: string
  createdAt: string
}

export interface PagedResponse {
  ideas: Idea[]
  total: number
  page: number
  limit: number
  pages: number
}

export interface RoadmapEntry {
  step: number
  idea: Idea
}

export interface GeneratedRoadmap {
  start: IdeaSummary
  totalSteps: number
  roadmap: RoadmapEntry[]
}

export interface SavedRoadmap {
  id: string
  title: string
  description?: string
  stepCount?: number
  steps?: { stepOrder: number; note?: string; idea: IdeaSummary }[]
  createdAt: string
}
