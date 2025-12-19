"use client"

import type React from "react"

import { Provider } from "react-redux"
import { store } from "./store"
import { useEffect } from "react"
import { loadUser } from "./slices/auth-slice"

export function ReduxProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Load user from storage on mount
    store.dispatch(loadUser())
  }, [])

  return <Provider store={store}>{children}</Provider>
}
