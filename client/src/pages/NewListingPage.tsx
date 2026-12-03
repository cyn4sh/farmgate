import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, ApiError } from '../lib/api'
import { STATES } from '../lib/states'
import { BUTTON, INPUT } from '../lib/ui'
import type { Crop } from '../lib/types'

const UNITS = ['kg', 'bag', 'piece', 'basket']

export default function NewListingPage() {
  const navigate = useNavigate()
  const [crops, setCrops] = useState<Crop[]>([])
  const [cropId, setCropId] = useState('')
  const [quantity, setQuantity] = useState('')
  const [unit, setUnit] = useState('kg')
  const [price, setPrice] = useState('')
  const [state, setState] = useState('Lagos')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api<Crop[]>('/crops')
      .then(setCrops)
      .catch(() => setError('Could not load crops'))
  }, [])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await api('/listings', {
        method: 'POST',
        body: {
          cropId: Number(cropId),
          quantity: Number(quantity),
          unit,
          pricePerUnit: Number(price),
          state,
          description: description.trim() || undefined,
        },
      })
      navigate('/my-listings')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not reach the server')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="mx-auto max-w-md px-5 py-12">
      <h1 className="text-4xl">Post your produce</h1>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <select className={INPUT} value={cropId} onChange={(e) => setCropId(e.target.value)} required>
          <option value="">Choose a crop</option>
          {crops.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input className={INPUT} type="number" min={1} step={1} placeholder="Quantity" value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
        <select className={INPUT} value={unit} onChange={(e) => setUnit(e.target.value)}>
          {UNITS.map((u) => (
            <option key={u}>{u}</option>
          ))}
        </select>
        <input className={INPUT} type="number" min={1} step={1} placeholder={`Price per ${unit} (₦)`} value={price} onChange={(e) => setPrice(e.target.value)} required />
        <select className={INPUT} value={state} onChange={(e) => setState(e.target.value)}>
          {STATES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <textarea className={INPUT} rows={3} maxLength={500} placeholder="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} />
        {error && <p className="text-sm font-semibold text-red-700">{error}</p>}
        <button className={BUTTON} disabled={busy}>
          {busy ? 'Posting...' : 'Post listing'}
        </button>
      </form>
    </section>
  )
}
