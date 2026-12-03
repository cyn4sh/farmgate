import { useEffect, useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { api } from '../lib/api'
import { naira } from '../lib/format'
import { STATES } from '../lib/states'
import { INPUT } from '../lib/ui'
import type { Crop, PriceHistory } from '../lib/types'

// One point per day: average the prices recorded on the same date
function dailyAverage(points: PriceHistory['points']) {
  const days = new Map<string, number[]>()
  for (const p of points) {
    const day = p.recordedAt.slice(0, 10)
    days.set(day, [...(days.get(day) ?? []), p.price])
  }
  return [...days].map(([day, prices]) => ({
    day,
    label: new Date(day).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' }),
    price: Math.round(prices.reduce((a, b) => a + b, 0) / prices.length),
  }))
}

export default function PricesPage() {
  const [crops, setCrops] = useState<Crop[]>([])
  const [cropId, setCropId] = useState('')
  const [state, setState] = useState('')
  const [history, setHistory] = useState<PriceHistory | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api<Crop[]>('/crops')
      .then((list) => {
        setCrops(list)
        if (list.length) setCropId(String(list[0].id))
      })
      .catch(() => setError('Could not load crops'))
  }, [])

  useEffect(() => {
    if (!cropId) return
    let cancelled = false
    const query = state ? `?${new URLSearchParams({ state })}` : ''
    api<PriceHistory>(`/crops/${cropId}/prices${query}`)
      .then((res) => {
        if (cancelled) return
        setHistory(res)
        setError('')
      })
      .catch(() => {
        if (!cancelled) setError('Could not load prices')
      })
    return () => {
      cancelled = true
    }
  }, [cropId, state])

  const data = history ? dailyAverage(history.points) : []
  const latest = data.at(-1)

  return (
    <section className="mx-auto max-w-4xl px-5 py-12">
      <h1 className="text-4xl">Price trends</h1>
      <p className="mt-2 text-soil-600">
        Price per kg over time. Demo figures include sample data, not live market prices.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <select className={INPUT} value={cropId} onChange={(e) => setCropId(e.target.value)}>
          {crops.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select className={INPUT} value={state} onChange={(e) => setState(e.target.value)}>
          <option value="">All states (average)</option>
          {STATES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      {error && <p className="mt-8 font-semibold text-red-700">{error}</p>}
      {history && data.length === 0 && (
        <p className="mt-8 text-soil-600">No price records for this choice yet.</p>
      )}

      {history && latest && (
        <div className="mt-8 rounded-2xl bg-white p-5 ring-1 ring-soil-300/40">
          <p className="text-soil-600">
            {history.crop.name}, latest: <strong className="text-leaf-900">{naira(latest.price)}</strong> per kg
          </p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#eee6d6" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#6b4423' }} tickLine={false} />
                <YAxis tickFormatter={(v) => naira(Number(v))} tick={{ fontSize: 12, fill: '#6b4423' }} width={70} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v) => [naira(Number(v)), 'Price per kg']} />
                <Line type="monotone" dataKey="price" stroke="#235a33" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <details className="mt-4 text-sm text-soil-600">
            <summary className="cursor-pointer font-semibold">View as table</summary>
            <table className="mt-2 w-full text-left">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Price per kg</th>
                </tr>
              </thead>
              <tbody>
                {data.map((d) => (
                  <tr key={d.day}>
                    <td>{d.label}</td>
                    <td>{naira(d.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </div>
      )}
    </section>
  )
}
