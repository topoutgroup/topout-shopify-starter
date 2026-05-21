import type { Cart, CartLineItem } from '@/types/shopify'

const ROUTES = {
  get: '/cart.js',
  add: '/cart/add.js',
  change: '/cart/change.js',
  update: '/cart/update.js',
  clear: '/cart/clear.js'
} as const

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    credentials: 'same-origin',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      ...(init?.headers ?? {})
    }
  })

  let payload: unknown = null
  try {
    payload = await res.json()
  } catch {
    /* ignore non-json error bodies */
  }

  if (!res.ok) {
    const description = (payload as { description?: string; message?: string } | null)?.description
      ?? (payload as { message?: string } | null)?.message
      ?? res.statusText
    throw new CartError(description, res.status, payload)
  }

  return payload as T
}

export class CartError extends Error {
  status: number
  payload: unknown
  constructor(message: string, status: number, payload: unknown) {
    super(message)
    this.name = 'CartError'
    this.status = status
    this.payload = payload
  }
}

export function getCart(): Promise<Cart> {
  return request<Cart>(ROUTES.get)
}

export interface AddItem {
  id: number
  quantity?: number
  properties?: Record<string, string>
  selling_plan?: number
}

export function addToCart(items: AddItem | AddItem[]): Promise<{ items: CartLineItem[] }> {
  const body = Array.isArray(items) ? { items } : { items: [items] }
  return request<{ items: CartLineItem[] }>(ROUTES.add, {
    method: 'POST',
    body: JSON.stringify(body)
  })
}

export function changeLine(args: { id?: number; line?: number; key?: string; quantity: number; properties?: Record<string, string> }): Promise<Cart> {
  return request<Cart>(ROUTES.change, {
    method: 'POST',
    body: JSON.stringify(args)
  })
}

export function updateCart(args: { updates?: Record<string, number>; note?: string; attributes?: Record<string, string> }): Promise<Cart> {
  return request<Cart>(ROUTES.update, {
    method: 'POST',
    body: JSON.stringify(args)
  })
}

export function clearCart(): Promise<Cart> {
  return request<Cart>(ROUTES.clear, { method: 'POST' })
}

export function formatMoney(amountCents: number, currency?: string): string {
  const code = currency ?? window.Shopify?.currency?.active ?? 'USD'
  const locale = (window.Shopify?.locale ?? document.documentElement.lang ?? 'en').replace('_', '-')
  return new Intl.NumberFormat(locale, { style: 'currency', currency: code }).format(amountCents / 100)
}
