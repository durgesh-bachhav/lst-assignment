import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"
import request from "supertest"
import { app } from "../src/app"
import { prisma } from "../src/lib/prisma"

const validPayload = {
  name: "John Doe",
  email: "john@example.com",
  phone: "+91 9876543210",
  status: "Active",
}

beforeAll(async () => {
  await prisma.$connect()
})

beforeEach(async () => {
  await prisma.customer.deleteMany()
})

afterAll(async () => {
  await prisma.$disconnect()
})

describe("GET /api/customers", () => {
  it("returns an empty list when there are no customers", async () => {
    const res = await request(app).get("/api/customers")

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ success: true, data: [] })
  })

  it("returns all persisted customers", async () => {
    await prisma.customer.create({ data: validPayload })
    await prisma.customer.create({
      data: { ...validPayload, email: "jane@example.com", name: "Jane Doe" },
    })

    const res = await request(app).get("/api/customers")

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data).toHaveLength(2)
    const emails = res.body.data.map((c: { email: string }) => c.email).sort()
    expect(emails).toEqual(["jane@example.com", "john@example.com"])
  })
})

describe("POST /api/customers", () => {
  it("creates a customer with valid data (201)", async () => {
    const res = await request(app)
      .post("/api/customers")
      .send(validPayload)

    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
    expect(res.body.data).toMatchObject(validPayload)
    expect(res.body.data).toHaveProperty("id")
    expect(res.body.data).toHaveProperty("createdAt")

    const saved = await prisma.customer.findUnique({
      where: { email: validPayload.email },
    })
    expect(saved).not.toBeNull()
})

  it("persists the created customer in MySQL", async () => {
    const before = await prisma.customer.count()
    await request(app).post("/api/customers").send(validPayload)
    const after = await prisma.customer.count()

    expect(after).toBe(before + 1)
  })

  it("returns 400 when required fields are missing", async () => {
    const res = await request(app).post("/api/customers").send({})

    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
    expect(res.body.error.message).toBe("Validation failed")
    expect(res.body.error.details).toHaveProperty("name")
    expect(res.body.error.details).toHaveProperty("email")
    expect(res.body.error.details).toHaveProperty("phone")
    expect(res.body.error.details).toHaveProperty("status")
  })

  it("returns 400 for an invalid email format", async () => {
    const res = await request(app)
      .post("/api/customers")
      .send({ ...validPayload, email: "not-an-email" })

    expect(res.status).toBe(400)
    expect(res.body.error.details.email[0]).toMatch(/valid email/i)
  })

  it("returns 400 for an invalid status value", async () => {
    const res = await request(app)
      .post("/api/customers")
      .send({ ...validPayload, status: "Pending" })

    expect(res.status).toBe(400)
    expect(res.body.error.details.status).toBeDefined()
  })

  it("returns 409 when the email already exists", async () => {
    await prisma.customer.create({ data: validPayload })

    const res = await request(app)
      .post("/api/customers")
      .send({ ...validPayload, name: "Another John" })

    expect(res.status).toBe(409)
    expect(res.body.success).toBe(false)
    expect(res.body.error.message).toMatch(/already exists/i)
  })
})

describe("PUT /api/customers/:id", () => {
  it("updates an existing customer (200)", async () => {
    const customer = await prisma.customer.create({ data: validPayload })
    const update = {
      name: "John Updated",
      email: "john@example.com",
      phone: "+1 555 0101",
      status: "Inactive",
    }

    const res = await request(app)
      .put(`/api/customers/${customer.id}`)
      .send(update)

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data).toMatchObject(update)

    const saved = await prisma.customer.findUnique({
      where: { id: customer.id },
    })
    expect(saved?.name).toBe("John Updated")
    expect(saved?.status).toBe("Inactive")
  })

  it("returns 404 for a non-existent customer", async () => {
    const res = await request(app)
      .put("/api/customers/999999")
      .send(validPayload)

    expect(res.status).toBe(404)
    expect(res.body.error.message).toBe("Customer not found")
  })

  it("returns 400 for a non-numeric id", async () => {
    const res = await request(app)
      .put("/api/customers/abc")
      .send(validPayload)

    expect(res.status).toBe(400)
    expect(res.body.error.message).toBe("Validation failed")
  })

  it("returns 400 for invalid body data on update", async () => {
    const customer = await prisma.customer.create({ data: validPayload })

    const res = await request(app)
      .put(`/api/customers/${customer.id}`)
      .send({ ...validPayload, email: "invalid-email" })

    expect(res.status).toBe(400)
  })

  it("returns 409 when updating to an email used by another customer", async () => {
    const first = await prisma.customer.create({ data: validPayload })
    await prisma.customer.create({
      data: { ...validPayload, email: "jane@example.com" },
    })

    const res = await request(app)
      .put(`/api/customers/${first.id}`)
      .send({ ...validPayload, email: "jane@example.com" })

    expect(res.status).toBe(409)
    expect(res.body.error.message).toMatch(/already exists/i)
  })
})

describe("DELETE /api/customers/:id", () => {
  it("deletes an existing customer (200)", async () => {
    const customer = await prisma.customer.create({ data: validPayload })

    const res = await request(app).delete(`/api/customers/${customer.id}`)

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data).toEqual({ id: customer.id })

    const saved = await prisma.customer.findUnique({
      where: { id: customer.id },
    })
    expect(saved).toBeNull()
  })

  it("returns 404 for a non-existent customer", async () => {
    const res = await request(app).delete("/api/customers/999999")

    expect(res.status).toBe(404)
    expect(res.body.error.message).toBe("Customer not found")
  })

  it("returns 400 for a non-numeric id", async () => {
    const res = await request(app).delete("/api/customers/xyz")

    expect(res.status).toBe(400)
    expect(res.body.error.message).toBe("Validation failed")
  })
})

describe("Health & error handling", () => {
  it("responds on GET /api/health", async () => {
    const res = await request(app).get("/api/health")

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
  })

  it("returns 404 JSON for unknown routes", async () => {
    const res = await request(app).get("/api/nope")

    expect(res.status).toBe(404)
    expect(res.body.success).toBe(false)
    expect(res.body.error.message).toBeDefined()
  })

  it("does not leak internal details on server errors", async () => {
    const res = await request(app).get("/api/nope")

    expect(res.body.error.message).not.toMatch(/at .*\(/i)
    expect(res.body.error.stack).toBeUndefined()
  })
})