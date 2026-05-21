/**
 * custom.js — your scratch file for theme customizations.
 *
 * This file is loaded after the Vite bundle and exposes a stable
 * `window.theme` API so you can add behavior without touching any
 * of the framework code under /src/.
 *
 * If you can read JavaScript, you can extend the theme from here.
 *
 * ----------------------------------------------------------------
 * Available API: window.theme
 * ----------------------------------------------------------------
 *
 *   theme.ready                Promise that resolves when the runtime is ready
 *   theme.on(event, handler)   Subscribe to a theme event. Returns unsubscribe fn
 *   theme.emit(event, payload) Fire a theme event
 *
 *   theme.cart.open()          Open the cart drawer
 *   theme.cart.close()         Close the cart drawer
 *   theme.cart.refresh()       Re-fetch /cart.js into the store
 *   theme.cart.add({ id, quantity, properties, selling_plan })
 *   theme.cart.store           Reactive Pinia cart store
 *                                (.itemCount, .items, .subtotalFormatted, .isEmpty)
 *
 *   theme.ui.openSearch() / closeSearch()
 *   theme.ui.openMenu()   / closeMenu()
 *   theme.ui.store        Reactive Pinia UI store
 *
 *   theme.search.store    Reactive Pinia search store
 *   theme.search.api(opts, signal) Direct call to /search/suggest.json
 *
 *   theme.registerIsland(name, () => import('...'))
 *                              Register your own Vue component for use as
 *                              <vue-island data-component="my-component">
 *
 * ----------------------------------------------------------------
 * Available events
 * ----------------------------------------------------------------
 *
 *   'cart:open'        Cart drawer should open
 *   'cart:close'       Cart drawer should close
 *   'cart:updated'     Cart contents changed (add/remove/change qty)
 *   'search:open'      Search drawer should open
 *   'search:close'     Search drawer should close
 *   'menu:open'        Mobile menu should open
 *   'menu:close'       Mobile menu should close
 *
 * A 'theme:ready' DOM event is also dispatched on `document` once
 * the runtime has booted; use it if you need to run setup code at a
 * specific time.
 *
 * ----------------------------------------------------------------
 * Examples
 * ----------------------------------------------------------------
 */

(function () {
  // Wait for the runtime, then wire your code up.
  document.addEventListener('theme:ready', () => {
    // Example: log every cart change to the console.
    // theme.on('cart:updated', () => {
    //   console.log('cart now has', theme.cart.store.itemCount, 'items')
    // })

    // Example: trigger a Google Analytics event when the cart opens.
    // theme.on('cart:open', () => {
    //   window.dataLayer?.push({ event: 'cart_opened' })
    // })

    // Example: programmatically add an upsell when the cart opens
    // and the cart subtotal crosses a threshold.
    // theme.on('cart:open', async () => {
    //   if (theme.cart.store.cart && theme.cart.store.cart.total_price > 5000) {
    //     await theme.cart.add({ id: 1234567890, quantity: 1 })
    //   }
    // })

    // Example: intercept clicks on "data-add-to-cart" buttons anywhere
    // in the theme without writing your own AJAX code.
    // document.addEventListener('click', async (e) => {
    //   const btn = e.target.closest('[data-add-to-cart]')
    //   if (!btn) return
    //   e.preventDefault()
    //   const id = parseInt(btn.dataset.variantId, 10)
    //   const quantity = parseInt(btn.dataset.quantity || '1', 10)
    //   await theme.cart.add({ id, quantity })
    // })

    // Example: register your own Vue component as a theme island.
    // Put your .vue file anywhere, register here, and use it from any
    // section or block as <vue-island data-component="my-component">.
    // theme.registerIsland('my-component', () =>
    //   import('/path-to-your-component.js').then((m) => m.default)
    // )
  })
})()
