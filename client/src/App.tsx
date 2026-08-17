import { Toaster } from "@/components/ui/sonner"
import { CustomersPage } from "@/pages/customers-page"

export function App() {
  return (
    <div className="min-h-svh bg-background text-foreground">
      <CustomersPage />
      <Toaster position="top-right" richColors />
    </div>
  )
}

export default App