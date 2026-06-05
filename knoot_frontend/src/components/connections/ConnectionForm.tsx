import { useEffect, useState } from 'react'
import { ideasApi } from '../../api/services'
import type { ConnectionType, Idea } from '../../types'
import { CONNECTION_TYPE_LABELS } from '../../utils'
import toast from 'react-hot-toast'

interface Props {
  currentIdeaId?: string
  onSubmit: (data: { sourceIdeaId: string; targetIdeaId: string; type: ConnectionType; description?: string }) => Promise<void>
  loading?: boolean
}

const CONN_TYPES: ConnectionType[] = ['depende_de', 'explica', 'exemplo_de', 'contradiz', 'complementa']

export default function ConnectionForm({ currentIdeaId, onSubmit, loading }: Props) {
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [ideasLoading, setIdeasLoading] = useState(true)
  const [sourceId, setSourceId] = useState(currentIdeaId || '')
  const [targetId, setTargetId] = useState('')
  const [type, setType] = useState<ConnectionType>('depende_de')
  const [description, setDescription] = useState('')

  useEffect(() => {
    const loadIdeas = async () => {
      try {
        setIdeasLoading(true)
        const res = await ideasApi.list({ limit: 200 })
        setIdeas(res.data.ideas)
        if (res.data.ideas.length === 0) {
          toast.error('Nenhuma ideia criada. Crie uma ideia primeiro!')
        }
      } catch (err) {
        console.error('Erro ao carregar ideias:', err)
        toast.error('Erro ao carregar ideias')
      } finally {
        setIdeasLoading(false)
      }
    }
    loadIdeas()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!sourceId || !targetId) {
      toast.error('Selecione a ideia de origem e destino')
      return
    }
    if (sourceId === targetId) {
      toast.error('Selecione ideias diferentes')
      return
    }
    await onSubmit({ sourceIdeaId: sourceId, targetIdeaId: targetId, type, description: description || undefined })
  }

  const otherIdeas = ideas.filter(i => i.id !== sourceId)

  if (ideasLoading) {
    return <div className="p-4 text-center text-mist text-sm">Carregando ideias...</div>
  }

  if (ideas.length === 0) {
    return (
      <div className="p-4 text-center text-mist text-sm">
        <p>Nenhuma ideia encontrada.</p>
        <p className="text-xs mt-2">Crie pelo menos uma ideia antes de conectar.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label">Ideia de origem</label>
        <select className="input" value={sourceId} onChange={e => setSourceId(e.target.value)} required>
          <option value="">Selecione...</option>
          {ideas.map(i => <option key={i.id} value={i.id}>{i.title}</option>)}
        </select>
      </div>

      <div>
        <label className="label">Tipo de conexão</label>
        <div className="grid grid-cols-2 gap-2">
          {CONN_TYPES.map(t => (
            <button key={t} type="button" onClick={() => setType(t)}
              className={`py-2 px-3 rounded-lg text-xs font-mono border text-left transition-all
                ${type === t ? 'bg-edge/20 text-edge border-edge/40' : 'bg-paper/5 text-mist border-paper/10 hover:border-paper/20 hover:text-paper'}`}>
              {CONNECTION_TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label">Ideia de destino</label>
        <select className="input" value={targetId} onChange={e => setTargetId(e.target.value)} required>
          <option value="">Selecione...</option>
          {otherIdeas.map(i => <option key={i.id} value={i.id}>{i.title}</option>)}
        </select>
      </div>

      <div>
        <label className="label">Descrição (opcional)</label>
        <input className="input" placeholder="Explique a relação..." value={description}
          onChange={e => setDescription(e.target.value)} />
      </div>

      <div className="flex justify-end pt-1">
        <button type="submit" disabled={loading || !sourceId || !targetId} className="btn-primary">
          {loading ? 'Conectando...' : 'Criar conexão'}
        </button>
      </div>
    </form>
  )
}
