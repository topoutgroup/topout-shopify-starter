import './css/main.css'

declare global {
  interface Window {
    Shopify?: {
      designMode?: boolean
      routes?: Record<string, string>
      locale?: string
    }
  }
}

document.documentElement.classList.remove('no-js')
document.documentElement.classList.add('js')

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('motion-reduce')
}

if (window.Shopify?.designMode) {
  document.documentElement.classList.add('shopify-design-mode')
}

export {}
