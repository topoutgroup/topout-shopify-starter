import './css/main.css'
import { register, rescan } from './islands'
import { emit, on } from './lib/eventBus'
import * as cartApi from './lib/cart'
import { predictiveSearch } from './lib/search'
import { useCartStore } from './stores/cart'
import { useUIStore } from './stores/ui'
import { useSearchStore } from './stores/search'
import { createPinia, setActivePinia } from 'pinia'

document.documentElement.classList.remove('no-js')
document.documentElement.classList.add('js')

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('motion-reduce')
}

if (window.Shopify?.designMode) {
  document.documentElement.classList.add('shopify-design-mode')
}

const pinia = createPinia()
setActivePinia(pinia)

register('cart-drawer', () => import('./components/CartDrawer.vue').then((m) => m.default))
register('predictive-search', () => import('./components/PredictiveSearch.vue').then((m) => m.default))
register('product-form', () => import('./components/ProductForm.vue').then((m) => m.default))
register('b2b-quick-order', () => import('./components/B2BQuickOrder.vue').then((m) => m.default))
register('quantity-stepper', () => import('./components/QuantityStepper.vue').then((m) => m.default))
register('quick-add', () => import('./components/QuickAdd.vue').then((m) => m.default))

document.addEventListener('click', (e) => {
  const target = e.target as HTMLElement
  const opener = target.closest<HTMLElement>('[data-action]')
  if (!opener) return

  switch (opener.dataset.action) {
    case 'open-cart':
      e.preventDefault()
      emit('cart:open')
      break
    case 'close-cart':
    case 'close-drawer':
      emit('cart:close')
      emit('search:close')
      emit('menu:close')
      break
    case 'open-search':
      e.preventDefault()
      emit('search:open')
      break
    case 'open-menu':
      e.preventDefault()
      emit('menu:open')
      break
  }
})

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return
  emit('cart:close')
  emit('search:close')
  emit('menu:close')
})

on('cart:updated', () => {
  const cart = useCartStore()
  document.querySelectorAll<HTMLElement>('[data-cart-count]').forEach((el) => {
    const count = cart.itemCount
    el.textContent = String(count)
    el.toggleAttribute('hidden', count === 0)
  })
})

document.addEventListener('shopify:section:load', (e) => {
  if (e.target instanceof HTMLElement) rescan(e.target)
})
document.addEventListener('shopify:block:load', (e) => {
  if (e.target instanceof HTMLElement) rescan(e.target)
})

declare global {
  interface DocumentEventMap {
    'shopify:section:load': CustomEvent
    'shopify:block:load': CustomEvent
  }
  interface Window {
    theme?: ThemeApi
  }
}

/**
 * Public theme API surfaced on `window.theme` for use from
 * shopify/assets/custom.js and any merchant-authored snippets that
 * need to interact with the cart, drawers, or theme events.
 *
 * Events:
 *   'cart:open' | 'cart:close' | 'cart:updated'
 *   'search:open' | 'search:close'
 *   'menu:open' | 'menu:close'
 *
 * Example:
 *   theme.on('cart:updated', () => console.log('cart changed'))
 *   theme.cart.add({ id: 12345, quantity: 1 })
 *   theme.ui.openSearch()
 */
export interface ThemeApi {
  ready: Promise<void>
  on: typeof on
  emit: typeof emit
  cart: {
    api: typeof cartApi
    store: ReturnType<typeof useCartStore>
    open: () => void
    close: () => void
    add: typeof cartApi.addToCart
    refresh: () => Promise<void>
  }
  ui: {
    store: ReturnType<typeof useUIStore>
    openCart: () => void
    closeCart: () => void
    openSearch: () => void
    closeSearch: () => void
    openMenu: () => void
    closeMenu: () => void
  }
  search: {
    store: ReturnType<typeof useSearchStore>
    api: typeof predictiveSearch
  }
  registerIsland: typeof register
}

let readyResolve: () => void
const ready = new Promise<void>((r) => { readyResolve = r })

const cartStore = useCartStore()
const uiStore = useUIStore()
const searchStore = useSearchStore()

const themeApi: ThemeApi = {
  ready,
  on,
  emit,
  cart: {
    api: cartApi,
    store: cartStore,
    open: () => emit('cart:open'),
    close: () => emit('cart:close'),
    add: cartApi.addToCart,
    refresh: () => cartStore.fetch()
  },
  ui: {
    store: uiStore,
    openCart: () => uiStore.openCart(),
    closeCart: () => uiStore.closeCart(),
    openSearch: () => uiStore.openSearch(),
    closeSearch: () => uiStore.closeSearch(),
    openMenu: () => uiStore.openMenu(),
    closeMenu: () => uiStore.closeMenu()
  },
  search: {
    store: searchStore,
    api: predictiveSearch
  },
  registerIsland: register
}

window.theme = themeApi

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    rescan()
    readyResolve()
    document.dispatchEvent(new CustomEvent('theme:ready'))
  })
} else {
  rescan()
  queueMicrotask(() => {
    readyResolve()
    document.dispatchEvent(new CustomEvent('theme:ready'))
  })
}
