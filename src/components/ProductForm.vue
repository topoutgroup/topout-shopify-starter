<script setup lang="ts">
import { computed, ref } from 'vue'
import { useCartStore } from '@/stores/cart'
import { emit as bus } from '@/lib/eventBus'
import QuantityStepper from './QuantityStepper.vue'

interface ProductVariant {
  id: number
  title: string
  option1: string | null
  option2: string | null
  option3: string | null
  available: boolean
  price: number
  compare_at_price: number | null
  sku: string
  featured_image?: { src: string; alt: string | null }
}

interface ProductOption {
  name: string
  position: number
  values: string[]
}

interface ProductData {
  id: number
  title: string
  options: ProductOption[]
  variants: ProductVariant[]
  selected_variant_id?: number
}

const props = defineProps<{
  product: ProductData
  showQuantity?: boolean
  showDynamicCheckout?: boolean
}>()

const cart = useCartStore()
const quantity = ref(1)

const selectedOptions = ref<Record<string, string>>(
  Object.fromEntries(
    props.product.options.map((opt) => {
      const initial = props.product.variants.find((v) => v.id === props.product.selected_variant_id)
      const optionKey = `option${opt.position}` as 'option1' | 'option2' | 'option3'
      return [opt.name, initial?.[optionKey] ?? opt.values[0] ?? '']
    })
  )
)

const selectedVariant = computed<ProductVariant | undefined>(() => {
  return props.product.variants.find((variant) =>
    props.product.options.every((opt) => {
      const optionKey = `option${opt.position}` as 'option1' | 'option2' | 'option3'
      return variant[optionKey] === selectedOptions.value[opt.name]
    })
  )
})

const available = computed(() => selectedVariant.value?.available ?? false)

const status = ref<'idle' | 'loading' | 'error'>('idle')
const errorMessage = ref<string>('')

async function submit() {
  if (!selectedVariant.value) return
  status.value = 'loading'
  errorMessage.value = ''
  try {
    await cart.add({ id: selectedVariant.value.id, quantity: quantity.value })
    status.value = 'idle'
    bus('cart:open')
  } catch (e) {
    status.value = 'error'
    errorMessage.value = (e as Error).message
  }
}

defineExpose({ selectedVariant, selectedOptions })
</script>

<template>
  <form class="product-form" @submit.prevent="submit" novalidate>
    <fieldset v-for="opt in product.options" :key="opt.name" class="product-form__option">
      <legend class="product-form__legend">
        <span class="product-form__label">{{ opt.name }}</span>
        <span class="product-form__value">{{ selectedOptions[opt.name] }}</span>
      </legend>

      <div class="product-form__pills">
        <label v-for="value in opt.values" :key="value" class="product-form__pill">
          <input
            type="radio"
            :name="opt.name"
            :value="value"
            v-model="selectedOptions[opt.name]"
          >
          <span>{{ value }}</span>
        </label>
      </div>
    </fieldset>

    <div v-if="showQuantity ?? true" class="product-form__qty">
      <label>Quantity</label>
      <QuantityStepper v-model="quantity" :min="1" />
    </div>

    <button
      type="submit"
      class="button button--primary product-form__atc"
      :disabled="!available || status === 'loading'"
    >
      <template v-if="status === 'loading'">Adding…</template>
      <template v-else-if="!available">Sold out</template>
      <template v-else>Add to cart &mdash; {{ cart.formatMoney(selectedVariant?.price ?? 0) }}</template>
    </button>

    <p v-if="status === 'error'" class="product-form__error" role="alert">{{ errorMessage }}</p>
  </form>
</template>

<style scoped>
.product-form { display: grid; gap: 1rem; }
.product-form__option { border: 0; padding: 0; margin: 0; }
.product-form__legend {
  display: flex;
  gap: 0.5rem;
  align-items: baseline;
  margin-bottom: 0.5rem;
}
.product-form__label { font-weight: 600; font-size: 0.875rem; }
.product-form__value { color: var(--color-muted-foreground); font-size: 0.875rem; }
.product-form__pills { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.product-form__pill input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}
.product-form__pill span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 40px;
  padding: 0.5rem 0.875rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-size: 0.875rem;
}
.product-form__pill:hover span { border-color: var(--color-accent); }
.product-form__pill input:checked + span {
  border-color: var(--color-accent);
  color: var(--color-accent);
}
.product-form__qty { display: grid; gap: 0.5rem; }
.product-form__qty label { font-weight: 600; font-size: 0.875rem; }
.product-form__atc { width: 100%; }
.product-form__error {
  margin: 0;
  padding: 0.5rem 0.75rem;
  border-radius: var(--radius-sm);
  background: color-mix(in oklch, var(--color-danger), transparent 88%);
  color: var(--color-danger);
  font-size: 0.875rem;
}
</style>
