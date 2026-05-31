import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ideasApi, connectionsApi } from '../api/services'
import type { Idea, Connection } from '../types'
import { IDEA_TYPE_LABELS, IDEA_TYPE_COLORS, CONNECTION_TYPE_LABELS, CONNECTION_TYPE_COLORS, formatDate, getErrorMessage } from '../utils'
import Modal from '../components/ui/Modal'
import ConnectionForm from '../components/connections/ConnectionForm'
import { ArrowLeft, Plus, Trash2, Network, Tag, ExternalLink } from 'lucide-react'
import toast from 'react-hot-toast'

export default function IdeaDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [idea, setIdea] = useState<Idea | null>(null)
  const [connections, setConnections] = useState<Connection[]>([])
  const [loading, setLoading] = useState(true)
  const [connModal, setConnModal] = useState(false)
  const [connLoading, setConnLoading] = useState(false)

  const load = async () => {
    if (!id) return
    try {
      const [ideaRes, connRes] = await Promise.all([
        ideasApi.get(id),
        ideasApi.getConnections(id),
      ])
      setIdea(ideaRes.data)
      setConnections(connRes.data)
    } catch {
      toast.error('Ideia não encontrada.')
      navigate('/ideas')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [id])

  const handleDeleteConn = async (connId: string) => {
    if (!confirm('Excluir esta conexão?')) return
    try {
      await connectionsApi.delete(connId)
      setConnections(c => c.filter(x => x.id !== connId))
      toast.success('Conexão removida.')
    } catch {
      toast.error('Erro ao excluir conexão.')
    }
  }

  const handleCreateConn = async (data: any) => {
    setConnLoading(true)
    try {
      await connectionsApi.create(data)
      toast.success('Conexão criada!')
      setConnModal(false)
      load()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setConnLoading(false)
    }
  }

  if (loading) return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="card p-8 animate-pulse space-y-4">
        <div className="h-6 bg-paper/10 rounded w-1/2" />
        <div className="h-4 bg-paper/6 rounded" />
        <div className="h-4 bg-paper/6 rounded w-4/5" />
      </div>
    </div>
  )

  if (!idea) return null

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <button onClick={() => navigate('/ideas')} className="flex items-center gap-2 text-mist hover:text-paper text-sm mb-6 transition-colors">
        <ArrowLeft size={14} /> Voltar para ideias
      </button>

      {/* Idea card */}
      <div className="card p-7 mb-6 animate-fade-up">
        <div className="flex items-start justify-between mb-4 gap-4">
          <h1 className="font-display font-bold text-paper text-2xl leading-snug">{idea.title}</h1>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className={`idea-type-badge border ${IDEA_TYPE_COLORS[idea.type]}`}>
              {IDEA_TYPE_LABELS[idea.type]}
            </span>
            <Link to={`/ideas/${idea.id}/edit`} className="btn-ghost text-xs">Editar</Link>
          </div>
        </div>

        <p className="text-paper/80 font-body leading-relaxed whitespace-pre-wrap mb-5">{idea.content}</p>

        {idea.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {idea.tags.map(tag => (
              <span key={tag.id} className="tag-chip"><Tag size={10} />{tag.name}</span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-mist font-mono border-t border-paper/8 pt-4">
          <span>Criado em {formatDate(idea.createdAt)}</span>
          {idea.sourceUrl && (
            <a href={idea.sourceUrl} target="_blank" rel="noreferrer"
               className="flex items-center gap-1 hover:text-edge transition-colors">
              <ExternalLink size={11} /> Fonte
            </a>
          )}
        </div>
      </div>

      {/* Connections */}
      <div className="animate-fade-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Network size={16} className="text-mist" />
            <h2 className="font-display font-semibold text-paper">Conexões</h2>
            <span className="text-xs font-mono text-mist bg-paper/8 px-2 py-0.5 rounded-full">
              {connections.length}
            </span>
          </div>
          <div className="flex gap-2">
            <button onClick={() => navigate(`/graph?focus=${idea.id}`)} className="btn-ghost text-xs flex items-center gap-1.5">
              <Network size={12} /> Ver no grafo
            </button>
            <button onClick={() => setConnModal(true)} className="btn-primary flex items-center gap-1.5 text-xs px-3 py-2">
              <Plus size={12} /> Conectar
            </button>
          </div>
        </div>

        {connections.length === 0 ? (
          <div className="card p-6 text-center text-mist text-sm">
            <p>Nenhuma conexão ainda.</p>
            <p className="text-xs mt-1">Conecte esta ideia com outras para construir seu grafo.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {connections.map(conn => {
              const isSource = conn.source.id === idea.id
              const other = isSource ? conn.target : conn.source
              return (
                <div key={conn.id} className="card px-4 py-3 flex items-center gap-3 hover:border-paper/20 transition-colors group">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: CONNECTION_TYPE_COLORS[conn.type] }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono text-mist">{isSource ? 'Esta ideia' : other.title}</span>
                      <span className="text-xs font-mono px-2 py-0.5 rounded border"
                        style={{ color: CONNECTION_TYPE_COLORS[conn.type], borderColor: CONNECTION_TYPE_COLORS[conn.type] + '40', backgroundColor: CONNECTION_TYPE_COLORS[conn.type] + '10' }}>
                        {CONNECTION_TYPE_LABELS[conn.type]}
                      </span>
                      <Link to={`/ideas/${other.id}`} className="text-sm font-body text-paper hover:text-node transition-colors">
                        {isSource ? other.title : 'Esta ideia'}
                      </Link>
                    </div>
                    {conn.description && <p className="text-xs text-mist mt-0.5">{conn.description}</p>}
                  </div>
                  <button onClick={() => handleDeleteConn(conn.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-mist hover:text-coral">
                    <Trash2 size={13} />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <Modal open={connModal} onClose={() => setConnModal(false)} title="Nova Conexão">
        <ConnectionForm currentIdeaId={idea.id} onSubmit={handleCreateConn} loading={connLoading} />
      </Modal>
    </div>
  )
}
