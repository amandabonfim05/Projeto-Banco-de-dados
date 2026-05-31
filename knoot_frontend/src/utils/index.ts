import type { IdeaType, ConnectionType } from '../types'

export const IDEA_TYPE_LABELS: Record<IdeaType, string> = {
  conceito: 'Conceito',
  exemplo: 'Exemplo',
  definicao: 'Definição',
}

export const IDEA_TYPE_COLORS: Record<IdeaType, string> = {
  conceito: 'bg-edge/20 text-edge border-edge/30',
  exemplo: 'bg-node/20 text-node border-node/30',
  definicao: 'bg-coral/20 text-coral border-coral/30',
}

export const CONNECTION_TYPE_LABELS: Record<ConnectionType, string> = {
  depende_de: 'Depende de',
  explica: 'Explica',
  exemplo_de: 'Exemplo de',
  contradiz: 'Contradiz',
  complementa: 'Complementa',
}

export const CONNECTION_TYPE_COLORS: Record<ConnectionType, string> = {
  depende_de: '#FF6B4A',
  explica: '#4A9EFF',
  exemplo_de: '#C8F135',
  contradiz: '#FF4A6B',
  complementa: '#9B59B6',
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(iso))
}

export function truncate(text: string, max = 120) {
  return text.length > max ? text.slice(0, max) + '…' : text
}

export function getErrorMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'response' in err) {
    const res = (err as any).response
    return res?.data?.error || res?.data?.message || 'Erro inesperado.'
  }
  return 'Erro de conexão.'
}
