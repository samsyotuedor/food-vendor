"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAppSelector, useAppDispatch } from "@/lib/redux/store"
import { fetchVendors } from "@/lib/redux/slices/vendor-slice"
import { DataTable, type Column } from "@/components/data-table"
import type { Vendor } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { Star } from "lucide-react"
import { storage } from "@/lib/storage-utils"

export default function AdminVendorsPage() {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const { isAuthenticated, user } = useAppSelector((state) => state.auth)
  const { vendors, isLoading } = useAppSelector((state) => state.vendor)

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
  }, [isAuthenticated, user, router, dispatch])

  if (!isAuthenticated || user?.role !== "superadmin") {
    return null
  }

  const columns: Column<Vendor>[] = [
    {
      key: "name",
      label: "Vendor Name",
      sortable: true,
      render: (vendor) => (
        <div>
          <p className="font-medium">{vendor.name}</p>
          <p className="text-xs text-muted-foreground">{vendor.email}</p>
        </div>
      ),
    },
    {
      key: "rating",
      label: "Rating",
      sortable: true,
      render: (vendor) => (
        <div className="flex items-center gap-1">
          <Star className="h-4 w-4 text-warning fill-warning" />
          <span className="font-medium">{vendor.rating.toFixed(1)}</span>
        </div>
      ),
    },
    {
      key: "phone",
      label: "Contact",
      render: (vendor) => (
        <div>
          <p className="text-sm">{vendor.phone}</p>
          <p className="text-xs text-muted-foreground">{vendor.address}</p>
        </div>
      ),
    },
    {
      key: "categories",
      label: "Categories",
      render: (vendor) => (
        <div className="flex flex-wrap gap-1">
          {vendor.categories.slice(0, 2).map((cat) => (
            <Badge key={cat} variant="outline" className="text-xs">
              {cat}
            </Badge>
          ))}
          {vendor.categories.length > 2 && (
            <Badge variant="outline" className="text-xs">
              +{vendor.categories.length - 2}
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: "isActive",
      label: "Status",
      sortable: true,
      render: (vendor) => (
        <Badge variant={vendor.isActive ? "default" : "secondary"}>{vendor.isActive ? "Active" : "Inactive"}</Badge>
      ),
    },
  ]

  const handleDelete = (vendor: Vendor) => {
    const allVendors = storage.getItem<Vendor[]>("vendors") || []
    const updated = allVendors.filter((v) => v.id !== vendor.id)
    storage.setItem("vendors", updated)
    dispatch(fetchVendors())
  }

  const handleMultiDelete = (ids: string[]) => {
    const allVendors = storage.getItem<Vendor[]>("vendors") || []
    const updated = allVendors.filter((v) => !ids.includes(v.id))
    storage.setItem("vendors", updated)
    dispatch(fetchVendors())
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Vendor Management</h1>
          <p className="text-muted-foreground">View and manage all vendors on the platform</p>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
            <p className="mt-4 text-muted-foreground">Loading vendors...</p>
          </div>
        ) : (
          <DataTable
            data={vendors}
            columns={columns}
            onDelete={handleDelete}
            onMultiDelete={handleMultiDelete}
            searchable
            searchKeys={["name", "email", "description"]}
            itemsPerPage={10}
          />
        )}
      </div>
    </div>
  )
}
