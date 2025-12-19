import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit"
import type { User, AuthState } from "@/lib/types"
import { storage } from "@/lib/storage-utils"

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
}

// Async thunks
export const login = createAsyncThunk(
  "auth/login",
  async ({ email, password }: { email: string; password: string }, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Get users from storage or use demo users
      const users = storage.getItem<User[]>("users") || [
        {
          id: "1",
          email: "admin@foodvendor.com",
          name: "Super Admin",
          role: "superadmin" as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "2",
          email: "vendor@test.com",
          name: "Test Vendor",
          role: "vendor" as const,
          vendorId: "vendor-1",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "3",
          email: "customer@test.com",
          name: "Test Customer",
          role: "customer" as const,
          phone: "+234 800 000 0000",
          address: "123 Test Street, Lagos",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]

      const user = users.find((u) => u.email === email)

      if (!user) {
        return rejectWithValue("Invalid email or password")
      }

      const token = `token_${user.id}_${Date.now()}`

      // Store auth data
      storage.setItem("auth_token", token)
      storage.setItem("current_user", user)

      return { user, token }
    } catch (error) {
      return rejectWithValue("Login failed")
    }
  },
)

export const register = createAsyncThunk(
  "auth/register",
  async (
    { email, password, name, role }: { email: string; password: string; name: string; role: "customer" | "vendor" },
    { rejectWithValue },
  ) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const users = storage.getItem<User[]>("users") || []

      if (users.find((u) => u.email === email)) {
        return rejectWithValue("Email already exists")
      }

      const newUser: User = {
        id: `user_${Date.now()}`,
        email,
        name,
        role,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      users.push(newUser)
      storage.setItem("users", users)

      const token = `token_${newUser.id}_${Date.now()}`
      storage.setItem("auth_token", token)
      storage.setItem("current_user", newUser)

      return { user: newUser, token }
    } catch (error) {
      return rejectWithValue("Registration failed")
    }
  },
)

export const loadUser = createAsyncThunk("auth/loadUser", async (_, { rejectWithValue }) => {
  try {
    const token = storage.getItem<string>("auth_token")
    const user = storage.getItem<User>("current_user")

    if (!token || !user) {
      return rejectWithValue("No authentication found")
    }

    return { user, token }
  } catch (error) {
    return rejectWithValue("Failed to load user")
  }
})

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null
      state.token = null
      state.isAuthenticated = false
      storage.removeItem("auth_token")
      storage.removeItem("current_user")
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload }
        storage.setItem("current_user", state.user)
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.isLoading = true
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false
        state.isAuthenticated = true
        state.user = action.payload.user
        state.token = action.payload.token
      })
      .addCase(login.rejected, (state) => {
        state.isLoading = false
        state.isAuthenticated = false
      })
      // Register
      .addCase(register.pending, (state) => {
        state.isLoading = true
      })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading = false
        state.isAuthenticated = true
        state.user = action.payload.user
        state.token = action.payload.token
      })
      .addCase(register.rejected, (state) => {
        state.isLoading = false
      })
      // Load user
      .addCase(loadUser.fulfilled, (state, action) => {
        state.isAuthenticated = true
        state.user = action.payload.user
        state.token = action.payload.token
      })
      .addCase(loadUser.rejected, (state) => {
        state.user = null
        state.token = null
        state.isAuthenticated = false
      })
  },
})

export const { logout, updateUser } = authSlice.actions
export default authSlice.reducer
