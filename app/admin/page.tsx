"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAppSelector, useAppDispatch } from "@/lib/redux/store"
import { fetchVendors } from "@/lib/redux/slices/vendor-slice"
import { fetchOrders } from "@/lib/redux/slices/order-slice"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Store, Users, Package, DollarSign, TrendingUp, Clock } from "lucide-react"
import { storage } from "@/lib/storage-utils"
import type { User } from "@/lib/types"
import {
  Line,
  LineChart,
  Bar,
  BarChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

export default function AdminDashboard() {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const { isAuthenticated, user } = useAppSelector((state) => state.auth)
  const { vendors } = useAppSelector((state) => state.vendor)
  const { orders } = useAppSelector((state) => state.order)

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth/login")
      return
    }

    if (user?.role !== "superadmin") {
      router.push("/")
      return
    }

    dispatch(fetchVendors())
    dispatch(fetchOrders())
  }, [isAuthenticated, user, router, dispatch])

  if (!isAuthenticated || user?.role !== "superadmin") {
    return null
  }

  const allUsers = storage.getItem<User[]>("users") || []
  const customers = allUsers.filter((u) => u.role === "customer")
  const activeVendors = vendors.filter((v) => v.isActive).length
  const totalRevenue = orders.filter((o) => o.paymentStatus === "completed").reduce((sum, o) => sum + o.total, 0)
  const activeOrders = orders.filter((o) => !["delivered", "cancelled"].includes(o.status)).length
  const completedOrders = orders.filter((o) => o.status === "delivered").length

  const revenueData = orders
    .filter((o) => o.paymentStatus === "completed")
    .reduce(
      (acc, order) => {
        const date = new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
        const existing = acc.find((item) => item.date === date)
        if (existing) {
          existing.revenue += order.total
          existing.orders += 1
        } else {
          acc.push({ date, revenue: order.total, orders: 1 })
        }
        return acc
      },
      [] as { date: string; revenue: number; orders: number }[],
    )
    .slice(-7)

  const vendorPerformanceData = vendors
    .map((vendor) => {
      const vendorOrders = orders.filter((o) => o.vendorId === vendor.id && o.paymentStatus === "completed")
      return {
        name: vendor.name.substring(0, 15),
        revenue: vendorOrders.reduce((sum, o) => sum + o.total, 0),
        orders: vendorOrders.length,
      }
    })
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6)

  const stats = [
    {
      title: "Total Vendors",
      value: vendors.length.toString(),
      subtitle: `${activeVendors} active`,
      icon: Store,
      color: "text-primary",
    },
    {
      title: "Total Customers",
      value: customers.length.toString(),
      subtitle: "Registered users",
      icon: Users,
      color: "text-secondary",
    },
    {
      title: "Total Orders",
      value: orders.length.toString(),
      subtitle: `${completedOrders} completed`,
      icon: Package,
      color: "text-info",
    },
    {
      title: "Total Revenue",
      value: `₦${totalRevenue.toLocaleString()}`,
      subtitle: "Completed orders",
      icon: DollarSign,
      color: "text-success",
    },
    {
      title: "Active Orders",
      value: activeOrders.toString(),
      subtitle: "In progress",
      icon: TrendingUp,
      color: "text-warning",
    },
    {
      title: "Avg Order Value",
      value: orders.length > 0 ? `₦${Math.round(totalRevenue / orders.length).toLocaleString()}` : "₦0",
      subtitle: "Per order",
      icon: Clock,
      color: "text-primary",
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Platform Overview</h1>
          <p className="text-muted-foreground">Monitor and manage the entire FoodHub platform</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <Card key={stat.title}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                    <Icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                  <p className="text-2xl font-bold mb-1">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.subtitle}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Trend (Last 7 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "0.5rem",
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(var(--success))"
                    strokeWidth={2}
                    name="Revenue (₦)"
                  />
                  <Line type="monotone" dataKey="orders" stroke="hsl(var(--primary))" strokeWidth={2} name="Orders" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top Vendors by Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={vendorPerformanceData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="name" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "0.5rem",
                    }}
                  />
                  <Legend />
                  <Bar dataKey="revenue" fill="hsl(var(--primary))" name="Revenue (₦)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Orders</CardTitle>
            </CardHeader>
            <CardContent>
              {orders.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No orders yet</p>
              ) : (
                <div className="space-y-4">
                  {orders.slice(0, 6).map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium truncate">{order.customerName}</span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full whitespace-nowrap ${
                              order.status === "delivered"
                                ? "bg-success/10 text-success"
                                : order.status === "cancelled"
                                  ? "bg-destructive/10 text-destructive"
                                  : "bg-info/10 text-info"
                            }`}
                          >
                            {order.status}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {order.items.length} items • {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right ml-4">
                        <p className="font-semibold">₦{order.total.toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top Vendors</CardTitle>
            </CardHeader>
            <CardContent>
              {vendors.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No vendors yet</p>
              ) : (
                <div className="space-y-4">
                  {vendors.slice(0, 6).map((vendor) => {
                    const vendorOrders = orders.filter((o) => o.vendorId === vendor.id)
                    const vendorRevenue = vendorOrders
                      .filter((o) => o.paymentStatus === "completed")
                      .reduce((sum, o) => sum + o.total, 0)

                    return (
                      <div key={vendor.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium truncate">{vendor.name}</span>
                            {!vendor.isActive && (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                                Inactive
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {vendorOrders.length} orders • {vendor.rating.toFixed(1)} rating
                          </p>
                        </div>
                        <div className="text-right ml-4">
                          <p className="font-semibold">₦{vendorRevenue.toLocaleString()}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
