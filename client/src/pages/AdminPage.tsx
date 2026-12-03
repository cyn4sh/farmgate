import { useEffect, useState, type FormEvent } from 'react'
import { api, ApiError } from '../lib/api'
import { STATES } from '../lib/states'
import { BUTTON, INPUT } from '../lib/ui'
import type { AdminStats, AdminUser, Crop, Enquiry } from '../lib/types'

const LABELS: Record<keyof AdminStats, string> = {
  users: 'Users',
  farmers: 'Farmers',
  buyers: 'Buyers',
  activeListings: 'Active listings',
  enquiries: 'Enquiries',
  newEnquiries: 'New enquiries',
}

export default function AdminPage() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [users, setUsers] = useState<AdminUser[]>([])
  const [enquiries, setEnquiries] = useState<Enquiry[]>([])
  const [crops, setCrops] = useState<Crop[]>([])
  const [cropId, setCropId] = useState('')
  const [price, setPrice] = useState('')
  const [state, setState] = useState('Lagos')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    Promise.all([
      api<AdminStats>('/admin/stats'),
      api<AdminUser[]>('/admin/users'),
      api<Enquiry[]>('/enquiries'),
      api<Crop[]>('/crops'),
    ])
      .then(([s, u, e, c]) => {
        setStats(s)
        setUsers(u)
        setEnquiries(e)
        setCrops(c)
      })
      .catch(() => setError('Could not load the admin data'))
  }, [])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setNotice('')
    try {
      await api('/admin/price-points', {
        method: 'POST',
        body: { cropId: Number(cropId), price: Number(price), state },
      })
      setPrice('')
      setNotice('Price recorded.')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not reach the server')
    }
  }

  return (
    <section className="mx-auto max-w-4xl px-5 py-12">
      <h1 className="text-4xl">Admin</h1>
      {error && <p className="mt-4 font-semibold text-red-700">{error}</p>}

      {stats && (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {(Object.keys(LABELS) as (keyof AdminStats)[]).map((key) => (
            <div key={key} className="rounded-2xl bg-white p-4 ring-1 ring-soil-300/40">
              <p className="text-sm text-soil-600">{LABELS[key]}</p>
              <p className="text-3xl font-bold text-leaf-900">{stats[key]}</p>
            </div>
          ))}
        </div>
      )}

      <h2 className="mt-10 text-2xl">Record a price (per kg)</h2>
      <form onSubmit={onSubmit} className="mt-4 max-w-md space-y-3">
        <select className={INPUT} value={cropId} onChange={(e) => setCropId(e.target.value)} required>
          <option value="">Choose a crop</option>
          {crops.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input className={INPUT} type="number" min={1} step={1} placeholder="Price (₦)" value={price} onChange={(e) => setPrice(e.target.value)} required />
        <select className={INPUT} value={state} onChange={(e) => setState(e.target.value)}>
          {STATES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        {notice && <p className="text-sm font-semibold text-leaf-700">{notice}</p>}
        <button className={BUTTON}>Record price</button>
      </form>

      <h2 className="mt-10 text-2xl">Users</h2>
      <ul className="mt-4 divide-y divide-soil-300/40 rounded-2xl bg-white px-4">
        {users.map((u) => (
          <li key={u.id} className="py-3 text-sm break-words text-soil-800">
            <strong>{u.name}</strong> · {u.role} · {u.email}
            {u.state ? ` · ${u.state}` : ''}
          </li>
        ))}
      </ul>

      <h2 className="mt-10 text-2xl">Enquiries</h2>
      <ul className="mt-4 divide-y divide-soil-300/40 rounded-2xl bg-white px-4">
        {enquiries.map((q) => (
          <li key={q.id} className="py-3 text-sm text-soil-800">
            <strong>{q.listing.crop.name}</strong> · {q.status} · {q.buyer?.name}: {q.message}
          </li>
        ))}
      </ul>
    </section>
  )
}
