import { useEffect, useState } from 'react'
import { ideasApi, roadmapsApi } from '../api/services'
import type { Idea, GeneratedRoadmap, SavedRoadmap } from '../types'
import { IDEA_TYPE_LABELS, IDEA_TYPE_COLORS, getErrorMessage } from '../utils'
import { Map, Play, Save, Trash2, ChevronRight } from 'lucide-react'
import toast from 'react-hot-toast'
import Modal from '../components/ui/Modal'

export default function RoadmapsPage() {
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [startId, setStartId] = useState('')
  const [maxDepth, setMaxDepth] = useState(10)
  const [generated, setGenerated] = useState<GeneratedRoadmap | null>(null)
  const [generating, setGenerating] = useState(false)
  const [saved, setSaved] = useState<SavedRoadmap[]>([])
  const [saveModal, setSaveModal] = useState(false)
  const [saveTitle, setSaveTitle] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    ideasApi.list({ limit: 200 }).then(r => setIdeas(r.data.ideas)).catch(() => {})
    loadSaved()
  }, [])

  const loadSaved = () => {
    roadmapsApi.list().then(r => setSaved(r.data)).catch(() => {})
  }

  const generate = async () => {
    if (!startId) return toast.error('Selecione uma ideia inicial.')
    setGenerating(true)
    try {
      const { data } = await roadmapsApi.generate(startId, maxDepth)
      setGenerated(data)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setGenerating(false)
    }
  }

  const handleSave = async () => {
    if (!generated || !saveTitle.trim()) return
    setSaving(true)
    try {
      await roadmapsApi.save({
        title: saveTitle,
        steps: generated.roadmap.map((e, i) => ({
          ideaId: e.idea.id,
          stepOrder: i + 1,
        })),
      })
      toast.success('Roadmap salvo!')
      setSaveModal(false)
      setSaveTitle('')
      loadSaved()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteSaved = async (id: string) => {
    if (!confirm('Excluir este roadmap?')) return
    try {
      await roadmapsApi.delete(id)
      setSaved(s => s.filter(r => r.id !== id))
      toast.success('Roadmap excluído.')
    } catch {
      toast.error('Erro ao excluir.')
    }
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="font-display font-bold text-paper text-3xl tracking-tight">Roadmaps</h1>
        <p className="text-mist text-sm mt-1">Gere caminhos de aprendizado baseados nas conexões entre ideias</p>
      </div>

      {/* Generator */}
      <div className="card p-6 mb-8 animate-fade-up">
        <div className="flex items-center gap-2 mb-5">
          <Map size={16} className="text-node" />
          <h2 className="font-display font-semibold text-paper">Gerar Roadmap</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          <div className="sm:col-span-2">
            <label className="label">Ideia inicial</label>
            <select className="input" value={startId} onChange={e => setStartId(e.target.value)}>
              <option value="">Selecione uma ideia...</option>
              {ideas.map(i => <option key={i.id} value={i.id}>{i.title}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Profundidade máxima</label>
            <input className="input" type="number" min={1} max={50} value={maxDepth}
              onChange={e => setMaxDepth(Number(e.target.value))} />
          </div>
        </div>

        <button onClick={generate} disabled={generating} className="btn-primary flex items-center gap-2">
          <Play size={14} />
          {generating ? 'Gerando...' : 'Gerar caminho'}
        </button>
      </div>

      {/* Generated result */}
      {generated && (
        <div className="card p-6 mb-8 animate-fade-up border-node/20">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display font-semibold text-paper">Caminho gerado</h2>
              <p className="text-xs text-mist mt-0.5">
                A partir de <span className="text-node">{generated.start.title}</span> — {generated.totalSteps} etapas
              </p>
            </div>
            <button onClick={() => setSaveModal(true)} className="btn-primary flex items-center gap-2 text-xs">
              <Save size={12} /> Salvar roadmap
            </button>
          </div>

          <div className="space-y-2">
            {generated.roadmap.map((entry, i) => (
              <div key={entry.idea.id} className="flex items-start gap-4 group">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-node/10 border border-node/20 flex items-center justify-center">
                  <span className="text-xs font-mono font-bold text-node">{entry.step}</span>
                </div>
                <div className="flex-1 card px-4 py-3 hover:border-paper/20 transition-colors">
                  <div className="flex items-center gap-2">
                    <span className="font-body text-paper text-sm">{entry.idea.title}</span>
                    <span className={`idea-type-badge border text-xs ${IDEA_TYPE_COLORS[entry.idea.type]}`}>
                      {IDEA_TYPE_LABELS[entry.idea.type]}
                    </span>
                  </div>
                  {entry.idea.content && (
                    <p className="text-xs text-mist mt-1 line-clamp-1">{entry.idea.content}</p>
                  )}
                </div>
                {i < generated.roadmap.length - 1 && (
                  <div className="absolute ml-3.5 mt-8">
                    <ChevronRight size={10} className="text-mist/30" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Saved roadmaps */}
      {saved.length > 0 && (
        <div className="animate-fade-up">
          <h2 className="font-display font-semibold text-paper mb-4">Roadmaps salvos</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {saved.map(r => (
              <div key={r.id} className="card p-5 hover:border-paper/20 transition-colors group">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display font-semibold text-paper text-sm">{r.title}</h3>
                    {r.description && <p className="text-xs text-mist mt-1">{r.description}</p>}
                    <p className="text-xs font-mono text-mist mt-2">{r.stepCount} etapas</p>
                  </div>
                  <button onClick={() => handleDeleteSaved(r.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-mist hover:text-coral">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal open={saveModal} onClose={() => setSaveModal(false)} title="Salvar Roadmap" size="sm">
        <div className="space-y-4">
          <div>
            <label className="label">Título do roadmap</label>
            <input className="input" placeholder="Ex: Fundamentos de Banco de Dados"
              value={saveTitle} onChange={e => setSaveTitle(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setSaveModal(false)} className="btn-ghost">Cancelar</button>
            <button onClick={handleSave} disabled={saving || !saveTitle.trim()} className="btn-primary">
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
