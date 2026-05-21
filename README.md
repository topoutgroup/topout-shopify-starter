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

## Architecture

See `AGENTS.md` (also linked as `CLAUDE.md` and `copilot-instructions.md`) for the full Shopify Liquid + theme-blocks coding standards this project follows.

```
.
├── shopify/             # Theme directory (push target)
│   ├── assets/          # Vite output + static assets (gitignored except *static*)
│   ├── blocks/          # Theme blocks — phase 2
│   ├── config/          # Settings schema + data
│   ├── layout/          # theme.liquid
│   ├── locales/         # en.default.json + en.default.schema.json
│   ├── sections/        # Modular sections (group files added phase 3)
│   ├── snippets/        # Reusable liquid + auto-generated vite-tags.liquid
│   └── templates/       # JSON templates
├── src/                 # Frontend source
│   ├── css/main.css     # Tailwind v4 entry with @theme tokens
│   └── main.ts          # Vite entry, will host Vue island registry — phase 5
├── vite.config.ts
├── tsconfig.json
└── eslint.config.js
```

## Roadmap

- **Phase 1** ✓ Foundation — Vite, Tailwind v4, modernized layout, color schemes, settings, locales
- **Phase 2** Theme blocks library — atomic blocks (text, image, button, group, product-*, collection-*)
- **Phase 3** Sections — populate empty `main-*`, add header/footer/aside section groups, merchandising sections
- **Phase 4** Customer accounts (JSON conversion), metaobject templates, B2B blocks
- **Phase 5** Vue islands — Pinia store, cart drawer, predictive search, product form, B2B quick-order

## License

MIT
