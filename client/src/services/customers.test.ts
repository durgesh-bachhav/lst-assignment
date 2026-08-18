import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { ApiClientError, customersApi } from "./customers"
import type { Customer } from "@/types/customer"

const mockCustomer: Customer = {
  id: 1,
  name: "John Doe",
  email: "john@example.com",
  phone: "+91 9876543210",
  status: "Active",
  createdAt: "2026-08-17T17:56:16.403Z",
}

describe("customersApi", () => {
  let fetchMock: ReturnType<typeof vi.fn>

  beforeEach(() => {
    fetchMock = vi.fn()
    vi.stubGlobal("fetch", fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("lists customers from the API", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, data: [mockCustomer] }),
    })

    const customers = await customersApi.list()

    expect(customers).toEqual([mockCustomer])
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:5000/api/customers",
      expect.objectContaining({ headers: { "Content-Type": "application/json" } })
    )
  })

  it("creates a customer with a POST request", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ success: true, data: mockCustomer }),
    })

    const input = {
      name: "John Doe",
      email: "john@example.com",
      phone: "+91 9876543210",
      status: "Active" as const,
    }
    const customer = await customersApi.create(input)

    expect(customer).toEqual(mockCustomer)
    const [, init] = fetchMock.mock.calls[0]
    expect(init.method).toBe("POST")
    expect(JSON.parse(init.body as string)).toEqual(input)
  })

  it("updates a customer with a PUT request to the right path", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, data: mockCustomer }),
    })

    await customersApi.update(7, {
      name: "John",
      email: "john@example.com",
      phone: "123",
      status: "Inactive",
    })

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe("http://localhost:5000/api/customers/7")
    expect(init.method).toBe("PUT")
  })

  it("deletes a customer with a DELETE request", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, data: { id: 7 } }),
    })

    const result = await customersApi.remove(7)

    expect(result).toEqual({ id: 7 })
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe("http://localhost:5000/api/customers/7")
    expect(init.method).toBe("DELETE")
  })

  it("throws an ApiClientError with the server message on failure", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 409,
      json: async () => ({
        success: false,
        error: { message: "A customer with this email already exists" },
      }),
    })

    const promise = customersApi.create({
      name: "John",
      email: "john@example.com",
      phone: "1",
      status: "Active",
    })

    await expect(promise).rejects.toMatchObject({
      name: "ApiClientError",
      status: 409,
      message: "A customer with this email already exists",
    })
  })

  it("throws an ApiClientError with field details on validation errors", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({
        success: false,
        error: {
          message: "Validation failed",
          details: { email: ["Email must be a valid email address"] },
        },
      }),
    })

    const promise = customersApi.list()

    await expect(promise).rejects.toBeInstanceOf(ApiClientError)
    await expect(promise).rejects.toMatchObject({
      status: 400,
      details: { email: ["Email must be a valid email address"] },
    })
  })

  it("throws a fallback message when the response is not JSON", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => {
        throw new Error("invalid json")
      },
    })

    await expect(customersApi.list()).rejects.toMatchObject({
      message: expect.stringContaining("Something went wrong"),
    })
  })
})