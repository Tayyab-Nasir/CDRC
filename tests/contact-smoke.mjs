import assert from "node:assert/strict";
const base = "http://localhost:5173";
const post = async (data, origin = base) =>
  fetch(base + "/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin },
    body: JSON.stringify(data),
  });
const payload = {
  id: crypto.randomUUID(),
  name: "Local QA",
  email: "cdrc-qa@example.invalid",
  phone: "",
  service: "Architecture",
  message: "Local verification only. No email delivery.",
  website: "",
};
for (const route of [
  "/",
  "/about",
  "/services",
  "/projects",
  "/projects/london-residence",
  "/projects/dubai-residence",
  "/projects/city-business-center",
  "/projects/dubai-residence-ii",
  "/contact",
  "/privacy",
]) {
  const res = await fetch(base + route);
  assert.equal(res.status, 200, route);
  const body = await res.text();
  assert.ok(!body.includes("Internal Server Error"), route);
}
assert.equal((await fetch(base + "/projects/does-not-exist")).status, 404);
assert.equal((await post({ ...payload, email: "bad" })).status, 400);
assert.equal((await post(payload, "https://invalid.example")).status, 403);
assert.equal(
  (await post({ ...payload, message: "a".repeat(17000) })).status,
  413,
);
const created = await post(payload);
assert.equal(created.status, 201, await created.text());
assert.equal((await post(payload)).status, 200);
assert.equal(
  (
    await post({
      ...payload,
      message: "An edited enquiry with the same identifier.",
    })
  ).status,
  409,
);
console.log(
  "PASS: 10 routes, unknown-project 404, form validation, origin guard, byte limit, local storage, duplicate retry and changed-payload conflict.",
);
