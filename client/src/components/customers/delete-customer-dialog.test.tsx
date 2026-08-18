import { describe, expect, it, vi } from "vitest"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { DeleteCustomerDialog } from "./delete-customer-dialog"
import type { Customer } from "@/types/customer"

const customer: Customer = {
  id: 9,
  name: "John Doe",
  email: "john@example.com",
  phone: "+91 9876543210",
  status: "Active",
  createdAt: "2026-08-17T17:56:16.403Z",
}

describe("DeleteCustomerDialog", () => {
  it("is closed when no customer is provided", () => {
    render(
      <DeleteCustomerDialog
        customer={null}
        isDeleting={false}
        onOpenChange={vi.fn()}
        onConfirm={vi.fn()}
      />
    )

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
  })

  it("shows the confirmation message with the customer name", () => {
    render(
      <DeleteCustomerDialog
        customer={customer}
        isDeleting={false}
        onOpenChange={vi.fn()}
        onConfirm={vi.fn()}
      />
    )

    const dialog = screen.getByRole("alertdialog")
    expect(within(dialog).getByText(/are you sure you want to delete/i)).toBeInTheDocument()
    expect(within(dialog).getByText("John Doe")).toBeInTheDocument()
  })

  it("calls onConfirm when Delete is confirmed", async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn().mockResolvedValue(undefined)
    render(
      <DeleteCustomerDialog
        customer={customer}
        isDeleting={false}
        onOpenChange={vi.fn()}
        onConfirm={onConfirm}
      />
    )

    await user.click(screen.getByRole("button", { name: /^delete$/i }))

    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it("disables the delete button while deleting", () => {
    render(
      <DeleteCustomerDialog
        customer={customer}
        isDeleting
        onOpenChange={vi.fn()}
        onConfirm={vi.fn()}
      />
    )

    expect(screen.getByRole("button", { name: /deleting/i })).toBeDisabled()
  })

  it("closes when Cancel is clicked", async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(
      <DeleteCustomerDialog
        customer={customer}
        isDeleting={false}
        onOpenChange={onOpenChange}
        onConfirm={vi.fn()}
      />
    )

    await user.click(screen.getByRole("button", { name: /^cancel$/i }))

    expect(onOpenChange).toHaveBeenCalledWith(false)
  })
})