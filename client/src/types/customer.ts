export type CustomerStatus = "Active" | "Inactive"

export interface Customer {
  id: number
  name: string
  email: string
  phone: string
  status: CustomerStatus
  createdAt: string
}

export interface CustomerInput {
  name: string
  email: string
  phone: string
  status: CustomerStatus
}

export interface CustomerFormValues {
  name: string
  email: string
  phone: string
  status: CustomerStatus
}