"use client"

import type React from "react"

import { useState } from "react"
import { useAppDispatch } from "@/lib/redux/store"
import { updateMenuItem } from "@/lib/redux/slices/vendor-slice"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Edit } from "lucide-react"
import { toast } from "sonner"
import type { MenuItem } from "@/lib/types"

interface EditMenuItemDialogProps {
  item: MenuItem
}

export function EditMenuItemDialog({ item }: EditMenuItemDialogProps) {
  const dispatch = useAppDispatch()
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: item.name,
    description: item.description,
    price: item.price.toString(),
    category: item.category,
    preparationTime: item.preparationTime.toString(),
    tags: item.tags.join(", "),
    isAvailable: item.isAvailable,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const updatedItem: MenuItem = {
      ...item,
      name: formData.name,
      description: formData.description,
      price: Number(formData.price),
      category: formData.category,
      isAvailable: formData.isAvailable,
      preparationTime: Number(formData.preparationTime),
      tags: formData.tags.split(",").map((t) => t.trim()),
      updatedAt: new Date().toISOString(),
    }

    dispatch(updateMenuItem(updatedItem))
    toast.success("Menu item updated successfully")
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 bg-transparent">
          <Edit className="h-4 w-4" />
          Edit
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Menu Item</DialogTitle>
          <DialogDescription>Update your menu item details</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-name">Item Name</Label>
            <Input
              id="edit-name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-description">Description</Label>
            <Textarea
              id="edit-description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-price">Price (₦)</Label>
              <Input
                id="edit-price"
                type="number"
                min="0"
                step="50"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-preparationTime">Prep Time (mins)</Label>
              <Input
                id="edit-preparationTime"
                type="number"
                min="5"
                step="5"
                value={formData.preparationTime}
                onChange={(e) => setFormData({ ...formData, preparationTime: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-category">Category</Label>
            <Input
              id="edit-category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-tags">Tags (comma-separated)</Label>
            <Input
              id="edit-tags"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="edit-isAvailable">Available for orders</Label>
            <Switch
              id="edit-isAvailable"
              checked={formData.isAvailable}
              onCheckedChange={(checked) => setFormData({ ...formData, isAvailable: checked })}
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              Save Changes
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
