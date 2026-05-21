import { createApp, type App, type Component } from 'vue'
import { createPinia, type Pinia } from 'pinia'

const registry = new Map<string, () => Promise<Component>>()

export function register(name: string, loader: () => Promise<Component>): void {
  registry.set(name, loader)
}

let sharedPinia: Pinia | null = null

function getPinia(): Pinia {
  if (!sharedPinia) sharedPinia = createPinia()
  return sharedPinia
}

const mounted = new WeakSet<HTMLElement>()

async function mount(host: HTMLElement): Promise<void> {
  if (mounted.has(host)) return
  const name = host.dataset.component
  if (!name) return

  const loader = registry.get(name)
  if (!loader) {
    if (import.meta.env.DEV) console.warn(`[vue-island] no component registered for "${name}"`)
    return
  }

  let props: Record<string, unknown> = {}
  if (host.dataset.props) {
    try {
      props = JSON.parse(host.dataset.props)
    } catch (e) {
      console.warn(`[vue-island] invalid data-props on "${name}"`, e)
    }
  }

  mounted.add(host)

  const Component = await loader()
  const app: App = createApp(Component, props)
  app.use(getPinia())
  host.innerHTML = ''
  app.mount(host)

  ;(host as HTMLElement & { __vueApp?: App }).__vueApp = app
}

let io: IntersectionObserver | null = null
if (typeof IntersectionObserver !== 'undefined') {
  io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          io?.unobserve(entry.target)
          void mount(entry.target as HTMLElement)
        }
      }
    },
    { rootMargin: '200px' }
  )
}

function shouldMountImmediately(host: HTMLElement): boolean {
  return host.dataset.eager === 'true'
}

function observe(host: HTMLElement): void {
  if (!io || shouldMountImmediately(host)) {
    void mount(host)
    return
  }
  io.observe(host)
}

class VueIslandElement extends HTMLElement {
  connectedCallback() {
    observe(this)
  }
  disconnectedCallback() {
    const app = (this as HTMLElement & { __vueApp?: App }).__vueApp
    if (app) app.unmount()
  }
}

if (!customElements.get('vue-island')) {
  customElements.define('vue-island', VueIslandElement)
}

export function rescan(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('vue-island, [data-component]').forEach((el) => {
    if (el.tagName.toLowerCase() === 'vue-island' || el.hasAttribute('data-component')) {
      observe(el)
    }
  })
}
