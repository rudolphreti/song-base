import { chromium } from "@playwright/test";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: existsSync("/usr/bin/chromium")
    ? "/usr/bin/chromium"
    : undefined,
});
try {
  const ctx = await browser.newContext({ offline: true });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message.slice(0, 200)));
  await p.route("http://localhost/Glockenspiel.html", (route) =>
    route.fulfill({
      path: "private/Glockenspiel.html",
      contentType: "text/html",
    }),
  );
  await p.goto("http://localhost/Glockenspiel.html");
  console.log("offline", await p.locator(".card").count(), errors);
  assert.equal(await p.locator(".card").count(), 19);
  await p.locator(".listen").last().click();
  await p
    .locator('.hit.current:not([data-note="m0n0"])')
    .waitFor({ timeout: 4000 });
  await p.locator(".play").click();
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
