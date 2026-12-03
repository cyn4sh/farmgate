import { Link } from 'react-router-dom'
import CropImage from '../components/CropImage'
import Reveal from '../components/Reveal'

const PRODUCE = ['Tomato', 'Pepper', 'Onion', 'Maize', 'Yam', 'Cassava', 'Plantain', 'Avocado', 'Watermelon', 'Orange']

const STEPS = [
  { title: 'Farmers post', text: 'List your produce with your own price, quantity and state.' },
  { title: 'Buyers compare', text: 'Search by crop and state, and see how prices are moving.' },
  { title: 'Talk directly', text: 'Send an enquiry straight to the farmer.' },
]

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden flex min-h-[calc(100svh-4.5rem)] items-center bg-leaf-900 px-5 py-20 text-cream">
        <video
          className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden"
          src="/video/hero.mp4"
          poster="/video/hero.jpg"
          autoPlay
          muted
          loop
          playsInline
        />
        <div className="absolute inset-0 bg-leaf-900/60" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-leaf-900" />
        <div className="relative mx-auto w-full max-w-6xl">
          <h1 className="max-w-2xl text-5xl leading-tight sm:text-6xl">
            Know the price at the farm gate.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-leaf-200">
            FarmGate connects farmers and buyers across Nigeria, with open
            prices and direct contact.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/listings" className="rounded-full bg-sun px-7 py-3 font-semibold text-soil-950 transition hover:brightness-105">
              Browse produce
            </Link>
            <Link to="/prices" className="rounded-full border border-cream/50 px-7 py-3 font-semibold transition hover:border-sun hover:text-sun">
              See price trends
            </Link>
          </div>
        </div>
      </section>

      <div className="bg-linear-to-b from-leaf-900 to-soil-950 text-cream">
      <section className="mx-auto max-w-6xl px-5 py-16">
        <Reveal>
          <h2 className="text-3xl">What's growing</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {PRODUCE.map((name) => (
              <Link key={name} to="/listings" className="group relative flex h-36 items-end overflow-hidden rounded-2xl bg-linear-to-br from-leaf-700 to-leaf-500 p-3 transition hover:-translate-y-1 hover:shadow-lg">
                <CropImage name={name} />
                <span className="relative rounded-full bg-soil-950/70 px-3 py-1 text-sm font-semibold text-cream">
                  {name}
                </span>
              </Link>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-20">
        <Reveal>
          <div className="grid gap-4 sm:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.title} className="rounded-2xl bg-white p-6 ring-1 ring-soil-300/40">
                <h3 className="text-2xl text-leaf-900">{s.title}</h3>
                <p className="mt-2 text-soil-600">{s.text}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>
      </div>
    </>
  )
}
