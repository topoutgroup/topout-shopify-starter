<script setup lang="ts">
import { ref } from 'vue'
import { useCartStore } from '@/stores/cart'

const props = defineProps<{
  variantId: number
  hasMultipleVariants?: boolean
  productUrl: string
}>()

const cart = useCartStore()
const status = ref<'idle' | 'loading' | 'ok' | 'error'>('idle')
const message = ref<string>('')

async function quickAdd() {
  if (props.hasMultipleVariants) {
    window.location.href = props.productUrl
    return
  }
  status.value = 'loading'
  try {
    await cart.add({ id: props.variantId, quantity: 1 })
    status.value = 'ok'
    message.value = 'Added'
    setTimeout(() => {
      status.value = 'idle'
      message.value = ''
    }, 1500)
  } catch (e) {
    status.value = 'error'
    message.value = (e as Error).message
  }
}
</script>

<template>
  <button
    type="button"
    class="quick-add"
    :class="[`quick-add--${status}`]"
    :disabled="status === 'loading'"
    @click.stop.prevent="quickAdd"
    :aria-label="hasMultipleVariants ? 'Choose options' : 'Quick add to cart'"
  >
    <template v-if="status === 'loading'">…</template>
    <template v-else-if="status === 'ok'">✓</template>
    <template v-else-if="hasMultipleVariants">Choose options</template>
    <template v-else>+ Add</template>
  </button>
</template>

<style scoped>
.quick-add {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  padding: 0.5rem 0.75rem;
  min-height: 36px;
  background: var(--color-background);
  color: var(--color-foreground);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-size: 0.8125rem;
  font-weight: 500;
  transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease;
}
.quick-add:hover {
  background: var(--color-foreground);
  color: var(--color-background);
  border-color: var(--color-foreground);
}
.quick-add[disabled] { opacity: 0.6; cursor: not-allowed; }
.quick-add--ok {
  background: var(--color-success);
  color: #fff;
  border-color: var(--color-success);
}
.quick-add--error {
  background: var(--color-danger);
  color: #fff;
  border-color: var(--color-danger);
}
</style>
