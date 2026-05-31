import { useEffect, useState, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ideasApi } from '../api/services'
import type { Idea, IdeaType } from '../types'
import IdeaCard from '../components/ideas/IdeaCard'
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from 'lucide-react'
import { IDEA_TYPE_LABELS } from '../utils'
import toast from 'react-hot-toast'

const TYPES: IdeaType[] = ['conceito', 'exemplo', 'definicao']

export default function IdeasPage() {
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<IdeaType | ''>('')
  const [page, setPage] = useState(1)
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await ideasApi.list({
        search: search || undefined,
        type: typeFilter || undefined,
        page,
        limit: 12,
      })
      setIdeas(data.ideas)
      setTotal(data.total)
      setPages(data.pages)
    } catch {
      toast.error('Erro ao carregar ideias.')
    } finally {
      setLoading(false)
    }
  }, [search, typeFilter, page])

  useEffect(() => { load() }, [load])

  // Auto-focus search if ?focus=search
  useEffect(() => {
    if (searchParams.get('focus') === 'search') {
      document.getElementById('search-input')?.focus()
    }
  }, [searchParams])

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir esta ideia?')) return
    try {
      await ideasApi.delete(id)
      toast.success('Ideia excluída.')
      load()
    } catch {
      toast.error('Erro ao excluir.')
    }
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-paper text-3xl tracking-tight">Ideias</h1>
          <p className="text-mist text-sm mt-1">{total} {total === 1 ? 'ideia' : 'ideias'} no seu grafo</p>
        </div>
        <button onClick={() => navigate('/ideas/new')} className="btn-primary">
          + Nova Ideia
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-mist" />
          <input
            id="search-input"
            className="input pl-9"
            placeholder="Buscar por título, conteúdo ou tag..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={14} className="text-mist" />
          <button
            onClick={() => { setTypeFilter(''); setPage(1) }}
            className={`px-3 py-2 rounded-lg text-xs font-mono border transition-all
              ${typeFilter === '' ? 'bg-paper/10 text-paper border-paper/20' : 'text-mist border-paper/10 hover:border-paper/20'}`}
          >
            Todos
          </button>
          {TYPES.map(t => (
            <button key={t}
              onClick={() => { setTypeFilter(typeFilter === t ? '' : t); setPage(1) }}
              className={`px-3 py-2 rounded-lg text-xs font-mono border transition-all
                ${typeFilter === t ? 'bg-paper/10 text-paper border-paper/20' : 'text-mist border-paper/10 hover:border-paper/20'}`}
            >
              {IDEA_TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card p-5 h-44 animate-pulse">
              <div className="h-4 bg-paper/10 rounded mb-3 w-3/4" />
              <div className="h-3 bg-paper/6 rounded mb-2" />
              <div className="h-3 bg-paper/6 rounded mb-2 w-4/5" />
              <div className="h-3 bg-paper/6 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : ideas.length === 0 ? (
        <div className="text-center py-24">
          <div className="text-6xl mb-4">🧠</div>
          <h3 className="font-display font-semibold text-paper text-lg mb-2">Nenhuma ideia encontrada</h3>
          <p className="text-mist text-sm mb-6">
            {search ? 'Tente buscar com outros termos.' : 'Crie sua primeira ideia para começar.'}
          </p>
          {!search && (
            <button onClick={() => navigate('/ideas/new')} className="btn-primary">
              Criar primeira ideia
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ideas.map(idea => (
            <IdeaCard key={idea.id} idea={idea} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-8">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-ghost p-2 disabled:opacity-30">
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm text-mist font-mono">Página {page} de {pages}</span>
          <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages} className="btn-ghost p-2 disabled:opacity-30">
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  )
}
