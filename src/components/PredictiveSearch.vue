<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useSearchStore } from '@/stores/search'
import { useUIStore } from '@/stores/ui'
import { on } from '@/lib/eventBus'

const props = withDefaults(defineProps<{
  limit?: number
  showCollections?: boolean
  showPages?: boolean
}>(), {
  limit: 6,
  showCollections: true,
  showPages: true
})

const search = useSearchStore()
const ui = useUIStore()
const query = ref('')
const inputRef = ref<HTMLInputElement | null>(null)

onMounted(() => {
  on('search:open', () => {
    ui.openSearch()
    queueMicrotask(() => inputRef.value?.focus())
  })
  on('search:close', () => ui.closeSearch())
})

watch(() => ui.searchOpen, (open) => {
  if (open) queueMicrotask(() => inputRef.value?.focus())
  else search.reset()
})

let debounce: number | undefined
watch(query, (q) => {
  window.clearTimeout(debounce)
  debounce = window.setTimeout(() => void search.run(q, { limit: props.limit }), 200)
})

const searchUrl = window.Shopify?.routes?.search ?? '/search'
</script>

<template>
  <div class="drawer drawer--top" :class="{ 'drawer--open': ui.searchOpen }" :aria-hidden="!ui.searchOpen">
    <div class="drawer__overlay" @click="ui.closeSearch" tabindex="-1"></div>
    <aside class="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="search-drawer-title">
      <form :action="searchUrl" method="get" class="search__form" role="search">
        <span id="search-drawer-title" class="visually-hidden">Search</span>
        <span aria-hidden="true">⌕</span>
        <input
          ref="inputRef"
          type="search"
          name="q"
          v-model="query"
          placeholder="Search the store"
          autocomplete="off"
          spellcheck="false"
        >
        <input type="hidden" name="options[prefix]" value="last">
        <button type="button" class="drawer__close" @click="ui.closeSearch" aria-label="Close">&times;</button>
      </form>

      <div class="search__results" aria-live="polite">
        <p v-if="search.loading" class="search__hint">Searching…</p>
        <p v-else-if="!query.trim()" class="search__hint">Start typing to search</p>
        <p v-else-if="!search.hasResults" class="search__hint">No results for "{{ query }}"</p>

        <template v-else-if="search.results">
          <section v-if="search.results.products?.length" class="search__group">
            <h3>Products</h3>
            <ul role="list">
              <li v-for="p in search.results.products" :key="p.id">
                <a :href="p.url" @click="ui.closeSearch">
                  <img v-if="p.image" :src="p.image" :alt="p.title" loading="lazy" width="48" height="48">
                  <div>
                    <strong v-html="p.title"></strong>
                    <span class="search__price">{{ p.price }}</span>
                  </div>
                </a>
              </li>
            </ul>
          </section>

          <section v-if="showCollections && search.results.collections?.length" class="search__group">
            <h3>Collections</h3>
            <ul role="list">
              <li v-for="c in search.results.collections" :key="c.id">
                <a :href="c.url" @click="ui.closeSearch">{{ c.title }}</a>
              </li>
            </ul>
          </section>

          <section v-if="showPages && search.results.pages?.length" class="search__group">
            <h3>Pages</h3>
            <ul role="list">
              <li v-for="pg in search.results.pages" :key="pg.id">
                <a :href="pg.url" @click="ui.closeSearch">{{ pg.title }}</a>
              </li>
            </ul>
          </section>

          <section v-if="search.results.articles?.length" class="search__group">
            <h3>Articles</h3>
            <ul role="list">
              <li v-for="a in search.results.articles" :key="a.id">
                <a :href="a.url" @click="ui.closeSearch">{{ a.title }}</a>
              </li>
            </ul>
          </section>
        </template>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.drawer {
  position: fixed;
  inset: 0;
  z-index: 90;
  pointer-events: none;
  visibility: hidden;
}
.drawer--open { pointer-events: auto; visibility: visible; }
.drawer__overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.4); opacity: 0; transition: opacity 200ms ease; }
.drawer--open .drawer__overlay { opacity: 1; }
.drawer--top .drawer__panel {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  background: var(--color-background);
  color: var(--color-foreground);
  max-height: 80vh;
  overflow-y: auto;
  transform: translateY(-100%);
  transition: transform 250ms ease;
}
.drawer--open.drawer--top .drawer__panel { transform: translateY(0); }
.search__form {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem var(--container-padding);
  border-bottom: 1px solid var(--color-border);
  max-width: var(--page-width);
  margin-inline: auto;
}
.search__form input[type="search"] {
  background: transparent;
  border: 0;
  font-size: 1.125rem;
  color: inherit;
  width: 100%;
  padding: 0.5rem 0;
}
.search__form input[type="search"]:focus { outline: none; }
.drawer__close { background: transparent; border: 0; cursor: pointer; font-size: 1.5rem; color: inherit; }
.search__results {
  padding: 1rem var(--container-padding);
  max-width: var(--page-width);
  margin-inline: auto;
  display: grid;
  gap: 1.5rem;
}
.search__hint { color: var(--color-muted-foreground); margin: 0; }
.search__group h3 { font-family: var(--font-heading); font-size: 0.875rem; text-transform: uppercase; letter-spacing: 0.05em; margin: 0 0 0.5rem; color: var(--color-muted-foreground); }
.search__group ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.25rem; }
.search__group a {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem;
  color: inherit;
  text-decoration: none;
  border-radius: var(--radius-sm);
}
.search__group a:hover { background: var(--color-muted); }
.search__group img { width: 48px; height: 48px; object-fit: cover; border-radius: var(--radius-sm); }
.search__price { color: var(--color-muted-foreground); font-size: 0.8125rem; display: block; }
.visually-hidden { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
</style>
