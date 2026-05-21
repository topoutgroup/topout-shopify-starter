<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useCartStore } from '@/stores/cart'
import { useUIStore } from '@/stores/ui'
import { on } from '@/lib/eventBus'
import QuantityStepper from './QuantityStepper.vue'
import type { Cart } from '@/types/shopify'

const props = defineProps<{ initialCart?: Cart }>()

const cart = useCartStore()
const ui = useUIStore()

const dialog = ref<HTMLDialogElement | null>(null)

onMounted(() => {
  if (props.initialCart) cart.seed(props.initialCart)
  else void cart.fetch()

  on('cart:open', () => ui.openCart())
  on('cart:close', () => ui.closeCart())
})

watch(() => ui.cartOpen, (open) => {
  if (open) void cart.fetch()
})

const note = ref('')
watch(() => cart.cart?.note, (n) => { note.value = n ?? '' }, { immediate: true })

let noteTimer: number | undefined
function onNote() {
  window.clearTimeout(noteTimer)
  noteTimer = window.setTimeout(() => void cart.updateNote(note.value), 400)
}

const showNoteField = computed(() => {
  const meta = document.querySelector('meta[name="cart-show-note"]')
  return meta?.getAttribute('content') === 'true'
})

const rootUrl = computed(() => window.Shopify?.routes?.root ?? '/')
</script>

<template>
  <div class="drawer" :class="{ 'drawer--open': ui.cartOpen }" :aria-hidden="!ui.cartOpen">
    <div class="drawer__overlay" @click="ui.closeCart" tabindex="-1"></div>
    <aside class="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title" ref="dialog">
      <header class="drawer__header">
        <h2 id="cart-drawer-title" class="drawer__title">Your cart ({{ cart.itemCount }})</h2>
        <button type="button" class="drawer__close" @click="ui.closeCart" aria-label="Close">&times;</button>
      </header>

      <div class="drawer__body">
        <div v-if="cart.isEmpty" class="cart-drawer__empty">
          <p>Your cart is empty</p>
          <a :href="rootUrl" class="button button--primary" @click="ui.closeCart">Continue shopping</a>
        </div>

        <ul v-else class="cart-drawer__items" role="list">
          <li v-for="line in cart.items" :key="line.key" class="cart-drawer__item">
            <a :href="line.url" class="cart-drawer__media">
              <img v-if="line.image" :src="`${line.image}&width=200`" :alt="line.product_title" loading="lazy" width="80" height="80">
            </a>
            <div class="cart-drawer__details">
              <a :href="line.url" class="cart-drawer__title">{{ line.product_title }}</a>
              <p v-if="line.variant_title" class="cart-drawer__variant">{{ line.variant_title }}</p>
              <p v-if="line.selling_plan_allocation" class="cart-drawer__sub">{{ line.selling_plan_allocation.selling_plan.name }}</p>
              <div class="cart-drawer__row">
                <QuantityStepper
                  size="sm"
                  :model-value="line.quantity"
                  :min="0"
                  @change="(q: number) => cart.changeQty(line.key, q)"
                />
                <span class="cart-drawer__line-price">{{ cart.formatMoney(line.final_line_price) }}</span>
              </div>
              <button type="button" class="cart-drawer__remove" @click="cart.remove(line.key)">Remove</button>
            </div>
          </li>
        </ul>
      </div>

      <footer v-if="!cart.isEmpty" class="drawer__footer">
        <details v-if="showNoteField" class="cart-drawer__note">
          <summary>Add a note</summary>
          <textarea v-model="note" rows="3" @input="onNote"></textarea>
        </details>

        <div class="cart-drawer__subtotal">
          <span>Subtotal</span>
          <strong>{{ cart.subtotalFormatted }}</strong>
        </div>
        <p class="cart-drawer__taxes">Taxes and shipping calculated at checkout</p>

        <form action="/cart" method="post" novalidate>
          <button type="submit" name="checkout" class="button button--primary cart-drawer__checkout">Checkout</button>
        </form>
      </footer>
    </aside>
  </div>
</template>

<style scoped>
.drawer {
  position: fixed;
  inset: 0;
  z-index: 90;
  pointer-events: none;
  visibility: hidden;
}
.drawer--open { pointer-events: auto; visibility: visible; }
.drawer__overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  opacity: 0;
  transition: opacity 200ms ease;
}
.drawer--open .drawer__overlay { opacity: 1; }
.drawer__panel {
  position: absolute;
  top: 0;
  bottom: 0;
  right: 0;
  background: var(--color-background);
  color: var(--color-foreground);
  width: min(440px, 100vw);
  display: grid;
  grid-template-rows: auto 1fr auto;
  box-shadow: -8px 0 32px rgba(0, 0, 0, 0.12);
  transform: translateX(100%);
  transition: transform 250ms ease;
}
.drawer--open .drawer__panel { transform: translateX(0); }
.drawer__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--color-border);
}
.drawer__title { margin: 0; font-size: 1.125rem; }
.drawer__close {
  background: transparent;
  border: 0;
  font-size: 1.5rem;
  cursor: pointer;
  width: 36px;
  height: 36px;
  color: inherit;
}
.drawer__body { overflow-y: auto; padding: 1rem 1.25rem; }
.drawer__footer { padding: 1rem 1.25rem; border-top: 1px solid var(--color-border); display: grid; gap: 0.75rem; }
.cart-drawer__empty { display: grid; gap: 1rem; place-items: center; padding: 3rem 1rem; text-align: center; }
.cart-drawer__items { list-style: none; padding: 0; margin: 0; display: grid; gap: 1rem; }
.cart-drawer__item {
  display: grid;
  grid-template-columns: 80px 1fr;
  gap: 0.75rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--color-border);
}
.cart-drawer__item:last-child { border-bottom: 0; }
.cart-drawer__media img { width: 80px; height: 80px; object-fit: cover; border-radius: var(--radius-sm); }
.cart-drawer__details { display: grid; gap: 0.25rem; }
.cart-drawer__title { color: inherit; font-weight: 500; text-decoration: none; }
.cart-drawer__variant, .cart-drawer__sub { color: var(--color-muted-foreground); font-size: 0.8125rem; margin: 0; }
.cart-drawer__row { display: flex; justify-content: space-between; align-items: center; margin-top: 0.25rem; }
.cart-drawer__remove { background: transparent; border: 0; color: var(--color-muted-foreground); font-size: 0.75rem; padding: 0; cursor: pointer; text-align: left; text-decoration: underline; margin-top: 0.25rem; justify-self: start; }
.cart-drawer__remove:hover { color: var(--color-danger); }
.cart-drawer__subtotal { display: flex; justify-content: space-between; align-items: baseline; font-size: 1.125rem; }
.cart-drawer__taxes { margin: 0; color: var(--color-muted-foreground); font-size: 0.8125rem; }
.cart-drawer__checkout { width: 100%; }
.cart-drawer__note textarea {
  width: 100%;
  min-height: 60px;
  padding: 0.5rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-background);
  color: inherit;
  font-family: inherit;
}
</style>
