export interface MoneyV2 {
  amount: number
  currency_code: string
}

export interface CartLineItemImage {
  src: string
  alt: string | null
  width: number
  height: number
}

export interface CartLineItem {
  key: string
  id: number
  product_id: number
  variant_id: number
  url: string
  title: string
  product_title: string
  variant_title: string | null
  vendor: string
  quantity: number
  price: number
  original_price: number
  discounted_price: number
  line_price: number
  original_line_price: number
  final_line_price: number
  image: string | null
  featured_image?: CartLineItemImage
  options_with_values: Array<{ name: string; value: string }>
  properties: Record<string, string> | null
  selling_plan_allocation?: {
    selling_plan: { id: number; name: string }
  }
}

export interface Cart {
  token: string
  note: string | null
  attributes: Record<string, string>
  total_price: number
  total_weight: number
  item_count: number
  items: CartLineItem[]
  requires_shipping: boolean
  currency: string
  items_subtotal_price: number
  cart_level_discount_applications: unknown[]
}

export interface PredictiveSearchResources {
  results: {
    products?: PredictiveProduct[]
    collections?: PredictiveCollection[]
    pages?: PredictivePage[]
    articles?: PredictiveArticle[]
    queries?: Array<{ text: string; styled_text: string; url: string }>
  }
}

export interface PredictiveProduct {
  id: string | number
  title: string
  url: string
  vendor: string
  image?: string
  price: string
  compare_at_price?: string | null
  available: boolean
}

export interface PredictiveCollection {
  id: string | number
  title: string
  url: string
  image?: string
}

export interface PredictivePage {
  id: string | number
  title: string
  url: string
  body: string
}

export interface PredictiveArticle {
  id: string | number
  title: string
  url: string
  image?: string
  summary_html?: string
}

declare global {
  interface Window {
    Shopify?: {
      designMode?: boolean
      routes?: {
        root: string
        cart: string
        cart_add: string
        cart_change: string
        cart_update: string
        cart_clear: string
        predictive_search: string
        account: string
        account_login: string
        account_logout: string
        account_register: string
        account_addresses: string
        account_recover: string
        search: string
        all_products_collection: string
      }
      locale?: string
      currency?: { active: string; rate: string }
    }
  }
}
