<script setup lang="ts">
import { computed, ref } from 'vue'
import { useCartStore } from '@/stores/cart'

interface Row {
  sku: string
  quantity: number
  status: 'idle' | 'ok' | 'error'
  message?: string
  variantId?: number
}

const props = withDefaults(defineProps<{ rowCount?: number }>(), { rowCount: 5 })

const cart = useCartStore()

const rows = ref<Row[]>(
  Array.from({ length: props.rowCount }, () => ({ sku: '', quantity: 0, status: 'idle' }))
)

const isSubmitting = ref(false)
const submitMessage = ref('')

function addRow() {
  rows.value.push({ sku: '', quantity: 0, status: 'idle' })
}

function removeRow(i: number) {
  rows.value.splice(i, 1)
  if (rows.value.length === 0) addRow()
}

async function lookupSku(sku: string, signal?: AbortSignal): Promise<{ id: number; title: string } | null> {
  if (!sku.trim()) return null
  const init: RequestInit = {
    credentials: 'same-origin',
    headers: { 'Accept': 'application/json' }
  }
  if (signal) init.signal = signal
  const res = await fetch(`/search/suggest.json?q=${encodeURIComponent(sku)}&resources[type]=product&resources[limit]=10&resources[options][fields]=sku`, init)
  if (!res.ok) return null
  const json = await res.json() as { resources?: { results?: { products?: Array<{ id: string | number; title: string; variants?: Array<{ id: number; sku: string }> }> } } }
  const products = json.resources?.results?.products ?? []
  for (const p of products) {
    const variant = p.variants?.find((v) => v.sku?.toLowerCase() === sku.toLowerCase())
    if (variant) return { id: variant.id, title: p.title }
  }
  return null
}

const validRows = computed(() => rows.value.filter((r) => r.sku.trim() && r.quantity > 0))

async function submit() {
  if (validRows.value.length === 0) return
  isSubmitting.value = true
  submitMessage.value = ''

  const items: Array<{ id: number; quantity: number }> = []

  for (const row of rows.value) {
    if (!row.sku.trim() || row.quantity <= 0) {
      row.status = 'idle'
      continue
    }
    const lookup = await lookupSku(row.sku.trim())
    if (lookup) {
      row.variantId = lookup.id
      row.status = 'ok'
      row.message = lookup.title
      items.push({ id: lookup.id, quantity: row.quantity })
    } else {
      row.status = 'error'
      row.message = 'SKU not found'
    }
  }

  if (items.length === 0) {
    isSubmitting.value = false
    return
  }

  try {
    await cart.add(items, true)
    submitMessage.value = `Added ${items.length} line${items.length === 1 ? '' : 's'} to cart`
    rows.value = Array.from({ length: props.rowCount }, () => ({ sku: '', quantity: 0, status: 'idle' }))
  } catch (e) {
    submitMessage.value = (e as Error).message
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <form class="quick-order" @submit.prevent="submit" novalidate>
    <header class="quick-order__head">
      <h2>Quick order</h2>
      <p>Enter SKUs and quantities to add directly to your cart.</p>
    </header>

    <div class="quick-order__table" role="table" aria-label="Quick order entry">
      <div class="quick-order__row quick-order__row--head" role="row">
        <span role="columnheader">SKU</span>
        <span role="columnheader">Quantity</span>
        <span role="columnheader" aria-label="actions"></span>
      </div>

      <div
        v-for="(row, i) in rows"
        :key="i"
        :class="['quick-order__row', `quick-order__row--${row.status}`]"
        role="row"
      >
        <div role="cell">
          <input type="text" v-model="row.sku" placeholder="SKU" autocomplete="off">
          <small v-if="row.message" class="quick-order__msg">{{ row.message }}</small>
        </div>
        <div role="cell">
          <input type="number" v-model.number="row.quantity" min="0" inputmode="numeric" placeholder="0">
        </div>
        <button type="button" class="quick-order__remove" @click="removeRow(i)" aria-label="Remove row">&times;</button>
      </div>
    </div>

    <div class="quick-order__actions">
      <button type="button" class="button button--secondary" @click="addRow">Add row</button>
      <button type="submit" class="button button--primary" :disabled="isSubmitting || validRows.length === 0">
        {{ isSubmitting ? 'Adding…' : `Add ${validRows.length || ''} to cart`.trim() }}
      </button>
    </div>

    <p v-if="submitMessage" class="quick-order__status" role="status">{{ submitMessage }}</p>
  </form>
</template>

<style scoped>
.quick-order { display: grid; gap: 1rem; }
.quick-order__head h2 { font-family: var(--font-heading); font-size: 1.25rem; margin: 0 0 0.25rem; }
.quick-order__head p { margin: 0; color: var(--color-muted-foreground); font-size: 0.875rem; }
.quick-order__table { display: grid; gap: 0.5rem; }
.quick-order__row { display: grid; grid-template-columns: 1fr 120px 40px; gap: 0.5rem; align-items: start; }
.quick-order__row--head { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--color-muted-foreground); }
.quick-order__row input {
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-background);
  color: inherit;
  font-family: inherit;
  width: 100%;
}
.quick-order__row--ok input { border-color: var(--color-success); }
.quick-order__row--error input { border-color: var(--color-danger); }
.quick-order__msg { font-size: 0.75rem; color: var(--color-muted-foreground); margin-top: 0.25rem; display: block; }
.quick-order__row--error .quick-order__msg { color: var(--color-danger); }
.quick-order__row--ok .quick-order__msg { color: var(--color-success); }
.quick-order__remove {
  background: transparent;
  border: 0;
  cursor: pointer;
  color: var(--color-muted-foreground);
  font-size: 1.25rem;
  width: 36px;
  height: 36px;
  align-self: center;
  justify-self: center;
}
.quick-order__remove:hover { color: var(--color-danger); }
.quick-order__actions { display: flex; gap: 0.5rem; flex-wrap: wrap; }
.quick-order__status { margin: 0; color: var(--color-muted-foreground); font-size: 0.875rem; }
</style>
