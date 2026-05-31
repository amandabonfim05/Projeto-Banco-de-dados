import { useState } from 'react'
import type { Idea, IdeaType } from '../../types'
import { IDEA_TYPE_LABELS } from '../../utils'
import TagSelector from '../ui/TagSelector'

interface Props {
  initial?: Partial<Idea>
  onSubmit: (data: { title: string; content: string; type: IdeaType; sourceUrl?: string; tagIds: string[] }) => Promise<void>
  loading?: boolean
  submitLabel?: string
}

const TYPES: IdeaType[] = ['conceito', 'exemplo', 'definicao']

export default function IdeaForm({ initial, onSubmit, loading, submitLabel = 'Salvar' }: Props) {
  const [title, setTitle] = useState(initial?.title || '')
  const [content, setContent] = useState(initial?.content || '')
  const [type, setType] = useState<IdeaType>(initial?.type || 'conceito')
  const [sourceUrl, setSourceUrl] = useState(initial?.sourceUrl || '')
  const [tagIds, setTagIds] = useState<string[]>(initial?.tags?.map(t => t.id) || [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSubmit({ title, content, type, sourceUrl: sourceUrl || undefined, tagIds })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="label">Título</label>
        <input className="input text-base" placeholder="Nome da ideia..." value={title}
          onChange={e => setTitle(e.target.value)} required />
      </div>

      <div>
        <label className="label">Tipo</label>
        <div className="flex gap-2">
          {TYPES.map(t => (
            <button key={t} type="button" onClick={() => setType(t)}
              className={`flex-1 py-2 rounded-lg text-sm font-display font-medium border transition-all duration-150
                ${type === t
                  ? 'bg-node text-ink border-node'
                  : 'bg-paper/5 text-mist border-paper/10 hover:border-paper/30 hover:text-paper'}`}>
              {IDEA_TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label">Conteúdo</label>
        <textarea
          className="input min-h-[160px] resize-y leading-relaxed"
          placeholder="Escreva o resumo, definição ou exemplo..."
          value={content}
          onChange={e => setContent(e.target.value)}
          required
        />
      </div>

      <div>
        <label className="label">Tags</label>
        <TagSelector selected={tagIds} onChange={setTagIds} />
      </div>

      <div>
        <label className="label">URL da fonte (opcional)</label>
        <input className="input" type="url" placeholder="https://..." value={sourceUrl}
          onChange={e => setSourceUrl(e.target.value)} />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Salvando...' : submitLabel}
        </button>
      </div>
    </form>
  )
}
