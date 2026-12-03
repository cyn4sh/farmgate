import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, ApiError } from '../lib/api'
import { naira } from '../lib/format'
import type { Listing } from '../lib/types'

export default function MyListingsPage() {
  const [listings, setListings] = useState<Listing[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api<Listing[]>('/listings/mine')
      .then(setListings)
      .catch(() => setError('Could not load your listings'))
  }, [])

  async function setStatus(id: number, status: Listing['status']) {
    setError('')
    try {
      await api(`/listings/${id}`, { method: 'PATCH', body: { status } })
      setListings(
        (prev) => prev?.map((l) => (l.id === id ? { ...l, status } : l)) ?? null,
      )
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update')
    }
  }

  return (
    <section className="mx-auto max-w-3xl px-5 py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl">My listings</h1>
        <Link to="/listings/new" className="rounded-full bg-sun px-5 py-2 font-semibold text-soil-950">
          Post produce
        </Link>
      </div>
      {error && <p className="mt-6 font-semibold text-red-700">{error}</p>}
      {!listings && !error && <p className="mt-6 text-soil-600">Loading...</p>}
      {listings?.length === 0 && <p className="mt-6 text-soil-600">No listings yet.</p>}
      <ul className="mt-8 space-y-4">
        {listings?.map((l) => (
          <li key={l.id} className="rounded-2xl bg-white p-5 ring-1 ring-soil-300/40">
            <div className="flex justify-between gap-3">
              <Link to={`/listings/${l.id}`} className="text-xl font-bold text-leaf-900">
                {l.crop.name}
              </Link>
              <span className="text-sm font-semibold text-soil-600">{l.status}</span>
            </div>
            <p className="mt-1 text-soil-600">
              {naira(l.pricePerUnit)} per {l.unit} · {l.quantity} {l.unit} · {l.state}
            </p>
            {l.status === 'ACTIVE' && (
              <div className="mt-3 flex gap-3">
                <button onClick={() => setStatus(l.id, 'SOLD')} className="rounded-full bg-leaf-700 px-4 py-1.5 text-sm font-semibold text-cream">
                  Mark sold
                </button>
                <button onClick={() => setStatus(l.id, 'CLOSED')} className="rounded-full border border-soil-600 px-4 py-1.5 text-sm font-semibold text-soil-600">
                  Close
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
