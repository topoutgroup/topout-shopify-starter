import type { PredictiveSearchResources } from '@/types/shopify'

export interface PredictiveSearchOptions {
  q: string
  resources?: Array<'product' | 'collection' | 'page' | 'article' | 'query'>
  limit?: number
  limit_scope?: 'each' | 'all'
  fields?: string
}

export async function predictiveSearch(opts: PredictiveSearchOptions, signal?: AbortSignal): Promise<PredictiveSearchResources> {
  const params = new URLSearchParams()
  params.set('q', opts.q)
  params.set('resources[type]', (opts.resources ?? ['product', 'collection', 'page', 'article']).join(','))
  params.set('resources[limit]', String(opts.limit ?? 6))
  params.set('resources[limit_scope]', opts.limit_scope ?? 'each')
  if (opts.fields) params.set('resources[options][fields]', opts.fields)

  const init: RequestInit = {
    credentials: 'same-origin',
    headers: { 'Accept': 'application/json' }
  }
  if (signal) init.signal = signal
  const res = await fetch(`/search/suggest.json?${params.toString()}`, init)

  if (!res.ok) throw new Error(`Predictive search failed: ${res.status}`)
  return res.json() as Promise<PredictiveSearchResources>
}
