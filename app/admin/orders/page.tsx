"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAppSelector, useAppDispatch } from "@/lib/redux/store"
import { fetchOrders } from "@/lib/redux/slices/order-slice"
import { DataTable, type Column } from "@/components/data-table"
import type { Order, OrderStatus } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export default function AdminOrdersPage() {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const { isAuthenticated, user } = useAppSelector((state) => state.auth)
  const { orders, isLoading } = useAppSelector((state) => state.order)

  const [filter, setFilter] = useState<"all" | "active" | "completed">("all")

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth/login")
      return
    }

    if (user?.role !== "superadmin") {
      router.push("/")
      return
    }

    dispatch(fetchOrders())
  }, [isAuthenticated, user, router, dispatch])

  if (!isAuthenticated || user?.role !== "superadmin") {
    return null
  }

  const filteredOrders = orders.filter((order) => {
    if (filter === "active") {
      return ["pending", "confirmed", "preparing", "ready", "out_for_delivery"].includes(order.status)
    }
    if (filter === "completed") {
      return ["delivered", "cancelled"].includes(order.status)
    }
    return true
  })

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case "pending":
        return "bg-warning/10 text-warning border-warning"
      case "confirmed":
      case "preparing":
        return "bg-info/10 text-info border-info"
      case "ready":
      case "out_for_delivery":
        return "bg-primary/10 text-primary border-primary"
      case "delivered":
        return "bg-success/10 text-success border-success"
      case "cancelled":
        return "bg-destructive/10 text-destructive border-destructive"
      default:
        return "bg-muted/10 text-muted-foreground"
    }
  }

  const columns: Column<Order>[] = [
    {
      key: "id",
      label: "Order ID",
      sortable: true,
      render: (order) => <span className="font-mono text-xs">#{order.id.slice(-8)}</span>,
    },
    {
      key: "customerName",
      label: "Customer",
      sortable: true,
      render: (order) => (
        <div>
          <p className="font-medium">{order.customerName}</p>
          <p className="text-xs text-muted-foreground">{order.customerPhone}</p>
        </div>
      ),
    },
    {
      key: "vendorId",
      label: "Vendor",
      render: (order) => <span className="text-sm">{order.vendorId.slice(0, 8)}...</span>,
    },
    {
      key: "items",
      label: "Items",
      render: (order) => <span className="font-medium">{order.items.length} items</span>,
    },
    {
      key: "total",
      label: "Total",
      sortable: true,
      render: (order) => <span className="font-semibold text-success">₦{order.total.toLocaleString()}</span>,
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (order) => (
        <Badge variant="outline" className={getStatusColor(order.status)}>
          {order.status.replace("_", " ")}
        </Badge>
      ),
    },
    {
      key: "paymentStatus",
      label: "Payment",
      sortable: true,
      render: (order) => (
        <Badge variant={order.paymentStatus === "completed" ? "default" : "secondary"}>{order.paymentStatus}</Badge>
      ),
    },
    {
      key: "createdAt",
      label: "Date",
      sortable: true,
      render: (order) => <span className="text-sm">{new Date(order.createdAt).toLocaleDateString()}</span>,
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Order Management</h1>
          <p className="text-muted-foreground">View and monitor all orders across the platform</p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          <Button variant={filter === "all" ? "default" : "outline"} onClick={() => setFilter("all")}>
            All Orders ({orders.length})
          </Button>
          <Button variant={filter === "active" ? "default" : "outline"} onClick={() => setFilter("active")}>
            Active (
            {
              orders.filter((o) =>
                ["pending", "confirmed", "preparing", "ready", "out_for_delivery"].includes(o.status),
              ).length
            }
            )
          </Button>
          <Button variant={filter === "completed" ? "default" : "outline"} onClick={() => setFilter("completed")}>
            Completed ({orders.filter((o) => ["delivered", "cancelled"].includes(o.status)).length})
          </Button>
        </div>

        {/* Orders DataTable */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
            <p className="mt-4 text-muted-foreground">Loading orders...</p>
          </div>
        ) : (
          <DataTable
            data={filteredOrders}
            columns={columns}
            searchable
            searchKeys={["customerName", "customerPhone", "id"]}
            itemsPerPage={15}
          />
        )}
      </div>
    </div>
  )
}
