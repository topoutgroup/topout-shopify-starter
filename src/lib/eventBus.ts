type EventMap = {
  'cart:open': void
  'cart:close': void
  'cart:updated': void
  'search:open': void
  'search:close': void
  'menu:open': void
  'menu:close': void
}

type EventName = keyof EventMap
type Handler<E extends EventName> = (payload: EventMap[E]) => void

const target = new EventTarget()

export function on<E extends EventName>(event: E, handler: Handler<E>): () => void {
  const wrapped = (e: Event) => handler((e as CustomEvent).detail as EventMap[E])
  target.addEventListener(event, wrapped)
  return () => target.removeEventListener(event, wrapped)
}

export function emit<E extends EventName>(event: E, payload?: EventMap[E]): void {
  target.dispatchEvent(new CustomEvent(event, { detail: payload }))
}
