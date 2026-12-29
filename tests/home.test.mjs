import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import test from "node:test";
import next from "next";

test("the Bengali homepage and residence image are available in production", async () => {
  const app = next({ dev: false });
  await app.prepare();
  const server = createServer(app.getRequestHandler());
  try {
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const origin = `http://127.0.0.1:${server.address().port}`;
    const response = await fetch(origin);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, /<html lang="bn"/);
    assert.match(html, /<h1[^>]*>আপনার পরবর্তী<em[^>]*>ঠিকানা<\/em><\/h1>/);
    const asset = await fetch(new URL("/images/home/hero-bg.webp", origin));
    assert.equal(asset.status, 200);
    assert.equal(asset.headers.get("content-type"), "image/webp");
  } finally {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
    await app.close();
  }
});
