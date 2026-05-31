import { useEffect, useState } from 'react'
import { tagsApi } from '../../api/services'
import type { Tag } from '../../types'
import { X } from 'lucide-react'

interface Props {
  selected: string[]
  onChange: (ids: string[]) => void
}

export default function TagSelector({ selected, onChange }: Props) {
  const [tags, setTags] = useState<Tag[]>([])
  const [grouped, setGrouped] = useState<Record<string, Tag[]>>({})

  useEffect(() => {
    tagsApi.list().then(r => {
      setTags(r.data.tags)
      setGrouped(r.data.grouped)
    }).catch(() => {})
  }, [])

  const toggle = (id: string) => {
    onChange(selected.includes(id) ? selected.filter(s => s !== id) : [...selected, id])
  }

  const categoryLabel: Record<string, string> = {
    grande_area: 'Grande Área',
    area_especifica: 'Área Específica',
    dificuldade: 'Dificuldade',
  }

  return (
    <div className="space-y-4">
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selected.map(id => {
            const tag = tags.find(t => t.id === id)
            return tag ? (
              <span key={id} className="tag-chip flex items-center gap-1">
                {tag.name}
                <button onClick={() => toggle(id)} className="hover:text-coral transition-colors">
                  <X size={10} />
                </button>
              </span>
            ) : null
          })}
        </div>
      )}
      <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
        {Object.entries(grouped).map(([cat, catTags]) => (
          <div key={cat}>
            <p className="text-xs font-display uppercase tracking-wider text-mist mb-2">
              {categoryLabel[cat] || cat}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {catTags.map(tag => (
                <button
                  key={tag.id}
                  onClick={() => toggle(tag.id)}
                  className={`px-3 py-1 rounded-full text-xs font-mono transition-all duration-150 border
                    ${selected.includes(tag.id)
                      ? 'bg-node text-ink border-node'
                      : 'bg-paper/5 text-paper/60 border-paper/10 hover:border-paper/30 hover:text-paper'}`}
                >
                  {tag.name}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
