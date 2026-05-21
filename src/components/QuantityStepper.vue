<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  modelValue: number
  min?: number
  max?: number
  size?: 'sm' | 'md'
  ariaLabel?: string
}>(), {
  min: 0,
  max: 999,
  size: 'md',
  ariaLabel: 'Quantity'
})

const emit = defineEmits<{
  'update:modelValue': [value: number]
  'change': [value: number]
}>()

const canDecrease = computed(() => props.modelValue > props.min)
const canIncrease = computed(() => props.modelValue < props.max)

function set(next: number) {
  const clamped = Math.max(props.min, Math.min(props.max, next))
  emit('update:modelValue', clamped)
  emit('change', clamped)
}
</script>

<template>
  <div class="qty" :class="`qty--${size}`" :aria-label="ariaLabel">
    <button type="button" :disabled="!canDecrease" @click="set(modelValue - 1)" aria-label="Decrease">&minus;</button>
    <input
      type="number"
      :value="modelValue"
      :min="min"
      :max="max"
      inputmode="numeric"
      @change="set(parseInt(($event.target as HTMLInputElement).value, 10) || 0)"
    >
    <button type="button" :disabled="!canIncrease" @click="set(modelValue + 1)" aria-label="Increase">&plus;</button>
  </div>
</template>

<style scoped>
.qty {
  display: inline-grid;
  grid-template-columns: 32px 1fr 32px;
  align-items: center;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}
.qty--md { grid-template-columns: 40px 1fr 40px; }
.qty button {
  background: transparent;
  border: 0;
  cursor: pointer;
  height: 100%;
  font-size: 1rem;
  line-height: 1;
}
.qty button[disabled] { opacity: 0.4; cursor: not-allowed; }
.qty input {
  border: 0;
  width: 44px;
  text-align: center;
  background: transparent;
  font-size: 0.875rem;
  -moz-appearance: textfield;
}
.qty input::-webkit-outer-spin-button,
.qty input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.qty--md input { font-size: 1rem; width: 56px; }
.qty--md { min-height: 44px; }
.qty--sm { min-height: 32px; }
</style>
