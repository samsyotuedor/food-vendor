import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"
import type { Vendor, MenuItem } from "@/lib/types"
import { storage } from "@/lib/storage-utils"

interface VendorState {
  vendors: Vendor[]
  currentVendor: Vendor | null
  menuItems: MenuItem[]
  isLoading: boolean
  error: string | null
}

const initialState: VendorState = {
  vendors: [],
  currentVendor: null,
  menuItems: [],
  isLoading: false,
  error: null,
}

// Initialize demo data
const initializeDemoData = () => {
  const vendors = storage.getItem<Vendor[]>("vendors")
  const menuItems = storage.getItem<MenuItem[]>("menu_items")

  if (!vendors || vendors.length === 0) {
    const demoVendors: Vendor[] = [
      {
        id: "vendor-1",
        name: "Tasty Delights",
        description: "Premium fast food and burgers",
        address: "45 Marina Road, Lagos Island",
        phone: "+234 801 234 5678",
        email: "contact@tastydelights.com",
        rating: 4.5,
        isActive: true,
        categories: ["Fast Food", "Burgers", "Drinks"],
        deliveryFee: 500,
        minOrder: 1000,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "vendor-2",
        name: "Spice Kitchen",
        description: "Authentic African cuisine",
        address: "12 Allen Avenue, Ikeja",
        phone: "+234 802 345 6789",
        email: "hello@spicekitchen.com",
        rating: 4.7,
        isActive: true,
        categories: ["African", "Local Dishes", "Rice"],
        deliveryFee: 600,
        minOrder: 1500,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ]

    storage.setItem("vendors", demoVendors)
  }

  if (!menuItems || menuItems.length === 0) {
    const demoMenuItems: MenuItem[] = [
      {
        id: "menu-1",
        vendorId: "vendor-1",
        name: "Classic Burger",
        description: "Juicy beef patty with fresh vegetables",
        price: 2500,
        category: "Burgers",
        isAvailable: true,
        preparationTime: 15,
        tags: ["Popular", "Best Seller"],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "menu-2",
        vendorId: "vendor-1",
        name: "Chicken Wings",
        description: "Crispy fried chicken wings with sauce",
        price: 1800,
        category: "Fast Food",
        isAvailable: true,
        preparationTime: 20,
        tags: ["Spicy"],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "menu-3",
        vendorId: "vendor-2",
        name: "Jollof Rice",
        description: "Traditional Nigerian jollof rice with chicken",
        price: 2000,
        category: "Rice",
        isAvailable: true,
        preparationTime: 25,
        tags: ["Popular", "Local"],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ]

    storage.setItem("menu_items", demoMenuItems)
  }
}

export const fetchVendors = createAsyncThunk("vendor/fetchVendors", async () => {
  initializeDemoData()
  const vendors = storage.getItem<Vendor[]>("vendors") || []
  return vendors
})

export const fetchMenuItems = createAsyncThunk("vendor/fetchMenuItems", async (vendorId: string) => {
  const menuItems = storage.getItem<MenuItem[]>("menu_items") || []
  return menuItems.filter((item) => item.vendorId === vendorId)
})

const vendorSlice = createSlice({
  name: "vendor",
  initialState,
  reducers: {
    setCurrentVendor: (state, action: PayloadAction<Vendor | null>) => {
      state.currentVendor = action.payload
    },
    addMenuItem: (state, action: PayloadAction<MenuItem>) => {
      state.menuItems.push(action.payload)
      const allMenuItems = storage.getItem<MenuItem[]>("menu_items") || []
      allMenuItems.push(action.payload)
      storage.setItem("menu_items", allMenuItems)
    },
    updateMenuItem: (state, action: PayloadAction<MenuItem>) => {
      const index = state.menuItems.findIndex((item) => item.id === action.payload.id)
      if (index !== -1) {
        state.menuItems[index] = action.payload
      }

      const allMenuItems = storage.getItem<MenuItem[]>("menu_items") || []
      const allIndex = allMenuItems.findIndex((item) => item.id === action.payload.id)
      if (allIndex !== -1) {
        allMenuItems[allIndex] = action.payload
        storage.setItem("menu_items", allMenuItems)
      }
    },
    deleteMenuItem: (state, action: PayloadAction<string>) => {
      state.menuItems = state.menuItems.filter((item) => item.id !== action.payload)

      const allMenuItems = storage.getItem<MenuItem[]>("menu_items") || []
      const filtered = allMenuItems.filter((item) => item.id !== action.payload)
      storage.setItem("menu_items", filtered)
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVendors.pending, (state) => {
        state.isLoading = true
      })
      .addCase(fetchVendors.fulfilled, (state, action) => {
        state.isLoading = false
        state.vendors = action.payload
      })
      .addCase(fetchVendors.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message || "Failed to fetch vendors"
      })
      .addCase(fetchMenuItems.pending, (state) => {
        state.isLoading = true
      })
      .addCase(fetchMenuItems.fulfilled, (state, action) => {
        state.isLoading = false
        state.menuItems = action.payload
      })
      .addCase(fetchMenuItems.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message || "Failed to fetch menu items"
      })
  },
})

export const { setCurrentVendor, addMenuItem, updateMenuItem, deleteMenuItem } = vendorSlice.actions
export default vendorSlice.reducer
