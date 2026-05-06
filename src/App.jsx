import { useEffect, useState } from 'react'

const API =
  'https://api.freeapi.app/api/v1/public/randomproducts'

function salePrice(price, discountPct) {
  const pct = discountPct ?? 0
  return price * (1 - pct / 100)
}

export default function App() {
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [data, setData] = useState(null)

  useEffect(() => {
    let cancelled = false

    ;(async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`${API}?page=${page}`)
        if (!res.ok) throw new Error('Could not load products.')
        const body = await res.json()
        if (cancelled) return
        if (body.statusCode !== 200 || !body.data) {
          throw new Error('Unexpected response from server.')
        }
        setData(body.data)
      } catch (e) {
        if (!cancelled)
          setError(e.message ?? 'Something went wrong.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [page])

  const products = data?.data ?? []
  const totalPages = data?.totalPages ?? 1

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <header className="border-b border-neutral-200 px-4 py-5">
        <h1 className="text-lg font-medium">Products</h1>
        {data && (
          <p className="mt-1 text-sm text-neutral-600">
            Page {data.page} of {totalPages} · {data.totalItems} items
          </p>
        )}
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        {loading && (
          <p className="text-sm text-neutral-600">Loading…</p>
        )}
        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && (
          <>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => (
                <li
                  key={p.id}
                  className="flex flex-col overflow-hidden rounded border border-neutral-200"
                >
                  <img
                    src={p.thumbnail}
                    alt=""
                    className="aspect-square w-full bg-neutral-100 object-cover"
                    loading="lazy"
                  />
                  <div className="flex flex-1 flex-col gap-1.5 p-3 text-left">
                    <p className="text-xs text-neutral-500">
                      {p.brand} · {p.category}
                    </p>
                    <h2 className="text-sm font-medium leading-snug">
                      {p.title}
                    </h2>
                    <p className="line-clamp-2 text-xs text-neutral-600">
                      {p.description}
                    </p>
                    <div className="mt-auto flex flex-wrap items-baseline gap-2 border-t border-neutral-100 pt-2">
                      <span className="text-sm font-medium">
                        ${salePrice(p.price, p.discountPercentage).toFixed(2)}
                      </span>
                      {p.discountPercentage > 0 && (
                        <span className="text-xs text-neutral-400 line-through">
                          ${Number(p.price).toFixed(2)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-600">
                      {p.rating} rating · {p.stock} in stock
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <nav
              className="mt-6 flex items-center justify-center gap-3 text-sm"
              aria-label="Pages"
            >
              <button
                type="button"
                disabled={!data?.previousPage}
                onClick={() => setPage((n) => Math.max(1, n - 1))}
                className="rounded border border-neutral-300 px-3 py-1 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-neutral-600">
                {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={!data?.nextPage}
                onClick={() => setPage((n) => n + 1)}
                className="rounded border border-neutral-300 px-3 py-1 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </nav>
          </>
        )}
      </main>
    </div>
  )
}
