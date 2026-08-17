import type { CustomerFormValues } from "@/types/customer"

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export interface FormErrors {
  name?: string
  email?: string
  phone?: string
  status?: string
}

export function validateCustomerForm(
  values: CustomerFormValues
): FormErrors {
  const errors: FormErrors = {}

  if (!values.name.trim()) {
    errors.name = "Name is required"
  }

  if (!values.email.trim()) {
    errors.email = "Email is required"
  } else if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = "Please enter a valid email address"
  }

  if (!values.phone.trim()) {
    errors.phone = "Phone is required"
  }

  if (values.status !== "Active" && values.status !== "Inactive") {
    errors.status = "Status must be either Active or Inactive"
  }

  return errors
}