import { describe, expect, it, vi } from "vitest"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { CustomerFormDialog } from "./customer-form-dialog"
import type { Customer, CustomerInput } from "@/types/customer"

const customer: Customer = {
  id: 5,
  name: "John Doe",
  email: "john@example.com",
  phone: "+91 9876543210",
  status: "Inactive",
  createdAt: "2026-08-17T17:56:16.403Z",
}

const renderDialog = (overrides: {
  open?: boolean
  customer?: Customer | null
  onSubmit?: (values: CustomerInput) => Promise<void>
  onOpenChange?: (open: boolean) => void
} = {}) => {
  const { open = true, customer: editCustomer = null, onSubmit = vi.fn(), onOpenChange = vi.fn() } = overrides
  render(
    <CustomerFormDialog
      open={open}
      onOpenChange={onOpenChange}
      customer={editCustomer}
      onSubmit={onSubmit}
    />
  )
  return { onSubmit, onOpenChange }
}

describe("CustomerFormDialog", () => {
  it("shows an empty form in create mode", () => {
    renderDialog()

    const dialog = screen.getByRole("dialog")
    expect(within(dialog).getByRole("heading", { name: /add customer/i })).toBeInTheDocument()
    expect(within(dialog).getByLabelText(/name/i)).toHaveValue("")
    expect(within(dialog).getByLabelText(/email/i)).toHaveValue("")
    expect(within(dialog).getByLabelText(/phone/i)).toHaveValue("")
    expect(within(dialog).getByRole("button", { name: /create customer/i })).toBeInTheDocument()
  })

  it("pre-populates the form with existing data in edit mode", () => {
    renderDialog({ customer })

    const dialog = screen.getByRole("dialog")
    expect(within(dialog).getByRole("heading", { name: /edit customer/i })).toBeInTheDocument()
    expect(within(dialog).getByLabelText(/name/i)).toHaveValue("John Doe")
    expect(within(dialog).getByLabelText(/email/i)).toHaveValue("john@example.com")
    expect(within(dialog).getByLabelText(/phone/i)).toHaveValue("+91 9876543210")
    expect(within(dialog).getByRole("button", { name: /save changes/i })).toBeInTheDocument()
  })

  it("shows validation errors when submitting an empty form", async () => {
    const user = userEvent.setup()
    const { onSubmit } = renderDialog()

    await user.click(screen.getByRole("button", { name: /create customer/i }))

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText("Name is required")).toBeInTheDocument()
    expect(screen.getByText("Email is required")).toBeInTheDocument()
    expect(screen.getByText("Phone is required")).toBeInTheDocument()
  })

  it("shows a validation error for an invalid email", async () => {
    const user = userEvent.setup()
    const { onSubmit } = renderDialog()

    await user.type(screen.getByLabelText(/name/i), "John")
    await user.type(screen.getByLabelText(/email/i), "not-an-email")
    await user.type(screen.getByLabelText(/phone/i), "123")
    await user.click(screen.getByRole("button", { name: /create customer/i }))

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText(/valid email address/i)).toBeInTheDocument()
  })

  it("submits trimmed values on a valid form", async () => {
    const user = userEvent.setup()
    const { onSubmit } = renderDialog()

    await user.type(screen.getByLabelText(/name/i), "  John Doe  ")
    await user.type(screen.getByLabelText(/email/i), "john@example.com")
    await user.type(screen.getByLabelText(/phone/i), "+91 9876543210")
    await user.click(screen.getByRole("button", { name: /create customer/i }))

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith({
      name: "John Doe",
      email: "john@example.com",
      phone: "+91 9876543210",
      status: "Active",
    })
  })

  it("closes the dialog after a successful submit", async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    renderDialog({ onOpenChange, onSubmit })

    await user.type(screen.getByLabelText(/name/i), "John")
    await user.type(screen.getByLabelText(/email/i), "john@example.com")
    await user.type(screen.getByLabelText(/phone/i), "123")
    await user.click(screen.getByRole("button", { name: /create customer/i }))

    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("keeps the dialog open and shows the API error when submit fails", async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const onSubmit = vi.fn().mockRejectedValue(
      new Error("A customer with this email already exists")
    )
    renderDialog({ onOpenChange, onSubmit })

    await user.type(screen.getByLabelText(/name/i), "John")
    await user.type(screen.getByLabelText(/email/i), "john@example.com")
    await user.type(screen.getByLabelText(/phone/i), "123")
    await user.click(screen.getByRole("button", { name: /create customer/i }))

    expect(onOpenChange).not.toHaveBeenCalled()
    expect(screen.getByRole("alert")).toHaveTextContent(
      "A customer with this email already exists"
    )
  })

  it("cancels via the cancel button", async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    renderDialog({ onOpenChange })

    await user.click(screen.getByRole("button", { name: /^cancel$/i }))

    expect(onOpenChange).toHaveBeenCalledWith(false)
  })
})