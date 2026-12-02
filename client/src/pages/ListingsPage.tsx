import { useEffect, useState } from 'react'
import ListingCard from '../components/ListingCard'
import { api } from '../lib/api'
import { STATES } from '../lib/states'
import { INPUT } from '../lib/ui'
import type { Crop, Listing, Paginated } from '../lib/types'

export default function ListingsPage() {
  const [crops, setCrops] = useState<Crop[]>([])
  const [search, setSearch] = useState('')
  const [state, setState] = useState('')
  const [cropId, setCropId] = useState('')
  const [page, setPage] = useState(1)
  const [result, setResult] = useState<Paginated<Listing> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api<Crop[]>('/crops')
      .then(setCrops)
      .catch(() => setCrops([]))
  }, [])

  useEffect(() => {
    let cancelled = false
    const timer = setTimeout(async () => {
      setLoading(true)
      setError('')
      const params = new URLSearchParams({ page: String(page), limit: '9' })
      if (search.trim()) params.set('search', search.trim())
      if (state) params.set('state', state)
      if (cropId) params.set('cropId', cropId)
      try {
        const res = await api<Paginated<Listing>>(`/listings?${params}`)
        if (!cancelled) setResult(res)
      } catch {
        if (!cancelled) setError('Could not load listings')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }, 300)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [search, state, cropId, page])

  function onFilter(setter: (value: string) => void, value: string) {
    setter(value)
    setPage(1)
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-4xl">Fresh from the farm</h1>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <input
          className={INPUT}
          placeholder="Search a crop, e.g. tomato"
          value={search}
          onChange={(e) => onFilter(setSearch, e.target.value)}
        />
        <select
          className={INPUT}
          value={cropId}
          onChange={(e) => onFilter(setCropId, e.target.value)}
        >
          <option value="">All crops</option>
          {crops.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          className={INPUT}
          value={state}
          onChange={(e) => onFilter(setState, e.target.value)}
        >
          <option value="">All states</option>
          {STATES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      {error && <p className="mt-8 font-semibold text-red-700">{error}</p>}
      {loading && !result && <p className="mt-8 text-soil-600">Loading...</p>}
      {result && result.data.length === 0 && (
        <p className="mt-8 text-soil-600">No listings match your search.</p>
      )}

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {result?.data.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </div>

      {result && result.meta.totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-4">
          <button
            className="rounded-full border border-leaf-700 px-5 py-2 font-semibold text-leaf-700 disabled:opacity-40"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          <span className="text-sm text-soil-600">
            Page {result.meta.page} of {result.meta.totalPages}
          </span>
          <button
            className="rounded-full border border-leaf-700 px-5 py-2 font-semibold text-leaf-700 disabled:opacity-40"
            disabled={page >= result.meta.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </section>
  )
}