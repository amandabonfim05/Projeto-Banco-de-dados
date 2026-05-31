import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authApi } from '../api/services'
import { useAuthStore } from '../store/authStore'
import { getErrorMessage } from '../utils'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await authApi.register(form)
      setAuth(data.user, data.token)
      toast.success(`Bem-vindo, ${data.user.name}!`)
      navigate('/ideas')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm animate-fade-up">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-node rounded-2xl mb-4 shadow-lg shadow-node/20">
            <span className="font-display font-black text-ink text-2xl">K</span>
          </div>
          <h1 className="font-display font-bold text-paper text-3xl tracking-tight">Criar conta</h1>
          <p className="text-mist text-sm mt-1">Comece a conectar suas ideias</p>
        </div>

        <form onSubmit={submit} className="card p-6 space-y-4">
          <div>
            <label className="label">Nome</label>
            <input className="input" placeholder="Seu nome" value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          </div>
          <div>
            <label className="label">E-mail</label>
            <input className="input" type="email" placeholder="voce@email.com" value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
          </div>
          <div>
            <label className="label">Senha</label>
            <input className="input" type="password" placeholder="Mínimo 6 caracteres" value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required minLength={6} />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center mt-2">
            {loading ? 'Criando conta...' : 'Criar conta'}
          </button>
        </form>

        <p className="text-center text-sm text-mist mt-5">
          Já tem conta?{' '}
          <Link to="/login" className="text-node hover:underline">Entrar</Link>
        </p>
      </div>
    </div>
  )
}
