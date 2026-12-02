import { Link } from 'react-router-dom'

export default function HomePage() {
  return (
    <section className="bg-leaf-900 px-5 py-24 text-cream">
      <div className="mx-auto max-w-6xl">
        <h1 className="max-w-2xl text-5xl leading-tight sm:text-6xl">
          Know the price at the farm gate.
        </h1>
        <p className="mt-5 max-w-xl text-lg text-leaf-200">
          FarmGate connects farmers and buyers across Nigeria, with honest
          prices and no middleman guesswork.
        </p>
        <Link
          to="/listings"
          className="mt-8 inline-block rounded-full bg-sun px-7 py-3 font-semibold text-soil-950"
        >
          Browse produce
        </Link>
      </div>
    </section>
  )
}