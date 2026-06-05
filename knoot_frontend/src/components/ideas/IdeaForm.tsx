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
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!title.trim()) newErrors.title = 'Título é obrigatório'
    if (!content.trim()) newErrors.content = 'Conteúdo é obrigatório'
    if (!type) newErrors.type = 'Tipo é obrigatório'
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }
    
    try {
      await onSubmit({ 
        title: title.trim(), 
        content: content.trim(), 
        type, 
        sourceUrl: sourceUrl?.trim() || undefined, 
        tagIds 
      })
    } catch (err) {
      console.error('Erro ao enviar formulário:', err)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="label">Título</label>
        <input 
          className={`input text-base ${errors.title ? 'border-red-500' : ''}`}
          placeholder="Nome da ideia..." 
          value={title}
          onChange={e => {
            setTitle(e.target.value)
            if (errors.title) setErrors({ ...errors, title: '' })
          }} 
          required 
        />
        {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
      </div>

      <div>
        <label className="label">Tipo</label>
        <div className="flex gap-2">
          {TYPES.map(t => (
            <button 
              key={t} 
              type="button" 
              onClick={() => {
                setType(t)
                if (errors.type) setErrors({ ...errors, type: '' })
              }}
              className={`flex-1 py-2 rounded-lg text-sm font-display font-medium border transition-all duration-150
                ${type === t
                  ? 'bg-node text-ink border-node'
                  : 'bg-paper/5 text-mist border-paper/10 hover:border-paper/30 hover:text-paper'}`}>
              {IDEA_TYPE_LABELS[t]}
            </button>
          ))}
        </div>
        {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type}</p>}
      </div>

      <div>
        <label className="label">Conteúdo</label>
        <textarea
          className={`input min-h-[160px] resize-y leading-relaxed ${errors.content ? 'border-red-500' : ''}`}
          placeholder="Escreva o resumo, definição ou exemplo..."
          value={content}
          onChange={e => {
            setContent(e.target.value)
            if (errors.content) setErrors({ ...errors, content: '' })
          }}
          required
        />
        {errors.content && <p className="text-red-500 text-xs mt-1">{errors.content}</p>}
      </div>

      <div>
        <label className="label">Tags</label>
        <TagSelector selected={tagIds} onChange={setTagIds} />
      </div>

      <div>
        <label className="label">URL da fonte (opcional)</label>
        <input 
          className="input" 
          type="url" 
          placeholder="https://..." 
          value={sourceUrl}
          onChange={e => setSourceUrl(e.target.value)} 
        />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Salvando...' : submitLabel}
        </button>
      </div>
    </form>
  )
}
