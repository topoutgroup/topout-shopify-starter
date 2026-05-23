# Topout Shopify Starter

Theme-blocks-first Liquid + Vue islands + Tailwind v4, built for Shopify Plus and heavy custom builds.

Originally forked from [uicrooks/shopify-theme-lab](https://github.com/uicrooks/shopify-theme-lab) (v4 branch). Modernized to align with Shopify's current theme architecture (theme blocks, section groups, color scheme groups, metaobject templates) and contemporary frontend tooling (Vite, Tailwind v4, TypeScript, Pinia).

## Stack

- **Liquid** with `{% schema %}` theme blocks, section groups, color scheme groups, LiquidDoc
- **Vue 3** as interactive islands only (cart drawer, predictive search, product configurator, B2B widgets) — phase 5
- **Pinia** for global state — phase 5
- **Tailwind v4** with CSS-first config via `@theme`
- **Vite 5** as bundler with Shopify-aware manifest plugin that emits `snippets/vite-tags.liquid`
- **TypeScript** strict mode
- **Shopify CLI** for `theme dev`, `theme push`, `theme check`

## Requirements

- Node 20+
- [Shopify CLI](https://shopify.dev/themes/tools/cli)

## Quick start

```sh
npm install
npm run dev          # runs shopify theme dev + vite watch
npm run build        # build assets, regenerate snippets/vite-tags.liquid
npm run deploy       # build + theme push
npm run deploy:new   # build + push as unpublished theme
npm run lint         # eslint + stylelint + theme check
npm run types        # vue-tsc strict type check
```

## GitHub Actions pipeline

This repo ships with a production-ready Shopify theme pipeline. It keeps the repo as the source of truth, builds Vite assets from `src/`, deploys the generated `shopify/` theme directory with Shopify CLI, and uses Release Please to manage the theme version.

### What the pipeline does

| Workflow | Trigger | Purpose |
| - | - | - |
| `CI` | Pull requests and pushes to `main` | Installs dependencies, runs lint/typecheck/build, runs Shopify Theme Check, and uploads the built `shopify/` directory as an artifact |
| `PR Theme Preview` | PR opened/updated/closed | Creates or updates an unpublished Shopify preview theme, comments the preview URL on the PR, runs Playwright smoke screenshots and Lighthouse CI, and deletes the preview theme when the PR closes |
| `Deploy Staging Theme` | Push to `main` or manual run | Builds and pushes to the configured staging theme ID |
| `Release Please` | Push to `main` | Opens/updates the release PR, bumps `package.json` and `shopify/config/settings_schema.json` `theme_version`, updates `CHANGELOG.md`, and creates GitHub releases |
| `Deploy Production Theme` | Published GitHub release or manual run | Builds from the release tag/ref, packages a Shopify ZIP, attaches the ZIP to the GitHub release, and pushes to the configured production theme |
| `Theme Drift Check` | Weekly or manual run | Pulls the live Shopify theme and opens/updates a `theme-drift` issue if files differ from the repo build |

### Setup checklist

1. Create a Shopify CLI token for the client store.
   Use the Shopify Theme Access app or a custom app token with theme read/write access. Store it in GitHub as `SHOPIFY_CLI_THEME_TOKEN`.

2. Create target themes in Shopify.
   Keep one unpublished theme for staging and decide which theme ID production deploys should update. For safer launches, make production an unpublished release theme and publish manually from Shopify admin.

3. Add GitHub repository secrets.

```text
SHOPIFY_CLI_THEME_TOKEN      # Theme Access password or Admin API token
SHOPIFY_STORE                # example: client-store.myshopify.com
SHOPIFY_STAGING_THEME_ID     # unpublished staging theme ID
SHOPIFY_PRODUCTION_THEME_ID  # production/live or release theme ID
```

4. Add optional GitHub repository secrets.

```text
SHOPIFY_LIVE_THEME_ID        # used for drift checks; defaults to SHOPIFY_PRODUCTION_THEME_ID
RELEASE_PLEASE_TOKEN         # PAT recommended so Release Please releases can trigger deploy workflows
```

5. Create GitHub environments.
   Add `staging` and `production` environments under repository settings. Put required reviewers on `production` if live deploys should require approval.

6. Protect `main`.
   Require the `CI` workflow before merging. For client projects, also require PR review before merge.

7. Use Conventional Commits.
   Release Please determines version bumps from commit messages:

```text
fix: correct cart drawer close state      # patch
feat: add B2B quick order block           # minor
feat!: replace product form API           # major
```

### Optional variables

Set these as GitHub repository variables when a client store needs custom checks:

```text
SHOPIFY_SMOKE_PATHS          # Playwright paths, default: /,/collections/all,/cart,/search?q=test
SHOPIFY_LIGHTHOUSE_PATHS     # Lighthouse paths, default: /,/collections/all,/cart
SHOPIFY_VISUAL_REGRESSION    # set true after Playwright screenshot baselines are committed
SHOPIFY_RUN_LIGHTHOUSE       # set false to disable Lighthouse on PR previews
```

### Operating notes

- PR preview themes count against the store's theme limit. The cleanup job deletes the preview theme when a PR closes, but stale themes may need manual cleanup if a workflow is canceled or credentials change.
- Playwright smoke tests preserve Shopify preview query parameters, so `/cart` and collection/product paths are tested against the unpublished preview theme instead of the live theme.
- Lighthouse is configured as a smoke signal. It warns on performance, best practices, and SEO score drops, and errors on accessibility below the configured threshold.
- Drift checks are visibility-only. They open or update an issue but do not automatically commit or overwrite Shopify admin/theme-editor changes.
- The production workflow uploads a ZIP artifact and attaches it to GitHub releases. Shopify names the ZIP from `theme_name` and `theme_version` in `shopify/config/settings_schema.json`.
- If `RELEASE_PLEASE_TOKEN` is omitted, Release Please uses `GITHUB_TOKEN`. GitHub suppresses workflow triggers caused by `GITHUB_TOKEN`, so production deploys from release creation may need to be run manually.

## Architecture

See `AGENTS.md` (also linked as `CLAUDE.md` and `copilot-instructions.md`) for the full Shopify Liquid + theme-blocks coding standards this project follows.

```
.
├── shopify/             # Theme directory (push target)
│   ├── assets/          # Vite build output + static assets
│   │   ├── custom.js    # Your scratch file for theme behavior
│   │   └── custom.css   # Your scratch stylesheet
│   ├── blocks/          # Theme blocks (atomic, product-*, collection-*, b2b-*)
│   ├── config/          # Settings schema + data
│   ├── layout/          # theme.liquid
│   ├── locales/         # en.default.json + en.default.schema.json
│   ├── sections/        # Sections + section groups + custom-liquid
│   ├── snippets/        # Reusable liquid + auto-generated vite-tags.liquid
│   └── templates/       # JSON templates (customers/, metaobject/, *.b2b.json)
├── src/                 # Frontend source (Vue islands)
│   ├── components/      # Vue components mounted via <vue-island>
│   ├── stores/          # Pinia stores (cart, ui, search)
│   ├── lib/             # cart AJAX client, predictive search, event bus
│   ├── types/           # TypeScript types
│   ├── css/main.css     # Tailwind v4 entry with @theme tokens
│   ├── islands.ts       # Custom-element + lazy registry
│   └── main.ts          # Vite entry — exposes window.theme
├── vite.config.ts
├── tsconfig.json
└── eslint.config.js
```

## Extending the theme without touching `src/`

Three drop-in surfaces let you add functionality without editing any of the framework code.

### 1. `shopify/assets/custom.js` and `custom.css`

Loaded after the Vite bundle. Use these for one-off behavior and CSS overrides. The full `window.theme` API is documented at the top of `custom.js`. Examples:

```js
document.addEventListener('theme:ready', () => {
  theme.on('cart:updated', () => {
    window.dataLayer?.push({ event: 'cart_updated', count: theme.cart.store.itemCount })
  })

  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-add-to-cart]')
    if (!btn) return
    e.preventDefault()
    await theme.cart.add({ id: parseInt(btn.dataset.variantId), quantity: 1 })
  })
})
```

Available events: `cart:open|close|updated`, `search:open|close`, `menu:open|close`. A `theme:ready` DOM event fires once the runtime has booted.

### 2. Custom Liquid section

Add a "Custom Liquid" section anywhere via the theme editor and paste Liquid, HTML, or app embed code directly. Useful for merchant-driven landing-page snippets, ad-hoc third-party widgets, or rapid prototyping.

### 3. App extensions

Every commerce-facing section accepts `@app` blocks (`main-product`, `main-collection`, `main-cart`, `main-search`, `main-index`, `main-page`, `main-blog`, `main-article`, `main-list-collections`, `rich-text`, `image-with-text`, `metaobject`, `featured-product`, `featured-collection`, `newsletter`, `video`). Apps with theme app extensions can drop blocks into these surfaces from the merchant's Shopify admin without code changes. The `apps` section also exists as a dedicated drop-anywhere passthrough.

App embeds (floating widgets, scripts injected at `</body>`) work automatically with section groups via `{{ content_for_header }}` and Shopify's built-in app-block injection.

### 4. Shopify Customer Account web components

The theme supports both customer account modes:

- **Classic customer accounts** — phase-4 sections at `templates/customers/*.json` (`main-customer-login`, `main-customer-account`, `main-customer-order`, `main-customer-addresses`) render the full classic experience.
- **New Customer Accounts (NCA)** — Shopify hosts the account routes externally. `routes.account_url` resolves to the right place automatically; the header link works in either mode.

Four theme blocks expose Shopify's Customer Account web components for inline embedding on any page (homepage, product page, custom landing) where the merchant wants account-aware content:

- `customer-greeting` — pure-Liquid greeting + account menu (no web component dependency, works on both modes)
- `customer-orders` — wraps `<shopify-customer-orders>` with a Classic-Liquid fallback list
- `customer-addresses` — wraps `<shopify-customer-addresses>` with a Classic-Liquid fallback list
- `customer-account` — generic wrapper. Set the `component_tag` to any current Customer Account web component (`shopify-customer-orders`, `shopify-customer-addresses`, future additions); fallback HTML renders when the component is not registered

Shopify auto-injects the matching web component scripts via `{{ content_for_header }}` when the feature is enabled on the shop, so no theme-side script wiring is required.

### 5. Shopify AI block builder (Sidekick / Magic)

The theme follows the conventions Shopify's AI block builder expects when generating new blocks for merchants:

- Theme blocks live in `shopify/blocks/` with `{% schema %}`, scoped `{% stylesheet %}`, and LiquidDoc headers — the AI builds new blocks following these same patterns
- A consistent CSS variable design system is exposed (`--color-*`, `--font-*`, `--radius-*`, `--page-width`, `--section-spacing`) so AI-generated styles inherit branding without hardcoded values
- Every major section accepts `@theme` blocks, giving the AI insertion points across `main-product`, `main-collection`, `main-cart`, `main-search`, `main-index`, `main-page`, `main-blog`, `main-article`, `main-list-collections`, `rich-text`, `image-with-text`, `metaobject`, `featured-product`, `featured-collection`, `newsletter`, and `video`
- Sections with deliberately fixed block structures (`slideshow` → slides, `multicolumn` → columns, `collapsible-content` → rows, `announcement-bar` → messages, `header`/`footer` → menu/text/newsletter/social) keep their typed blocks so generated content does not break the layout

## Conversion-oriented blocks and sections

In addition to the structural sections / blocks, the starter ships ready-to-use commerce surfaces:

| Surface | What it does |
| - | - |
| `blocks/free-shipping-bar` | Progress bar toward a merchant-set free-shipping threshold |
| `blocks/cart-discount` | Discount code input on cart / cart drawer with active-code chips |
| `blocks/product-selling-plan` | Subscription / prepaid selling plan picker (auto-detects `product.selling_plan_groups`) |
| `blocks/pickup-availability` | Local-pickup status using `<shopify-pickup-availability>` + SSR fallback |
| `blocks/bundle-components` | Native bundle component list (auto-detects `product.requires_components`) |
| `blocks/combined-listing-picker` | Sibling-product swatch grid for [Combined Listings](https://help.shopify.com/en/manual/products/combined-listings-app) parents |
| `blocks/quick-add` | One-click add Vue island for product cards / collection grids |
| `blocks/mega-menu` | Multi-column dropdown with images + featured product for the header |
| `blocks/shop-pay-installments` | Shop Pay installment messaging via `<shopify-payment-terms>` |
| `sections/product-recommendations` | `/recommendations/products.json` related-products grid (PDP) |
| `sections/recently-viewed` | `localStorage`-backed history grid (any page) |
| `templates/gift_card.liquid` | Printable gift card with QR + Apple Wallet pass + branded styling |
| Visual filters | `main-collection` facets auto-render swatch images + colors when `filter.values[].image` / `swatch.color` / `swatch.image` are set in [Shopify's Search & Discovery app](https://help.shopify.com/en/manual/online-store/search-and-discovery/filters#visual-filters) |
| Hreflang tags | `snippets/meta-tags.liquid` emits `<link rel="alternate" hreflang>` for every `localization.available_languages` entry |

## High-variant products and Combined Listings

- The default `product-variant-picker` block auto-switches any option with more values than the configured threshold (default 15) to a native `<select>` dropdown. Keeps PDPs usable on configurators with dozens of sizes / materials / specs without overflowing the layout. Override per-product by changing the threshold or forcing `style: dropdown` in the block settings.
- For products with more variants than Shopify's per-product cap (currently 100), use Shopify's [Combined Listings app](https://help.shopify.com/en/manual/products/combined-listings-app). The starter ships a `combined-listing-picker` block that reads `product.metafields.shopify.combined_listing` and renders sibling-product swatches or pills on the parent listing. The block is included in `main-product`'s default block order; it renders nothing on regular (non-parent) products, so there's no behavioral change for normal PDPs.
- The Vue `ProductForm.vue` island auto-resolves the active variant from option-value state via a JS lookup against the product JSON, so reactive variant resolution scales beyond what radio-button enumeration would.

## Theme presets / style variants

`config/settings_data.json` ships with the `current` + `presets` structure Shopify themes need to expose multiple brand looks in the editor. Three presets are included as starting points:

- **Default** — neutral light + dark color scheme pair, balanced typography, drawer cart
- **Bold** — saturated brand palette, larger type scale (1.414), wider page width, squared corners
- **Minimal** — Helvetica, tight type scale, no animations, minimal product-card chrome

To add your own preset, copy the structure of any existing preset block, give it a name, and edit the settings. The new preset appears in the theme editor's "Theme settings" picker for merchants to switch with one click.

## Architecture phases

- **Phase 1** ✓ Foundation — Vite, Tailwind v4, modernized layout, color schemes, settings, locales
- **Phase 2** ✓ Theme blocks library — atomic blocks, product-* blocks, collection-card
- **Phase 3** ✓ Sections — populated `main-*`, header/footer/aside section groups, merchandising
- **Phase 4** ✓ Customer accounts (JSON), metaobject templates, B2B blocks
- **Phase 5** ✓ Vue islands — Pinia stores, cart drawer, predictive search, product form, B2B quick-order

## License

MIT
