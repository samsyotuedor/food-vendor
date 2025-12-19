import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import type { CartItem, MenuItem } from "@/lib/types"
import { storage } from "@/lib/storage-utils"

interface CartState {
  items: CartItem[]
  vendorId: string | null
}

const loadCartFromStorage = (): CartState => {
  const cart = storage.getItem<CartState>("cart")
  return cart || { items: [], vendorId: null }
}

const initialState: CartState = loadCartFromStorage()

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<{ menuItem: MenuItem; quantity?: number }>) => {
      const { menuItem, quantity = 1 } = action.payload

      // Check if adding from different vendor
      if (state.vendorId && state.vendorId !== menuItem.vendorId) {
        // Clear cart if switching vendors
        state.items = []
      }

      state.vendorId = menuItem.vendorId

      const existingItem = state.items.find((item) => item.menuItem.id === menuItem.id)

      if (existingItem) {
        existingItem.quantity += quantity
      } else {
        state.items.push({ menuItem, quantity })
      }

      storage.setItem("cart", state)
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.menuItem.id !== action.payload)

      if (state.items.length === 0) {
        state.vendorId = null
      }

      storage.setItem("cart", state)
    },
    updateQuantity: (state, action: PayloadAction<{ menuItemId: string; quantity: number }>) => {
      const item = state.items.find((item) => item.menuItem.id === action.payload.menuItemId)

      if (item) {
        item.quantity = Math.max(1, action.payload.quantity)
      }

      storage.setItem("cart", state)
    },
    updateInstructions: (state, action: PayloadAction<{ menuItemId: string; instructions: string }>) => {
      const item = state.items.find((item) => item.menuItem.id === action.payload.menuItemId)

      if (item) {
        item.specialInstructions = action.payload.instructions
      }

      storage.setItem("cart", state)
    },
    clearCart: (state) => {
      state.items = []
      state.vendorId = null
      storage.setItem("cart", state)
    },
  },
})

export const { addToCart, removeFromCart, updateQuantity, updateInstructions, clearCart } = cartSlice.actions
export default cartSlice.reducer
