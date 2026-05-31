import { useEffect, useState } from 'react'
import { ideasApi } from '../../api/services'
import type { ConnectionType, Idea } from '../../types'
import { CONNECTION_TYPE_LABELS } from '../../utils'

interface Props {
  currentIdeaId?: string
  onSubmit: (data: { sourceIdeaId: string; targetIdeaId: string; type: ConnectionType; description?: string }) => Promise<void>
  loading?: boolean
}

const CONN_TYPES: ConnectionType[] = ['depende_de', 'explica', 'exemplo_de', 'contradiz', 'complementa']

export default function ConnectionForm({ currentIdeaId, onSubmit, loading }: Props) {
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [sourceId, setSourceId] = useState(currentIdeaId || '')
  const [targetId, setTargetId] = useState('')
  const [type, setType] = useState<ConnectionType>('depende_de')
  const [description, setDescription] = useState('')

  useEffect(() => {
    ideasApi.list({ limit: 100 }).then(r => setIdeas(r.data.ideas)).catch(() => {})
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSubmit({ sourceIdeaId: sourceId, targetIdeaId: targetId, type, description: description || undefined })
  }

  const otherIdeas = ideas.filter(i => i.id !== sourceId)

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
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Conectando...' : 'Criar conexão'}
        </button>
      </div>
    </form>
  )
}
