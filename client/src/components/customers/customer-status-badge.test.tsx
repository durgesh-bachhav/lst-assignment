import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { CustomerStatusBadge } from "./customer-status-badge"

describe("CustomerStatusBadge", () => {
  it("renders Active status", () => {
    render(<CustomerStatusBadge status="Active" />)
    expect(screen.getByText("Active")).toBeInTheDocument()
  })

  it("renders Inactive status", () => {
    render(<CustomerStatusBadge status="Inactive" />)
    expect(screen.getByText("Inactive")).toBeInTheDocument()
  })
})