import { useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import CropImage from '../components/CropImage'
import { useAuth } from '../context/AuthContext'
import { api, ApiError } from '../lib/api'
import { naira } from '../lib/format'
import { BUTTON, INPUT } from '../lib/ui'
import type { Listing } from '../lib/types'

export default function ListingDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [listing, setListing] = useState<Listing | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api<Listing>(`/listings/${id}`)
      .then(setListing)
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : 'Could not load listing'),
      )
  }, [id])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setFormError('')
    setBusy(true)
    try {
      await api('/enquiries', {
        method: 'POST',
        body: { listingId: Number(id), message },
      })
      setSent(true)
      setMessage('')
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Could not reach the server')
    } finally {
      setBusy(false)
    }
  }

  if (error) return <p className="p-10 font-semibold text-red-700">{error}</p>
  if (!listing) return <p className="p-10 text-soil-600">Loading...</p>

  return (
    <section className="mx-auto max-w-3xl px-5 py-12">
      <Link to="/listings" className="text-sm font-semibold text-leaf-700 underline">
        Back to listings
      </Link>
      <div className="relative mt-4 h-56 overflow-hidden rounded-2xl bg-leaf-700">
        <CropImage name={listing.crop.name} />
      </div>
      <div className="mt-4 rounded-2xl bg-leaf-900 p-8 text-cream">
        <p className="text-sm uppercase tracking-wide text-leaf-200">
          {listing.crop.category}
        </p>
        <h1 className="mt-1 text-5xl">{listing.crop.name}</h1>
        <p className="mt-4 text-3xl font-bold text-sun">
          {naira(listing.pricePerUnit)}{' '}
          <span className="text-base font-medium text-leaf-200">
            per {listing.unit}
          </span>
        </p>
      </div>

      <div className="mt-6 space-y-2 text-soil-800">
        <p>
          <strong>{listing.quantity}</strong> {listing.unit} available in{' '}
          <strong>{listing.state}</strong>
        </p>
        {listing.farmer && <p>Farmer: {listing.farmer.name}</p>}
        {listing.description && <p>{listing.description}</p>}
      </div>

      <div className="mt-10 border-t border-soil-300/50 pt-8">
        <h2 className="text-3xl">Contact the farmer</h2>
        {!user && (
          <p className="mt-4 text-soil-600">
            <Link to="/login" className="font-semibold text-leaf-700 underline">
              Log in
            </Link>{' '}
            as a buyer to send an enquiry.
          </p>
        )}
        {user && user.role !== 'BUYER' && (
          <p className="mt-4 text-soil-600">
            Only buyer accounts can send enquiries.
          </p>
        )}
        {user?.role === 'BUYER' && (
          <form onSubmit={onSubmit} className="mt-4 space-y-4">
            <textarea
              className={INPUT}
              rows={4}
              minLength={5}
              maxLength={500}
              placeholder="e.g. Is 100kg available for pickup this week?"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
            {formError && (
              <p className="text-sm font-semibold text-red-700">{formError}</p>
            )}
            {sent && (
              <p className="text-sm font-semibold text-leaf-700">
                Enquiry sent. The farmer will reply soon.
              </p>
            )}
            <button className={BUTTON} disabled={busy}>
              {busy ? 'Sending...' : 'Send enquiry'}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}