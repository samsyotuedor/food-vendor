"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAppSelector } from "@/lib/redux/store"
import { DataTable, type Column } from "@/components/data-table"
import { storage } from "@/lib/storage-utils"
import type { User } from "@/lib/types"
import { Calendar } from "lucide-react"

export default function AdminCustomersPage() {
  const router = useRouter()
  const { isAuthenticated, user } = useAppSelector((state) => state.auth)
  const { orders } = useAppSelector((state) => state.order)

  const [customers, setCustomers] = useState<User[]>([])

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth/login")
      return
    }

    if (user?.role !== "superadmin") {
      router.push("/")
      return
    }

    const allUsers = storage.getItem<User[]>("users") || []
    const customerUsers = allUsers.filter((u) => u.role === "customer")
    setCustomers(customerUsers)
  }, [isAuthenticated, user, router])

  if (!isAuthenticated || user?.role !== "superadmin") {
    return null
  }

  const columns: Column<User>[] = [
    {
      key: "name",
      label: "Customer Name",
      sortable: true,
      render: (customer) => (
        <div>
          <p className="font-medium">{customer.name}</p>
          <p className="text-xs text-muted-foreground">{customer.email}</p>
        </div>
      ),
    },
    {
      key: "phone",
      label: "Phone",
      render: (customer) => <span>{customer.phone || "N/A"}</span>,
    },
    {
      key: "address",
      label: "Address",
      render: (customer) => <span className="text-sm">{customer.address || "Not provided"}</span>,
    },
    {
      key: "orders",
      label: "Orders",
      sortable: true,
      render: (customer) => {
        const customerOrders = orders.filter((o) => o.customerId === customer.id)
        return <span className="font-medium">{customerOrders.length}</span>
      },
    },
    {
      key: "totalSpent",
      label: "Total Spent",
      sortable: true,
      render: (customer) => {
        const customerOrders = orders.filter((o) => o.customerId === customer.id)
        const totalSpent = customerOrders
          .filter((o) => o.paymentStatus === "completed")
          .reduce((sum, o) => sum + o.total, 0)
        return <span className="font-semibold text-success">₦{totalSpent.toLocaleString()}</span>
      },
    },
    {
      key: "createdAt",
      label: "Joined",
      sortable: true,
      render: (customer) => (
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          {new Date(customer.createdAt).toLocaleDateString()}
        </div>
      ),
    },
  ]

  const handleDelete = (customer: User) => {
    const allUsers = storage.getItem<User[]>("users") || []
    const updated = allUsers.filter((u) => u.id !== customer.id)
    storage.setItem("users", updated)
    setCustomers(updated.filter((u) => u.role === "customer"))
  }

  const handleMultiDelete = (ids: string[]) => {
    const allUsers = storage.getItem<User[]>("users") || []
    const updated = allUsers.filter((u) => !ids.includes(u.id))
    storage.setItem("users", updated)
    setCustomers(updated.filter((u) => u.role === "customer"))
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Customer Management</h1>
          <p className="text-muted-foreground">View and manage all customers on the platform</p>
        </div>

        <DataTable
          data={customers}
          columns={columns}
          onDelete={handleDelete}
          onMultiDelete={handleMultiDelete}
          searchable
          searchKeys={["name", "email", "phone"]}
          itemsPerPage={10}
        />
      </div>
    </div>
  )
}
