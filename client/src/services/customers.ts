import type { Customer, CustomerInput } from "@/types/customer"

const API_BASE_URL =
  (import.meta.env.VITE_API_URL as string | undefined) ??
  "http://localhost:4000/api"

interface ApiSuccessResponse<T> {
  success: boolean
  data: T
}

interface ApiErrorPayload {
  success: boolean
  error: {
    message: string
    details?: Record<string, string[]>
  }
}

export class ApiClientError extends Error {
  readonly status: number
  readonly details?: Record<string, string[]>

  constructor(
    message: string,
    status: number,
    details?: Record<string, string[]>
  ) {
    super(message)
    this.name = "ApiClientError"
    this.status = status
    this.details = details
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  })

  const body = (await response.json().catch(() => null)) as
    | ApiSuccessResponse<T>
    | ApiErrorPayload
    | null

  if (!response.ok) {
    const error = body as ApiErrorPayload | null
    throw new ApiClientError(
      error?.error?.message ?? "Something went wrong. Please try again.",
      response.status,
      error?.error?.details
    )
  }

  return (body as ApiSuccessResponse<T>).data
}

export const customersApi = {
  list: () => request<Customer[]>("/customers"),

  create: (input: CustomerInput) =>
    request<Customer>("/customers", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  update: (id: number, input: CustomerInput) =>
    request<Customer>(`/customers/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    }),

  remove: (id: number) =>
    request<{ id: number }>(`/customers/${id}`, {
      method: "DELETE",
    }),
}