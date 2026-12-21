const request = require("supertest");
const app = require("../app");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

describe("API protections (no database connection)", () => {
    const originalSecret = process.env.JWT_SECRET;
    beforeAll(() => { process.env.JWT_SECRET = "unit-test-secret-not-for-production-123"; });
    afterAll(() => {
        if (originalSecret === undefined) delete process.env.JWT_SECRET;
        else process.env.JWT_SECRET = originalSecret;
    });
    afterEach(() => jest.restoreAllMocks());

    test("API starts and exposes security headers", async () => {
        const res = await request(app).get("/");
        expect(res.status).toBe(200);
        expect(res.headers["x-content-type-options"]).toBe("nosniff");
        expect(res.headers["x-powered-by"]).toBeUndefined();
    });
    test("unknown route returns JSON 404", async () => {
        const res = await request(app).get("/api/unknown");
        expect(res.status).toBe(404);
        expect(res.body.message).toBe("API route not found");
    });
    test("health endpoint reports disconnected database", async () => {
        const res = await request(app).get("/api/health");
        expect(res.status).toBe(503);
        expect(res.body.database).toBe("disconnected");
    });
    test.each(["/api/ai/history", "/api/admin/dashboard", "/api/profile/me"])("rejects anonymous access to %s", async path => {
        const res = await request(app).get(path);
        expect(res.status).toBe(401);
    });
    test("rejects invalid tokens", async () => {
        expect((await request(app).get("/api/auth/profile").set("Authorization", "Bearer invalid")).status).toBe(401);
    });
    test("candidate cannot access admin statistics", async () => {
        const id = "507f1f77bcf86cd799439011";
        jest.spyOn(User, "findById").mockResolvedValue({ _id: id, role: "candidate", isBlocked: false });
        const token = jwt.sign({ id }, process.env.JWT_SECRET, { algorithm: "HS256" });
        const res = await request(app).get("/api/admin/dashboard").set("Authorization", "Bearer " + token);
        expect(res.status).toBe(403);
    });
    test("registration refuses self-assigned admin role", async () => {
        const res = await request(app).post("/api/auth/register").send({ name: "Demo", email: "demo@example.com", password: "not-a-real-password", role: "admin" });
        expect(res.status).toBe(400);
    });
    test("allows the deployed Netlify frontend", async () => {
        const origin = "https://hirenova-ai-portal.netlify.app";
        const res = await request(app).get("/").set("Origin", origin);
        expect(res.status).toBe(200);
        expect(res.headers["access-control-allow-origin"]).toBe(origin);
    });
    test("allows login preflight from the deployed frontend", async () => {
        const origin = "https://hirenova-ai-portal.netlify.app";
        const res = await request(app)
            .options("/api/auth/login")
            .set("Origin", origin)
            .set("Access-Control-Request-Method", "POST")
            .set("Access-Control-Request-Headers", "content-type,authorization");
        expect(res.status).toBe(204);
        expect(res.headers["access-control-allow-origin"]).toBe(origin);
        expect(res.headers["access-control-allow-methods"]).toContain("POST");
    });
    test("rejects unapproved browser origin", async () => {
        const res = await request(app).get("/").set("Origin", "https://unapproved.example.invalid");
        expect(res.status).toBe(403);
    });
});
