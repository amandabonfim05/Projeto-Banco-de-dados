import { useEffect, useState, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Position,
  MarkerType,
  BackgroundVariant,
  type Node,
  type Edge,
  type NodeMouseHandler,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { ideasApi, connectionsApi } from '../api/services'
import type { Idea, Connection } from '../types'
import { CONNECTION_TYPE_COLORS, CONNECTION_TYPE_LABELS } from '../utils'
import { Plus } from 'lucide-react'
import Modal from '../components/ui/Modal'
import ConnectionForm from '../components/connections/ConnectionForm'
import toast from 'react-hot-toast'
import { getErrorMessage } from '../utils'

function buildGraph(ideas: Idea[], connections: Connection[]): { nodes: Node[]; edges: Edge[] } {
  const cols = Math.max(3, Math.ceil(Math.sqrt(ideas.length)))
  const nodes: Node[] = ideas.map((idea, i) => ({
    id: idea.id,
    position: { x: (i % cols) * 280, y: Math.floor(i / cols) * 170 },
    data: { label: idea.title },
    style: {
      background: '#1a1a1a',
      border: '1px solid rgba(245,242,235,0.12)',
      borderRadius: '10px',
      padding: '12px 16px',
      color: '#F5F2EB',
      fontFamily: '"DM Sans", sans-serif',
      fontSize: '13px',
      maxWidth: '210px',
      cursor: 'pointer',
    },
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
  }))

  const edges: Edge[] = connections.map(conn => ({
    id: conn.id,
    source: conn.source.id,
    target: conn.target.id,
    label: CONNECTION_TYPE_LABELS[conn.type],
    style: { stroke: CONNECTION_TYPE_COLORS[conn.type], strokeWidth: 2 },
    labelStyle: { fill: CONNECTION_TYPE_COLORS[conn.type], fontSize: 10, fontFamily: '"JetBrains Mono", monospace' },
    labelBgStyle: { fill: '#0D0D0D', fillOpacity: 0.85 },
    markerEnd: { type: MarkerType.ArrowClosed, color: CONNECTION_TYPE_COLORS[conn.type] },
    animated: conn.type === 'depende_de',
  }))

  return { nodes, edges }
}

export default function GraphPage() {
  const navigate = useNavigate()
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [counts, setCounts] = useState({ ideas: 0, connections: 0 })
  const [loading, setLoading] = useState(true)
  const [connModal, setConnModal] = useState(false)
  const [connLoading, setConnLoading] = useState(false)
  const loadCounterRef = useRef(0)

  const load = useCallback(async () => {
    try {
      const [ideasRes, connsRes] = await Promise.all([
        ideasApi.list({ limit: 200 }),
        connectionsApi.list(),
      ])
      
      // Validação: filtrar conexões que realmente existem
      const validConnections = connsRes.data.filter(conn => 
        ideasRes.data.ideas.some(idea => idea.id === conn.source.id) &&
        ideasRes.data.ideas.some(idea => idea.id === conn.target.id)
      )
      
      const { nodes: n, edges: e } = buildGraph(ideasRes.data.ideas, validConnections)
      setNodes(n)
      setEdges(e)
      setCounts({ ideas: ideasRes.data.ideas.length, connections: validConnections.length })
    } catch (err) {
      console.error('Erro ao carregar grafo:', err)
      toast.error('Erro ao carregar grafo.')
    } finally {
      setLoading(false)
    }
  }, [setNodes, setEdges])

  useEffect(() => { 
    load() 
  }, [load])

  // Recarregar grafo quando voltar para a página
  useEffect(() => {
    const handleFocus = () => {
      loadCounterRef.current += 1
      load()
    }

    window.addEventListener('focus', handleFocus)
    return () => window.removeEventListener('focus', handleFocus)
  }, [load])

  const handleCreateConn = async (data: Parameters<typeof connectionsApi.create>[0]) => {
    setConnLoading(true)
    try {
      await connectionsApi.create(data)
      toast.success('Conexão criada!')
      setConnModal(false)
      // Aguardar um pouco e recarregar
      setTimeout(() => load(), 500)
    } catch (err) {
      const errorMsg = getErrorMessage(err)
      toast.error(errorMsg)
      console.error('Erro ao criar conexão:', err)
    } finally {
      setConnLoading(false)
    }
  }

  const onNodeClick: NodeMouseHandler = (_, node) => navigate(`/ideas/${node.id}`)

  return (
    <div className="h-screen flex flex-col">
      <div className="flex items-center justify-between px-6 py-3 border-b border-paper/6 bg-ink-100 flex-shrink-0 z-10">
        <div>
          <h1 className="font-display font-bold text-paper text-lg">Grafo de Conhecimento</h1>
          <p className="text-mist text-xs">{counts.ideas} ideias · {counts.connections} conexões</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => navigate('/ideas/new')} className="btn-ghost text-xs flex items-center gap-1.5">
            <Plus size={12} /> Ideia
          </button>
          <button onClick={() => setConnModal(true)} className="btn-primary text-xs flex items-center gap-1.5">
            <Plus size={12} /> Conexão
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="absolute bottom-6 left-72 z-10 card p-3 flex flex-wrap gap-3 pointer-events-none">
        {(Object.entries(CONNECTION_TYPE_COLORS) as [string, string][]).map(([type, color]) => (
          <div key={type} className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 rounded-full" style={{ backgroundColor: color }} />
            <span className="text-xs font-mono text-mist">{CONNECTION_TYPE_LABELS[type as keyof typeof CONNECTION_TYPE_LABELS]}</span>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-mist text-sm animate-pulse">Carregando grafo...</p>
        </div>
      ) : counts.ideas === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <div className="text-5xl">🕸️</div>
          <p className="text-mist text-sm">Crie ideias para visualizar o grafo.</p>
          <button onClick={() => navigate('/ideas/new')} className="btn-primary">Criar primeira ideia</button>
        </div>
      ) : (
        <div className="flex-1">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={onNodeClick}
            fitView
            fitViewOptions={{ padding: 0.3 }}
          >
            <Background variant={BackgroundVariant.Dots} color="rgba(245,242,235,0.05)" gap={24} size={1} />
            <Controls style={{ background: '#1a1a1a', border: '1px solid rgba(245,242,235,0.1)', borderRadius: '8px' }} />
            <MiniMap
              style={{ background: '#111111', border: '1px solid rgba(245,242,235,0.1)' }}
              nodeColor="#1a1a1a"
              maskColor="rgba(13,13,13,0.6)"
            />
          </ReactFlow>
        </div>
      )}

      <Modal open={connModal} onClose={() => setConnModal(false)} title="Nova Conexão">
        <ConnectionForm onSubmit={handleCreateConn} loading={connLoading} />
      </Modal>
    </div>
  )
}

