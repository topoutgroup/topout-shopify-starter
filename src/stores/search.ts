import { defineStore } from 'pinia'
import { predictiveSearch } from '@/lib/search'
import type { PredictiveSearchResources } from '@/types/shopify'

interface SearchState {
  query: string
  results: PredictiveSearchResources['results'] | null
  loading: boolean
  error: string | null
  controller: AbortController | null
}

export const useSearchStore = defineStore('search', {
  state: (): SearchState => ({
    query: '',
    results: null,
    loading: false,
    error: null,
    controller: null
  }),

  getters: {
    hasResults(state): boolean {
      if (!state.results) return false
      return Object.values(state.results).some((arr) => Array.isArray(arr) && arr.length > 0)
    }
  },

  actions: {
    async run(q: string, opts?: { limit?: number }) {
      this.query = q
      if (!q.trim()) {
        this.results = null
        return
      }
      this.controller?.abort()
      this.controller = new AbortController()
      this.loading = true
      this.error = null
      try {
        const data = await predictiveSearch(
          { q, limit: opts?.limit ?? 6 },
          this.controller.signal
        )
        this.results = data.results
      } catch (e) {
        if ((e as Error).name !== 'AbortError') {
          this.error = (e as Error).message
        }
      } finally {
        this.loading = false
      }
    },

    reset() {
      this.query = ''
      this.results = null
      this.error = null
      this.controller?.abort()
      this.controller = null
    }
  }
})
