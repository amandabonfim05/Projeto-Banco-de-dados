import { useNavigate, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { ideasApi } from '../api/services'
import type { Idea } from '../types'
import IdeaForm from '../components/ideas/IdeaForm'
import { ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import { getErrorMessage } from '../utils'

export function CreateIdeaPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (data: Parameters<typeof ideasApi.create>[0]) => {
    setLoading(true)
    try {
      const { data: idea } = await ideasApi.create(data)
      toast.success('Ideia criada!')
      navigate(`/ideas/${idea.id}`)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <button onClick={() => navigate('/ideas')} className="flex items-center gap-2 text-mist hover:text-paper text-sm mb-6 transition-colors">
        <ArrowLeft size={14} /> Voltar
      </button>
      <h1 className="font-display font-bold text-paper text-2xl mb-6">Nova Ideia</h1>
      <div className="card p-6">
        <IdeaForm onSubmit={handleSubmit} loading={loading} submitLabel="Criar ideia" />
      </div>
    </div>
  )
}

export function EditIdeaPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [idea, setIdea] = useState<Idea | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!id) return
    ideasApi.get(id).then(r => setIdea(r.data)).catch(() => {
      toast.error('Ideia não encontrada.')
      navigate('/ideas')
    })
  }, [id])

  const handleSubmit = async (data: Parameters<typeof ideasApi.update>[1]) => {
    if (!id) return
    setLoading(true)
    try {
      await ideasApi.update(id, data)
      toast.success('Ideia atualizada!')
      navigate(`/ideas/${id}`)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  if (!idea) return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="card p-8 animate-pulse space-y-4">
        <div className="h-6 bg-paper/10 rounded w-1/2" />
        <div className="h-32 bg-paper/6 rounded" />
      </div>
    </div>
  )

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <button onClick={() => navigate(`/ideas/${id}`)} className="flex items-center gap-2 text-mist hover:text-paper text-sm mb-6 transition-colors">
        <ArrowLeft size={14} /> Voltar
      </button>
      <h1 className="font-display font-bold text-paper text-2xl mb-6">Editar Ideia</h1>
      <div className="card p-6">
        <IdeaForm initial={idea} onSubmit={handleSubmit} loading={loading} submitLabel="Salvar alterações" />
      </div>
    </div>
  )
}
