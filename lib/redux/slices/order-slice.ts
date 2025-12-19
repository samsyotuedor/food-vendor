import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"
import type { Order, OrderStatus } from "@/lib/types"
import { storage } from "@/lib/storage-utils"

interface OrderState {
  orders: Order[]
  currentOrder: Order | null
  isLoading: boolean
  error: string | null
}

const initialState: OrderState = {
  orders: [],
  currentOrder: null,
  isLoading: false,
  error: null,
}

export const createOrder = createAsyncThunk(
  "order/create",
  async (order: Omit<Order, "id" | "createdAt" | "updatedAt">) => {
    await new Promise((resolve) => setTimeout(resolve, 500))

    const newOrder: Order = {
      ...order,
      id: `order_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const orders = storage.getItem<Order[]>("orders") || []
    orders.push(newOrder)
    storage.setItem("orders", orders)

    return newOrder
  },
)

export const fetchOrders = createAsyncThunk("order/fetchAll", async (userId?: string) => {
  const orders = storage.getItem<Order[]>("orders") || []

  if (userId) {
    return orders.filter((order) => order.customerId === userId || order.vendorId === userId)
  }

  return orders
})

const orderSlice = createSlice({
  name: "order",
  initialState,
  reducers: {
    updateOrderStatus: (state, action: PayloadAction<{ orderId: string; status: OrderStatus }>) => {
      const order = state.orders.find((o) => o.id === action.payload.orderId)

      if (order) {
        order.status = action.payload.status
        order.updatedAt = new Date().toISOString()

        const allOrders = storage.getItem<Order[]>("orders") || []
        const index = allOrders.findIndex((o) => o.id === action.payload.orderId)
        if (index !== -1) {
          allOrders[index] = order
          storage.setItem("orders", allOrders)
        }
      }
    },
    setCurrentOrder: (state, action: PayloadAction<Order | null>) => {
      state.currentOrder = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state) => {
        state.isLoading = true
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.isLoading = false
        state.orders.push(action.payload)
        state.currentOrder = action.payload
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message || "Failed to create order"
      })
      .addCase(fetchOrders.pending, (state) => {
        state.isLoading = true
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.isLoading = false
        state.orders = action.payload
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message || "Failed to fetch orders"
      })
  },
})

export const { updateOrderStatus, setCurrentOrder } = orderSlice.actions
export default orderSlice.reducer
