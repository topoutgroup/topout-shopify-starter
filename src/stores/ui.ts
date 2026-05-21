import { defineStore } from 'pinia'

interface UIState {
  cartOpen: boolean
  searchOpen: boolean
  menuOpen: boolean
}

export const useUIStore = defineStore('ui', {
  state: (): UIState => ({
    cartOpen: false,
    searchOpen: false,
    menuOpen: false
  }),

  actions: {
    openCart() { this.closeAll(); this.cartOpen = true; this.lockScroll() },
    closeCart() { this.cartOpen = false; this.unlockScroll() },
    openSearch() { this.closeAll(); this.searchOpen = true; this.lockScroll() },
    closeSearch() { this.searchOpen = false; this.unlockScroll() },
    openMenu() { this.closeAll(); this.menuOpen = true; this.lockScroll() },
    closeMenu() { this.menuOpen = false; this.unlockScroll() },
    closeAll() {
      this.cartOpen = false
      this.searchOpen = false
      this.menuOpen = false
      this.unlockScroll()
    },
    lockScroll() { document.documentElement.style.overflow = 'hidden' },
    unlockScroll() { document.documentElement.style.overflow = '' }
  }
})
