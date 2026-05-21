import './css/main.css'
import { register, rescan } from './islands'
import { emit, on } from './lib/eventBus'
import { useCartStore } from './stores/cart'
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
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => rescan())
} else {
  rescan()
}
