import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, ApiError } from '../lib/api'
import type { Enquiry } from '../lib/types'

// One page, two views: farmers see incoming enquiries, buyers see their own
export default function EnquiriesPage({ view }: { view: 'incoming' | 'mine' }) {
  const [enquiries, setEnquiries] = useState<Enquiry[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api<Enquiry[]>(`/enquiries/${view}`)
      .then(setEnquiries)
      .catch(() => setError('Could not load enquiries'))
  }, [view])

  async function setStatus(id: number, status: 'REPLIED' | 'CLOSED') {
    setError('')
    try {
      await api(`/enquiries/${id}`, { method: 'PATCH', body: { status } })
      setEnquiries(
        (prev) => prev?.map((q) => (q.id === id ? { ...q, status } : q)) ?? null,
      )
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update')
    }
  }

  return (
    <section className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="text-4xl">
        {view === 'incoming' ? 'Incoming enquiries' : 'My enquiries'}
      </h1>
      {error && <p className="mt-6 font-semibold text-red-700">{error}</p>}
      {!enquiries && !error && <p className="mt-6 text-soil-600">Loading...</p>}
      {enquiries?.length === 0 && <p className="mt-6 text-soil-600">No enquiries yet.</p>}
      <ul className="mt-8 space-y-4">
        {enquiries?.map((q) => (
          <li key={q.id} className="rounded-2xl bg-white p-5 ring-1 ring-soil-300/40">
            <div className="flex justify-between gap-3">
              <Link to={`/listings/${q.listingId}`} className="text-xl font-bold text-leaf-900">
                {q.listing.crop.name}
              </Link>
              <span className="text-sm font-semibold text-soil-600">{q.status}</span>
            </div>
            <p className="mt-2 text-soil-800">{q.message}</p>
            {q.buyer && (
              <p className="mt-2 text-sm text-soil-600">
                From {q.buyer.name} ·{' '}
                <a href={`mailto:${q.buyer.email}`} className="underline">
                  {q.buyer.email}
                </a>
                {q.buyer.phone ? ` · ${q.buyer.phone}` : ''}
              </p>
            )}
            {view === 'incoming' && q.status !== 'CLOSED' && (
              <div className="mt-3 flex gap-3">
                {q.status === 'NEW' && (
                  <button onClick={() => setStatus(q.id, 'REPLIED')} className="rounded-full bg-leaf-700 px-4 py-1.5 text-sm font-semibold text-cream">
                    Mark replied
                  </button>
                )}
                <button onClick={() => setStatus(q.id, 'CLOSED')} className="rounded-full border border-soil-600 px-4 py-1.5 text-sm font-semibold text-soil-600">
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
