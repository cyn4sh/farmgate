import { Link } from 'react-router-dom'
import { naira } from '../lib/format'
import type { Listing } from '../lib/types'

export default function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Link
      to={`/listings/${listing.id}`}
      className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-soil-300/40 transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="flex h-40 items-end bg-linear-to-br from-leaf-700 to-leaf-500 p-4">
        <span className="font-display text-3xl text-cream">
          {listing.crop.name}
        </span>
      </div>
      <div className="space-y-1 p-4">
        <p className="text-xl font-bold text-leaf-900">
          {naira(listing.pricePerUnit)}{' '}
          <span className="text-sm font-medium text-soil-600">
            per {listing.unit}
          </span>
        </p>
        <p className="text-sm text-soil-600">
          {listing.quantity} {listing.unit} available · {listing.state}
        </p>
        {listing.farmer && (
          <p className="text-sm text-soil-600">by {listing.farmer.name}</p>
        )}
      </div>
    </Link>
  )
}