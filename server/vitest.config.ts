import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    environment: "node",
    env: {
      DATABASE_URL: "mysql://crm_user:crm_password@localhost:3306/mini_crm_test",
      NODE_ENV: "test",
      CLIENT_ORIGIN: "http://localhost:5173",
    },
    globalSetup: ["./test/global-setup.ts"],
    fileParallelism: false,
    testTimeout: 20000,
    hookTimeout: 60000,
  },
})