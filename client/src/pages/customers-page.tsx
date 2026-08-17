import * as React from "react"
import { toast } from "sonner"
import { PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { CustomerFilters, type StatusFilter } from "@/components/customers/customer-filters"
import { CustomerTable } from "@/components/customers/customer-table"
import { CustomerFormDialog } from "@/components/customers/customer-form-dialog"
import { DeleteCustomerDialog } from "@/components/customers/delete-customer-dialog"
import { customersApi } from "@/services/customers"
import type { Customer, CustomerInput } from "@/types/customer"

export function CustomersPage() {
  const [customers, setCustomers] = React.useState<Customer[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)

  const [searchTerm, setSearchTerm] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("All")

  const [formOpen, setFormOpen] = React.useState(false)
  const [formDialogKey, setFormDialogKey] = React.useState(0)
  const [editingCustomer, setEditingCustomer] = React.useState<Customer | null>(
    null
  )

  const [deletingCustomer, setDeletingCustomer] = React.useState<Customer | null>(
    null
  )
  const [isDeleting, setIsDeleting] = React.useState(false)

  const loadCustomers = React.useCallback(async () => {
    try {
      const data = await customersApi.list()
      setCustomers(data)
      setLoadError(null)
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : "Failed to load customers. Please try again."
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    let isActive = true

    async function fetchCustomers() {
      try {
        const data = await customersApi.list()
        if (!isActive) return
        setCustomers(data)
        setLoadError(null)
      } catch (err) {
        if (!isActive) return
        setLoadError(
          err instanceof Error
            ? err.message
            : "Failed to load customers. Please try again."
        )
      } finally {
        if (isActive) setIsLoading(false)
      }
    }

    fetchCustomers()

    return () => {
      isActive = false
    }
  }, [])

  const filteredCustomers = React.useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    return customers.filter((customer) => {
      const matchesName =
        query === "" || customer.name.toLowerCase().includes(query)
      const matchesStatus =
        statusFilter === "All" || customer.status === statusFilter
      return matchesName && matchesStatus
    })
  }, [customers, searchTerm, statusFilter])

  const handleCreate = React.useCallback(
    async (values: CustomerInput) => {
      await customersApi.create(values)
      toast.success("Customer created successfully")
      await loadCustomers()
    },
    [loadCustomers]
  )

  const handleUpdate = React.useCallback(
    async (values: CustomerInput) => {
      if (!editingCustomer) return
      await customersApi.update(editingCustomer.id, values)
      toast.success("Customer updated successfully")
      await loadCustomers()
    },
    [editingCustomer, loadCustomers]
  )

  const handleSubmit = async (values: CustomerInput) => {
    if (editingCustomer) {
      await handleUpdate(values)
    } else {
      await handleCreate(values)
    }
  }

  const handleDelete = React.useCallback(async () => {
    if (!deletingCustomer) return
    setIsDeleting(true)
    try {
      await customersApi.remove(deletingCustomer.id)
      toast.success("Customer deleted successfully")
      setDeletingCustomer(null)
      await loadCustomers()
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete customer"
      )
    } finally {
      setIsDeleting(false)
    }
  }, [deletingCustomer, loadCustomers])

  const openCreateDialog = React.useCallback(() => {
    setEditingCustomer(null)
    setFormDialogKey((key) => key + 1)
    setFormOpen(true)
  }, [])

  const openEditDialog = React.useCallback((customer: Customer) => {
    setEditingCustomer(customer)
    setFormDialogKey((key) => key + 1)
    setFormOpen(true)
  }, [])

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">Customers</h1>
        <p className="text-sm text-muted-foreground">
          Manage your customer records.
        </p>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3">
          <div>
            <CardTitle>Customer list</CardTitle>
            <CardDescription>
              {filteredCustomers.length}{" "}
              {filteredCustomers.length === 1 ? "customer" : "customers"}
            </CardDescription>
          </div>
          <Button onClick={openCreateDialog}>
            <PlusIcon />
            Add customer
          </Button>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <CustomerFilters
            searchTerm={searchTerm}
            onSearchTermChange={setSearchTerm}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
          />

          {loadError && (
            <div className="flex flex-col items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-4">
              <p className="text-sm text-destructive">{loadError}</p>
              <Button variant="outline" size="sm" onClick={loadCustomers}>
                Retry
              </Button>
            </div>
          )}

          <CustomerTable
            customers={filteredCustomers}
            isLoading={isLoading}
            onEdit={openEditDialog}
            onDelete={setDeletingCustomer}
          />
        </CardContent>
      </Card>

      <CustomerFormDialog
        key={formDialogKey}
        open={formOpen}
        onOpenChange={setFormOpen}
        customer={editingCustomer}
        onSubmit={handleSubmit}
      />

      <DeleteCustomerDialog
        customer={deletingCustomer}
        isDeleting={isDeleting}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setDeletingCustomer(null)
          }
        }}
        onConfirm={handleDelete}
      />
    </div>
  )
}