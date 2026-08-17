import { Badge } from "@/components/ui/badge"
import type { CustomerStatus } from "@/types/customer"

export function CustomerStatusBadge({ status }: { status: CustomerStatus }) {
  return (
    <Badge
      variant={status === "Active" ? "default" : "secondary"}
      data-slot="status-badge"
    >
      {status}
    </Badge>
  )
}