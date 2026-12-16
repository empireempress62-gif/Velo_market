const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");

const URL = "http://127.0.0.1:3001";
let server;

before(async () => {
  server = spawn(process.execPath, ["server.js"], {
    env: { ...process.env, PORT: "3001" },
    stdio: "inherit"
  });

  for (let i = 0; i < 30; i++) {
    try {
      await fetch(URL);
      return;
    } catch {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }

  throw new Error("Application failed to start");
});

after(() => {
  if (server) server.kill();
});

test("Website returns HTTP 200", async () => {
  const response = await fetch(URL);
  assert.equal(response.status, 200);
});

test("Bike API returns HTTP 200", async () => {
  const response = await fetch(`${URL}/api/bikes`);
  assert.equal(response.status, 200);
});

test("Bike API returns inventory", async () => {
  const response = await fetch(`${URL}/api/bikes`);
  const data = await response.json();

  assert.ok(Array.isArray(data.bikes));
  assert.ok(data.bikes.length > 0);
});
