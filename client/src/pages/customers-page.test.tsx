import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { CustomersPage } from "./customers-page"
import { customersApi } from "@/services/customers"
import type { Customer } from "@/types/customer"

vi.mock("@/services/customers", () => ({
  customersApi: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}))

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

import { toast } from "sonner"

const john: Customer = {
  id: 1,
  name: "John Doe",
  email: "john@example.com",
  phone: "+91 9876543210",
  status: "Active",
  createdAt: "2026-08-17T17:56:16.403Z",
}

const jane: Customer = {
  id: 2,
  name: "Jane Smith",
  email: "jane@example.com",
  phone: "+1 555 0100",
  status: "Inactive",
  createdAt: "2026-08-18T10:00:00.000Z",
}

const mockedCustomersApi = vi.mocked(customersApi)
const mockedToast = vi.mocked(toast)

beforeEach(() => {
  vi.clearAllMocks()
})

describe("CustomersPage", () => {
  it("shows a loading skeleton then renders the customer list", async () => {
    let resolveList!: (value: Customer[]) => void
    mockedCustomersApi.list.mockReturnValueOnce(
      new Promise<Customer[]>((resolve) => {
        resolveList = resolve
      })
    )

    render(<CustomersPage />)

    expect(screen.queryByRole("table")).not.toBeInTheDocument()

    resolveList([john, jane])
    expect(await screen.findByText("John Doe")).toBeInTheDocument()
    expect(screen.getByText("Jane Smith")).toBeInTheDocument()
    expect(screen.getByText("2 customers")).toBeInTheDocument()
  })

  it("shows an empty state when there are no customers", async () => {
    mockedCustomersApi.list.mockResolvedValue([])

    render(<CustomersPage />)

    expect(await screen.findByText(/no customers found/i)).toBeInTheDocument()
  })

  it("shows an error state with a retry button when loading fails", async () => {
    mockedCustomersApi.list.mockRejectedValueOnce(new Error("Network error"))
    mockedCustomersApi.list.mockResolvedValueOnce([john])

    render(<CustomersPage />)

    expect(await screen.findByText("Network error")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: /retry/i }))

    expect(await screen.findByText("John Doe")).toBeInTheDocument()
  })

  it("filters the list by name as the user types", async () => {
    const user = userEvent.setup()
    mockedCustomersApi.list.mockResolvedValue([john, jane])

    render(<CustomersPage />)

    await screen.findByText("John Doe")

    await user.type(screen.getByLabelText(/search customers by name/i), "jane")

    expect(screen.queryByText("John Doe")).not.toBeInTheDocument()
    expect(screen.getByText("Jane Smith")).toBeInTheDocument()
    expect(screen.getByText("1 customer")).toBeInTheDocument()
  })

  it("creates a customer through the dialog and refreshes the list", async () => {
    const user = userEvent.setup()
    mockedCustomersApi.list.mockResolvedValueOnce([])
    mockedCustomersApi.create.mockResolvedValue(john)
    mockedCustomersApi.list.mockResolvedValue([john])

    render(<CustomersPage />)

    await screen.findByText(/no customers found/i)

    await user.click(screen.getByRole("button", { name: /add customer/i }))

    const dialog = screen.getByRole("dialog")
    await user.type(within(dialog).getByLabelText(/name/i), "John Doe")
    await user.type(within(dialog).getByLabelText(/email/i), "john@example.com")
    await user.type(within(dialog).getByLabelText(/phone/i), "+91 9876543210")
    await user.click(within(dialog).getByRole("button", { name: /create customer/i }))

    await waitFor(() => {
      expect(mockedCustomersApi.create).toHaveBeenCalledWith({
        name: "John Doe",
        email: "john@example.com",
        phone: "+91 9876543210",
        status: "Active",
      })
    })
    expect(mockedToast.success).toHaveBeenCalledWith(
      "Customer created successfully"
    )
    expect(await screen.findByText("John Doe")).toBeInTheDocument()
  })

  it("edits an existing customer and refreshes the list", async () => {
    const user = userEvent.setup()
    mockedCustomersApi.list.mockResolvedValueOnce([john])
    mockedCustomersApi.update.mockResolvedValue({ ...john, name: "John Doe Jr." })
    mockedCustomersApi.list.mockResolvedValue([{ ...john, name: "John Doe Jr." }])

    render(<CustomersPage />)

    await screen.findByText("John Doe")

    await user.click(screen.getByRole("button", { name: /edit john doe/i }))

    const dialog = screen.getByRole("dialog")
    expect(within(dialog).getByLabelText(/name/i)).toHaveValue("John Doe")

    const nameInput = within(dialog).getByLabelText(/name/i)
    await user.clear(nameInput)
    await user.type(nameInput, "John Doe Jr.")
    await user.click(within(dialog).getByRole("button", { name: /save changes/i }))

    await waitFor(() => {
      expect(mockedCustomersApi.update).toHaveBeenCalledWith(1, {
        name: "John Doe Jr.",
        email: "john@example.com",
        phone: "+91 9876543210",
        status: "Active",
      })
    })
    expect(mockedToast.success).toHaveBeenCalledWith(
      "Customer updated successfully"
    )
    expect(await screen.findByText("John Doe Jr.")).toBeInTheDocument()
  })

  it("deletes a customer after confirmation and refreshes the list", async () => {
    const user = userEvent.setup()
    mockedCustomersApi.list.mockResolvedValueOnce([john])
    mockedCustomersApi.remove.mockResolvedValue({ id: 1 })
    mockedCustomersApi.list.mockResolvedValue([])

    render(<CustomersPage />)

    await screen.findByText("John Doe")

    await user.click(screen.getByRole("button", { name: /delete john doe/i }))

    const dialog = screen.getByRole("alertdialog")
    expect(within(dialog).getByText(/are you sure you want to delete/i)).toBeInTheDocument()

    await user.click(within(dialog).getByRole("button", { name: /^delete$/i }))

    await waitFor(() => {
      expect(mockedCustomersApi.remove).toHaveBeenCalledWith(1)
    })
    expect(mockedToast.success).toHaveBeenCalledWith(
      "Customer deleted successfully"
    )
    expect(await screen.findByText(/no customers found/i)).toBeInTheDocument()
  })

  it("keeps the customer when the delete confirmation is cancelled", async () => {
    const user = userEvent.setup()
    mockedCustomersApi.list.mockResolvedValue([john])

    render(<CustomersPage />)

    await screen.findByText("John Doe")

    await user.click(screen.getByRole("button", { name: /delete john doe/i }))
    await user.click(screen.getByRole("button", { name: /^cancel$/i }))

    expect(mockedCustomersApi.remove).not.toHaveBeenCalled()
    expect(screen.getByText("John Doe")).toBeInTheDocument()
  })
})