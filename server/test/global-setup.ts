import { execSync } from "node:child_process"
import dotenv from "dotenv"
import mysql from "mysql2/promise"

dotenv.config({ path: ".env.test" })

const TEST_DATABASE = "mini_crm_test"

export default async function globalSetup() {
  const databaseUrl = process.env.DATABASE_URL

  if (!databaseUrl) {
    throw new Error("DATABASE_URL must be set when running the test suite")
  }

  const url = new URL(databaseUrl)
  const host = url.hostname
  const port = url.port || "3306"
  const user = decodeURIComponent(url.username)
  const password = decodeURIComponent(url.password)

  const connection = await mysql.createConnection({ host, port, user, password })
  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${TEST_DATABASE}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    )
  } finally {
    await connection.end()
  }

  execSync("npx prisma migrate deploy", {
    cwd: process.cwd(),
    env: {
      ...process.env,
      DATABASE_URL: `mysql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${TEST_DATABASE}`,
    },
    stdio: "inherit",
  })
}