import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { CustomerFilters } from "./customer-filters"

describe("CustomerFilters", () => {
  it("renders the search input and status select", () => {
    render(
      <CustomerFilters
        searchTerm=""
        onSearchTermChange={vi.fn()}
        statusFilter="All"
        onStatusFilterChange={vi.fn()}
      />
    )

    expect(
      screen.getByLabelText(/search customers by name/i)
    ).toBeInTheDocument()
    expect(screen.getByRole("combobox", { name: /filter by status/i })).toBeInTheDocument()
  })

  it("calls onSearchTermChange as the user types", async () => {
    const user = userEvent.setup()
    const onSearchTermChange = vi.fn()
    render(
      <CustomerFilters
        searchTerm=""
        onSearchTermChange={onSearchTermChange}
        statusFilter="All"
        onStatusFilterChange={vi.fn()}
      />
    )

    await user.type(screen.getByLabelText(/search customers by name/i), "jo")

    expect(onSearchTermChange).toHaveBeenCalled()
    const values = onSearchTermChange.mock.calls.map((call) => call[0]).join("")
    expect(values).toBe("jo")
  })

  it("shows a clear-filters button only when filters are active", () => {
    const { rerender } = render(
      <CustomerFilters
        searchTerm=""
        onSearchTermChange={vi.fn()}
        statusFilter="All"
        onStatusFilterChange={vi.fn()}
      />
    )
    expect(screen.queryByRole("button", { name: /clear filters/i })).not.toBeInTheDocument()

    rerender(
      <CustomerFilters
        searchTerm="john"
        onSearchTermChange={vi.fn()}
        statusFilter="All"
        onStatusFilterChange={vi.fn()}
      />
    )
    expect(screen.getByRole("button", { name: /clear filters/i })).toBeInTheDocument()
  })

  it("resets filters when clear is clicked", async () => {
    const user = userEvent.setup()
    const onSearchTermChange = vi.fn()
    const onStatusFilterChange = vi.fn()
    render(
      <CustomerFilters
        searchTerm="john"
        onSearchTermChange={onSearchTermChange}
        statusFilter="Inactive"
        onStatusFilterChange={onStatusFilterChange}
      />
    )

    await user.click(screen.getByRole("button", { name: /clear filters/i }))

    expect(onSearchTermChange).toHaveBeenCalledWith("")
    expect(onStatusFilterChange).toHaveBeenCalledWith("All")
  })
})