import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { spawnSync } from "node:child_process";
import { once } from "node:events";
import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import products from "../routes/productRoutes.js";
import carts from "../routes/cartRoutes.js";
import auth from "../routes/authRoutes.js";
import Product from "../models/ProductModel.js";
import Cart from "../models/cartModel.js";
import User from "../models/userModel.js";

const admin = "650000000000000000000001";
const customer = "650000000000000000000002";
const wine = { name: "Estate Red", price: 24, image: "/wine/1.webp" };
const key = "local-test-signing-secret";
let server;
let url;

before(async () => {
  const app = express();
  app.use(express.json());
  app.use("/products", products);
  app.use("/cart", carts);
  app.use("/auth", auth);
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  url = "http://127.0.0.1:" + server.address().port;
});

after(() => new Promise(resolve => server.close(resolve)));

function request(path, { method = "GET", token, body } = {}) {
  const headers = { "content-type": "application/json" };
  if (token) headers.authorization = "Bearer " + token;
  return fetch(url + path, { method, headers, body: JSON.stringify(body), signal: AbortSignal.timeout(1200) });
}

test("public catalog lists inventory and returns the requested document", async t => {
  t.mock.method(Product, "find", async () => [wine]);
  t.mock.method(Product, "findById", async () => wine);
  const list = await request("/products");
  assert.equal(list.status, 200);
  assert.deepEqual(await list.json(), [wine]);
  const result = await request("/products/" + admin);
  assert.deepEqual(await result.json(), wine);
});

test("unavailable catalog returns a completed JSON error", async t => {
  t.mock.method(Product, "find", async () => { throw new Error("lookup failed"); });
  const result = await request("/products");
  assert.equal(result.status, 500);
  assert.equal(typeof (await result.json()).message, "string");
});

test("unknown product returns 404 and invalid id returns 400", async t => {
  t.mock.method(Product, "findById", async id => {
    if (id === admin) return null;
    throw Object.assign(new Error(), { name: "CastError" });
  });
  assert.equal((await request("/products/" + admin)).status, 404);
  assert.equal((await request("/products/invalid")).status, 400);
});

test("login and cart share the legacy signing key", async t => {
  delete process.env.JWT_SECRET;
  process.env.KEY_SECRET = key;
  const user = { _id: customer, name: "Alex", email: "alex@example.test", password: await bcrypt.hash("test-password", 4) };
  t.mock.method(User, "findOne", async () => user);
  t.mock.method(Cart, "findOne", async () => ({ userId: customer, items: [] }));
  const login = await request("/auth/login", { method: "POST", body: { email: user.email, password: "test-password" } });
  assert.equal(login.status, 200);
  const { token } = await login.json();
  assert.equal(jwt.verify(token, key).id, customer);
  assert.equal((await request("/cart", { token })).status, 200);
  assert.equal((await request("/cart", { token, method: "DELETE", body: { productId: admin } })).status, 404);
});

test("writes require a signed token and the configured catalog administrator", async t => {
  process.env.JWT_SECRET = key;
  t.mock.method(Product.prototype, "save", async function () { return this; });
  t.mock.method(Product, "findByIdAndUpdate", async () => null);
  t.mock.method(Product, "findByIdAndDelete", async () => null);
  const token = jwt.sign({ id: admin }, key);
  const customerToken = jwt.sign({ id: customer }, key);
  for (const [method, path] of [["POST", "/products"], ["PUT", "/products/" + admin], ["DELETE", "/products/" + admin]]) {
    delete process.env.CATALOG_ADMIN_ID;
    assert.equal((await request(path, { method, body: wine })).status, 401);
    assert.equal((await request(path, { method, token, body: wine })).status, 403);
    process.env.CATALOG_ADMIN_ID = admin;
    assert.equal((await request(path, { method, token: customerToken, body: wine })).status, 403);
    assert.equal((await request(path, { method, token, body: wine })).status, method === "POST" ? 201 : 404);
  }
});

test("failed product creation finishes with an error response", async t => {
  process.env.JWT_SECRET = key;
  process.env.CATALOG_ADMIN_ID = admin;
  t.mock.method(Product.prototype, "save", async () => { throw new Error("write failed"); });
  const result = await request("/products", { method: "POST", token: jwt.sign({ id: admin }, key), body: wine });
  assert.equal(result.status, 500);
  assert.equal(typeof (await result.json()).message, "string");
});

test("failed database startup exits without listening or logging connection details", () => {
  const bootstrap = `
    import mongoose from "mongoose";
    import express from "express";
    mongoose.connect = async () => { throw new Error("private-connection-marker") };
    express.application.listen = () => { console.log("listener-opened") };
    await import("./backend/server.js");
  `;
  const result = spawnSync(process.execPath, ["--input-type=module", "-e", bootstrap], { encoding: "utf8", cwd: new URL("../../", import.meta.url), env: { ...process.env, JWT_SECRET: key, MONGO_URI: "mongodb://localhost/mock" } });
  assert.equal(result.status, 1);
  assert.doesNotMatch(result.stdout + result.stderr, /private-connection-marker|listener-opened/);
});
