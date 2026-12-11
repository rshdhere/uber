import request from "supertest";
import { expect, test } from "vitest";
import { createApp } from "../../apps/api/v1/src/app.ts";

const app = createApp();

test("a signed-out request returns a null session", async () => {
  const response = await request(app)
    .get("/api/auth/get-session")
    .expect(200)
    .expect("Content-Type", /json/);
  expect(response.body).toBeNull();
});

test.each(["/login", "/api/auth/sign-in/email"])(
  "%s rejects a missing password",
  async (path) => {
    await request(app)
      .post(path)
      .send({ email: "person@example.test" })
      .expect(400)
      .expect("Content-Type", /json/);
  },
);
