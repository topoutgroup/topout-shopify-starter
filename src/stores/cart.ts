import { defineStore } from 'pinia'
import { addToCart, changeLine, clearCart, formatMoney, getCart, updateCart, type AddItem } from '@/lib/cart'
import { emit } from '@/lib/eventBus'
import type { Cart, CartLineItem } from '@/types/shopify'

interface CartState {
  cart: Cart | null
  loading: boolean
  error: string | null
}

export const useCartStore = defineStore('cart', {
  state: (): CartState => ({
    cart: null,
    loading: false,
    error: null
  }),

  getters: {
    itemCount(state): number {
      return state.cart?.item_count ?? 0
    },
    items(state): CartLineItem[] {
      return state.cart?.items ?? []
    },
    subtotalFormatted(state): string {
      return formatMoney(state.cart?.total_price ?? 0, state.cart?.currency)
    },
    isEmpty(state): boolean {
      return (state.cart?.item_count ?? 0) === 0
    }
  },

  actions: {
    seed(cart: Cart) {
      this.cart = cart
    },

    async fetch() {
      this.loading = true
      this.error = null
      try {
        this.cart = await getCart()
      } catch (e) {
        this.error = (e as Error).message
      } finally {
        this.loading = false
      }
    },

    async add(items: AddItem | AddItem[], openDrawer = true) {
      this.loading = true
      this.error = null
      try {
        await addToCart(items)
        await this.fetch()
        emit('cart:updated')
        if (openDrawer) emit('cart:open')
      } catch (e) {
        this.error = (e as Error).message
        throw e
      } finally {
        this.loading = false
      }
    },

    async changeQty(key: string, quantity: number) {
      this.loading = true
      try {
        this.cart = await changeLine({ key, quantity })
        emit('cart:updated')
      } catch (e) {
        this.error = (e as Error).message
        throw e
      } finally {
        this.loading = false
      }
    },

    async remove(key: string) {
      return this.changeQty(key, 0)
    },

    async updateNote(note: string) {
      this.loading = true
      try {
        this.cart = await updateCart({ note })
        emit('cart:updated')
      } catch (e) {
        this.error = (e as Error).message
      } finally {
        this.loading = false
      }
    },

    async clear() {
      this.loading = true
      try {
        this.cart = await clearCart()
        emit('cart:updated')
      } catch (e) {
        this.error = (e as Error).message
      } finally {
        this.loading = false
      }
    },

    formatMoney(amount: number): string {
      return formatMoney(amount, this.cart?.currency)
    }
  }
})
