import { describe, expect, it } from "vitest"
import { validateCustomerForm } from "./validation"
import type { CustomerFormValues } from "@/types/customer"

const validValues: CustomerFormValues = {
  name: "John Doe",
  email: "john@example.com",
  phone: "+91 9876543210",
  status: "Active",
}

describe("validateCustomerForm", () => {
  it("returns no errors for a valid form", () => {
    expect(validateCustomerForm(validValues)).toEqual({})
  })

  it("flags an empty name", () => {
    const errors = validateCustomerForm({ ...validValues, name: "   " })
    expect(errors.name).toBeDefined()
  })

  it("flags an empty email", () => {
    const errors = validateCustomerForm({ ...validValues, email: "" })
    expect(errors.email).toBeDefined()
  })

  it("flags an invalid email format", () => {
    const errors = validateCustomerForm({
      ...validValues,
      email: "not-an-email",
    })
    expect(errors.email).toMatch(/valid email/i)
  })

  it("accepts email with surrounding whitespace", () => {
    const errors = validateCustomerForm({
      ...validValues,
      email: "  john@example.com  ",
    })
    expect(errors.email).toBeUndefined()
  })

  it("flags an empty phone", () => {
    const errors = validateCustomerForm({ ...validValues, phone: "" })
    expect(errors.phone).toBeDefined()
  })

  it("flags an invalid status", () => {
    const errors = validateCustomerForm({
      ...validValues,
      status: "Pending" as CustomerFormValues["status"],
    })
    expect(errors.status).toBeDefined()
  })

  it("returns multiple errors at once", () => {
    const errors = validateCustomerForm({ name: "", email: "x", phone: "", status: "Active" })
    expect(Object.keys(errors)).toEqual(
      expect.arrayContaining(["name", "email", "phone"])
    )
  })
})