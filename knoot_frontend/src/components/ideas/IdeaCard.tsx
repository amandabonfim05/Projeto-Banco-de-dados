import { Link } from 'react-router-dom'
import type { Idea } from '../../types'
import { IDEA_TYPE_LABELS, IDEA_TYPE_COLORS, truncate, formatDate } from '../../utils'
import { Tag, ExternalLink } from 'lucide-react'

interface Props {
  idea: Idea
  onDelete?: (id: string) => void
}

export default function IdeaCard({ idea, onDelete }: Props) {
  return (
    <div className="card p-5 hover:border-paper/20 transition-all duration-200 group animate-fade-up flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <Link to={`/ideas/${idea.id}`} className="font-display font-semibold text-paper text-base leading-snug hover:text-node transition-colors flex-1">
          {idea.title}
        </Link>
        <span className={`idea-type-badge border flex-shrink-0 ${IDEA_TYPE_COLORS[idea.type]}`}>
          {IDEA_TYPE_LABELS[idea.type]}
        </span>
      </div>

      <p className="text-sm text-mist-light font-body leading-relaxed">
        {truncate(idea.content)}
      </p>

      {idea.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {idea.tags.map(tag => (
            <span key={tag.id} className="tag-chip">
              <Tag size={9} />
              {tag.name}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between pt-1">
        <span className="text-xs text-mist font-mono">{formatDate(idea.updatedAt)}</span>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {idea.sourceUrl && (
            <a href={idea.sourceUrl} target="_blank" rel="noreferrer"
               className="btn-ghost p-1.5 rounded-md" title="Fonte">
              <ExternalLink size={13} />
            </a>
          )}
          <Link to={`/ideas/${idea.id}/edit`} className="btn-ghost p-1.5 rounded-md text-xs">
            Editar
          </Link>
          {onDelete && (
            <button onClick={() => onDelete(idea.id)} className="btn-danger p-1.5 rounded-md text-xs">
              Excluir
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
