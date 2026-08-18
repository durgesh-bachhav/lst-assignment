import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { CustomerTable } from "./customer-table"
import type { Customer } from "@/types/customer"

const customers: Customer[] = [
  {
    id: 1,
    name: "John Doe",
    email: "john@example.com",
    phone: "+91 9876543210",
    status: "Active",
    createdAt: "2026-08-17T17:56:16.403Z",
  },
  {
    id: 2,
    name: "Jane Doe",
    email: "jane@example.com",
    phone: "+1 555 0100",
    status: "Inactive",
    createdAt: "2026-08-18T10:00:00.000Z",
  },
]

describe("CustomerTable", () => {
  it("shows loading skeletons while loading", () => {
    render(
      <CustomerTable
        customers={[]}
        isLoading
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    )

    expect(screen.queryByRole("table")).not.toBeInTheDocument()
  })

  it("renders customer rows with expected columns", () => {
    render(
      <CustomerTable
        customers={customers}
        isLoading={false}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    )

    expect(screen.getByText("John Doe")).toBeInTheDocument()
    expect(screen.getByText("john@example.com")).toBeInTheDocument()
    expect(screen.getByText("+91 9876543210")).toBeInTheDocument()
    expect(screen.getByText("Active")).toBeInTheDocument()

    expect(screen.getByText("Jane Doe")).toBeInTheDocument()
    expect(screen.getByText("Inactive")).toBeInTheDocument()
  })

  it("shows an empty state message when there are no customers", () => {
    render(
      <CustomerTable
        customers={[]}
        isLoading={false}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    )

    expect(screen.getByText(/no customers found/i)).toBeInTheDocument()
  })

  it("fires onEdit with the customer when the edit button is clicked", async () => {
    const user = userEvent.setup()
    const onEdit = vi.fn()
    render(
      <CustomerTable
        customers={customers}
        isLoading={false}
        onEdit={onEdit}
        onDelete={vi.fn()}
      />
    )

    await user.click(screen.getByRole("button", { name: /edit john doe/i }))

    expect(onEdit).toHaveBeenCalledWith(customers[0])
  })

  it("fires onDelete with the customer when the delete button is clicked", async () => {
    const user = userEvent.setup()
    const onDelete = vi.fn()
    render(
      <CustomerTable
        customers={customers}
        isLoading={false}
        onEdit={vi.fn()}
        onDelete={onDelete}
      />
    )

    await user.click(screen.getByRole("button", { name: /delete jane doe/i }))

    expect(onDelete).toHaveBeenCalledWith(customers[1])
  })
})