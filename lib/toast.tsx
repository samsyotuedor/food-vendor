"use client"

import * as React from "react"

type ToastType = "success" | "error" | "info" | "warning"

interface ToastMessage {
  id: string
  title?: string
  description: string
  variant: ToastType
}

const ToastContext = React.createContext<{
  toasts: ToastMessage[]
  addToast: (toast: Omit<ToastMessage, "id">) => void
  removeToast: (id: string) => void
} | null>(null)

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastMessage[]>([])

  const addToast = React.useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = Math.random().toString(36).substring(7)
    setToasts((prev) => [...prev, { ...toast, id }])
    setTimeout(() => removeToast(id), 5000)
  }, [])

  const removeToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = React.useContext(ToastContext)
  if (!context) {
    throw new Error("useToast must be used within ToastProvider")
  }
  return context
}

function ToastContainer({ toasts, removeToast }: { toasts: ToastMessage[]; removeToast: (id: string) => void }) {
  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 w-full max-w-sm">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  )
}

function Toast({ toast, onClose }: { toast: ToastMessage; onClose: () => void }) {
  const colors = {
    success: "bg-success/10 border-success text-success",
    error: "bg-destructive/10 border-destructive text-destructive",
    info: "bg-info/10 border-info text-info",
    warning: "bg-warning/10 border-warning text-warning",
  }

  return (
    <div
      className={`${colors[toast.variant]} border-2 rounded-lg p-4 shadow-lg animate-in slide-in-from-top-5 fade-in`}
    >
      <div className="flex items-start gap-3">
        <div className="flex-1">
          {toast.title && <p className="font-semibold mb-1">{toast.title}</p>}
          <p className="text-sm opacity-90">{toast.description}</p>
        </div>
        <button onClick={onClose} className="opacity-70 hover:opacity-100 transition-opacity">
          ✕
        </button>
      </div>
    </div>
  )
}

export const toast = {
  success: (description: string, title?: string) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("toast", {
          detail: { description, title, variant: "success" },
        }),
      )
    }
  },
  error: (description: string, title?: string) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("toast", {
          detail: { description, title, variant: "error" },
        }),
      )
    }
  },
  info: (description: string, title?: string) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("toast", {
          detail: { description, title, variant: "info" },
        }),
      )
    }
  },
  warning: (description: string, title?: string) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("toast", {
          detail: { description, title, variant: "warning" },
        }),
      )
    }
  },
}
