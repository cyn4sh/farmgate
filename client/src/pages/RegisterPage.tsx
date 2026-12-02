import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api, ApiError } from '../lib/api'
import { STATES } from '../lib/states'
import { BUTTON, INPUT } from '../lib/ui'

export default function RegisterPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'BUYER',
    state: 'Lagos',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function set(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await api('/auth/register', { method: 'POST', body: form })
      await login(form.email, form.password)
      navigate('/')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not reach the server')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="mx-auto max-w-md px-5 py-16">
      <h1 className="text-4xl">Join FarmGate</h1>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <input className={INPUT} placeholder="Full name" value={form.name} onChange={(e) => set('name', e.target.value)} required />
        <input className={INPUT} type="email" placeholder="Email" value={form.email} onChange={(e) => set('email', e.target.value)} required />
        <input className={INPUT} type="password" placeholder="Password (8+ characters)" value={form.password} onChange={(e) => set('password', e.target.value)} minLength={8} required />
        <select className={INPUT} value={form.role} onChange={(e) => set('role', e.target.value)}>
          <option value="BUYER">I want to buy produce</option>
          <option value="FARMER">I am a farmer</option>
        </select>
        <select className={INPUT} value={form.state} onChange={(e) => set('state', e.target.value)}>
          {STATES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        {error && <p className="text-sm font-semibold text-red-700">{error}</p>}
        <button className={BUTTON} disabled={busy}>
          {busy ? 'Creating account...' : 'Create account'}
        </button>
      </form>
      <p className="mt-6 text-sm text-soil-600">
        Already registered?{' '}
        <Link to="/login" className="font-semibold text-leaf-700 underline">
          Log in
        </Link>
      </p>
    </section>
  )
}