import { test, expect } from "@playwright/test";
import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";
import { extname } from "node:path";
test("Pages path and offline reload", async ({ page, context }) => {
  test.skip(!existsSync("dist/sw.js"), "Run the build first");
  const types: Record<string, string> = {
    ".css": "text/css",
    ".html": "text/html",
    ".js": "text/javascript",
    ".svg": "image/svg+xml",
    ".webmanifest": "application/manifest+json",
    ".woff2": "font/woff2",
  };
  const server = createServer((req, res) => {
    const path =
      req.url!.split("?")[0].replace(/^\/song-base\//, "") || "index.html";
    if (!/^(assets\/)?[\w.-]+$/.test(path) || !existsSync("dist/" + path)) {
      res.writeHead(404).end();
      return;
    }
    res.setHeader("content-type", types[extname(path)] || "image/png");
    res.end(readFileSync("dist/" + path));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const address = server.address();
    if (!address || typeof address === "string") throw Error("port");
    await page.goto("http://127.0.0.1:" + address.port + "/song-base/");
    await expect(page.locator(".card")).toHaveCount(8);
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await context.setOffline(true);
    await page.reload();
    await page.locator(".card").first().click();
    await expect(page.locator(".staff")).toHaveCount(4);
  } finally {
    server.close();
  }
});
