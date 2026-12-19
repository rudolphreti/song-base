import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
test("built-in library, SVG, player and printing", async ({
  page: p,
}, info) => {
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("/");
  await p.locator(".mode").click();
  const cards = p.locator(".card");
  await expect(cards).toHaveCount(19);
  for (let i = 0; i < (await cards.count()); i++) {
    await cards.nth(i).click();
    await expect(p.locator(".staff svg").first()).toBeVisible({
      timeout: 3000,
    });
    const count = await p.locator(".hit").count();
    expect(count).toBeGreaterThan(10);
    const bad = await p.locator(".staff svg").evaluateAll((svgs) =>
      svgs.flatMap((s, i) => {
        const v = (s as SVGSVGElement).viewBox.baseVal;
        const nodes = Array.from(
          s.querySelectorAll<SVGGraphicsElement>("text[data-note]"),
        );
        return nodes.some((e, j) => {
          const a = e.getBBox(),
            b = nodes[j + 1]?.getBBox();
          return (
            a.x < 0 ||
            a.x + a.width > v.width ||
            a.y < v.y ||
            a.y + a.height > v.y + v.height ||
            (b && Math.abs(a.y - b.y) < 5 && a.x + a.width > b.x)
          );
        })
          ? [i]
          : [];
      }),
    );
    expect.soft(bad, "song " + i).toEqual([]);
    if (i === 0) {
      await p.locator(".play").click();
      await expect(p.locator(".hit.current")).not.toHaveAttribute(
        "data-note",
        "m0n0",
      );
      await p.locator('[title="+5"]').click();
      await p.locator(".play").click();
      await p.locator('[title="Instrument"]').click();
      await expect(p.locator(".keys button")).toHaveCount(6);
      await p.locator('[title="Instrument"]').click();
      await p.locator('[title="Vollbild"]').click();
      await expect
        .poll(() => p.evaluate(() => !!document.fullscreenElement))
        .toBe(true);
      await expect(p.locator(".navigation")).toBeHidden();
      await p.screenshot({ path: info.outputPath("full.png") });
      await p.mouse.move(350, 310);
      await expect(p.locator(".navigation")).toBeVisible();
      await p.locator('[title="Vollbild"]').click();
    }
    if ([0, 2, 11, 13, 15].includes(i))
      await p.screenshot({ path: info.outputPath("song" + i + ".png") });
    await p.locator(".practice .heading button").first().click();
  }
  expect(errors).toEqual([]);
  await p.locator(".library .actions button").last().click();
  await cards.first().click();
  await cards.nth(1).click();
  await p.locator(".library .primary").click();
  await expect(p.locator(".paper")).toHaveCount(2);
  await expect(p.locator(".printlayout")).not.toContainText(
    /Üben|Druckbereich|Von Takt|Bis Takt/,
  );
  for (const i of [1, 2]) {
    await p.locator("details select").nth(1).selectOption(String(i));
    await p.emulateMedia({ media: "print" });
    await expect(p.locator("header")).toBeHidden();
    const pdf = await p.pdf({
      preferCSSPageSize: true,
      path: info.outputPath("print" + i + ".pdf"),
    });
    expect(pdf.length).toBeGreaterThan(5000);
    expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
    await p.emulateMedia({ media: "screen" });
  }
});
test("sizes", async ({ page: p }, info) => {
  await p.goto("/");
  for (const [width, height] of [
    [1440, 920],
    [768, 1024],
    [390, 844],
    [844, 390],
    [320, 640],
  ]) {
    await p.setViewportSize({ width, height });
    for (const view of ["library", "practice"]) {
      if (view === "practice") await p.locator(".card").first().click();
      if (view === "practice") {
        expect(
          await p
            .locator(".navigation")
            .evaluate((e) => e.getBoundingClientRect().height),
        ).toBeLessThanOrEqual(56);
        await expect(p.locator("header")).toHaveCount(0);
        if (width === 390) {
          await p.locator(".more").click();
          await expect(p.locator(".voice")).toBeVisible();
          await p.keyboard.press("Escape");
          await expect(p.locator(".voice")).toBeHidden();
        }
      }
      await p.screenshot({ path: info.outputPath(view + width + ".png") });
      expect
        .soft(
          await p.evaluate(() => document.documentElement.scrollWidth),
          view + width,
        )
        .toBeLessThanOrEqual(width);
    }
    await p.locator(".practice button").first().click();
  }
});
test("teacher, note selection, fitting, transposition, local storage, full score print", async ({
  page: p,
}) => {
  await p.goto("/");
  await p.locator(".lang select").selectOption("1");
  await p.locator(".mode").click();
  await p.locator(".heart").first().click();
  await p.reload();
  await expect(p.locator(".heart").first()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await p.locator(".card").first().click();
  await p.locator(".hit").nth(3).click();
  await expect(p.locator(".hit.current")).toHaveAttribute("data-note", "m0n3");
  await p.locator('[title="Ustawienia"]').click();
  const key = p.locator("details").filter({ hasText: "Tonacja" }).first();
  await key.locator(":scope > summary").click();
  await key.locator("select").first().selectOption("2");
  await expect(p.locator(".staff text[data-note]").first()).toHaveText("Fis");
  await key.locator("button.primary").click();
  await expect(p.locator(".staff text[data-note]").first()).toHaveText("E");
  const practice = p
    .locator("aside details")
    .filter({ hasText: "Ćwicz" })
    .first();
  await practice.locator("select").nth(1).selectOption("1");
  await practice.locator("select").nth(2).selectOption("2");
  await p.locator("aside .icon").first().click();
  await p.locator('[title="Drukuj"]').click();
  await expect(p.locator(".printlayout")).not.toContainText(
    /Ćwicz|Zakres wydruku|Od taktu|Do taktu/,
  );
  await expect(p.locator(".paper svg")).toHaveCount(4);
  await expect(p.locator(".paper .hit").first()).toHaveAttribute(
    "data-note",
    "m0n0",
  );
  await expect(p.locator(".paper .hit").last()).toHaveAttribute(
    "data-note",
    "m15n2",
  );
});
test("ABC and MusicXML local imports", async ({ page: p }) => {
  await p.goto("/");
  await p.locator(".mode").click();
  await p.locator("input[type=file]").setInputFiles([
    {
      name: "probe.abc",
      mimeType: "text/plain",
      buffer: Buffer.from("X:1\nT:Probe ABC\nL:1/4\nM:4/4\nK:C\nCDEF|G4|"),
    },
    {
      name: "probe.xml",
      mimeType: "text/xml",
      buffer: Buffer.from(
        "<score-partwise><work-title>Probe XML</work-title><part><measure><attributes><divisions>1</divisions></attributes><note><pitch><step>B</step><alter>-1</alter><octave>4</octave></pitch><duration>4</duration></note></measure></part></score-partwise>",
      ),
    },
  ]);
  await p.locator(".search input").fill("Probe");
  await expect(p.locator(".card")).toHaveCount(2);
  await p.locator(".card").filter({ hasText: "Probe XML" }).click();
  await expect(p.locator(".staff text[data-note]")).toHaveText("B");
});
test("metronome, loop, practice range and step mode", async ({ page: p }) => {
  await p.goto("/");
  await p.locator(".card").first().click();
  await p.locator("[title=Einstellungen]").click();
  await p
    .locator("details")
    .first()
    .locator("select")
    .nth(1)
    .selectOption({ label: "2" });
  await p
    .locator("details")
    .first()
    .locator("select")
    .nth(2)
    .selectOption({ label: "2" });
  await p.locator("aside .icon").first().click();
  await p.locator("[title=Wiederholen]").click();
  await p.locator("[title=Metronom]").click();
  await p.locator(".speed input").press("End");
  await p.locator(".play").click();
  await expect(p.locator(".pulse")).toBeVisible();
  await p.waitForFunction(
    () => !!document.querySelector(".hit.current[data-note=m1n3]"),
    null,
    { timeout: 4000, polling: "raf" },
  );
  await p.waitForFunction(
    () => !!document.querySelector(".hit.current[data-note=m1n0]"),
    null,
    { timeout: 4000, polling: "raf" },
  );
  await p.locator("[title=Stop]").click();
  await p.locator('[title="Nächste Note"]').click();
  await expect(p.locator(".hit.current")).toHaveAttribute("data-note", "m1n1");
  await p.locator('[title="Vorige Note"]').click();
  await expect(p.locator(".hit.current")).toHaveAttribute("data-note", "m1n0");
});
test("GM samples, scrolling, Ctrl+wheel, pinch and fullscreen controls", async ({
  page: p,
}) => {
  await p.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer && this.buffer.duration > 0.5)
        document.body.dataset.sample = String(this.buffer.length);
      start.apply(this, args);
    };
  });
  await p.goto("/");
  await p.locator(".card").first().click();
  const voice = p.locator(".voice select");
  await expect(voice.locator("option:checked")).toHaveText("MIDI Glockenspiel");
  await p.locator(".play").click();
  await expect(p.locator("body")).toHaveAttribute("data-sample", /\d+/);
  await p.locator(".play").click();
  await voice.selectOption({ label: "Marimba" });
  await p.setViewportSize({ width: 1280, height: 435 });
  const rows = p.locator(".score .staff");
  const groups = () =>
    rows.evaluateAll((els) => els.map((e) => e.getAttribute("data-measures")));
  const original = await groups();
  const width = () => rows.first().evaluate((e) => e.clientWidth);
  const initial = await width();
  await p.mouse.move(480, 380);
  await p.mouse.wheel(0, 120);
  await expect
    .poll(() => p.locator(".score").evaluate((e) => e.scrollTop))
    .toBeGreaterThan(0);
  expect(await width()).toBe(initial);
  await p.keyboard.down("Control");
  await p.mouse.wheel(0, -120);
  await p.keyboard.up("Control");
  await expect.poll(width).toBeGreaterThan(initial);
  await expect(p.locator(".fit")).not.toHaveText("100%");
  expect(await groups()).toEqual(original);
  await p.locator(".fit").click();
  await expect.poll(width).toBe(initial);
  await p.setViewportSize({ width: 390, height: 844 });
  const c = await p.context().newCDPSession(p);
  await c.send("Emulation.setTouchEmulationEnabled", {
    enabled: true,
    maxTouchPoints: 3,
  });
  await p.locator("[title=Vollbild]").click();
  await expect(p.locator(".navigation")).toBeHidden();
  const mobile = await groups(),
    w = await width();
  for (const [type, dx] of [
    ["touchStart", 0],
    ["touchMove", 35],
    ["touchEnd", 0],
  ] as const) {
    await c.send("Input.dispatchTouchEvent", {
      type,
      touchPoints:
        type === "touchEnd"
          ? []
          : [
              { x: 100 - dx, y: 400, id: 1 },
              { x: 200 + dx, y: 400, id: 2 },
            ],
    });
  }
  await expect.poll(width).toBeGreaterThan(w * 1.3);
  expect(await groups()).toEqual(mobile);
  await expect(p.locator(".navigation")).toBeVisible();
  await expect(p.locator(".navigation")).toBeHidden();
});
test("instrument range, inner missing bar and playable keys", async ({
  page: p,
}) => {
  await p.goto("/");
  await p.locator(".card").filter({ hasText: "Adeste" }).click();
  const status = p.locator(".compat");
  await expect(status).toHaveText("g–g²");
  await status.click();
  const panel = p.locator(".key-panel");
  await expect(panel.locator(".comparison")).toContainText("Spielbar");
  await expect(panel.locator(".comparison")).toContainText("g–g¹");
  await expect(panel.getByRole("button", { name: /^[+-]?\d+$/ })).toHaveCount(
    0,
  );
  await panel.locator(".bar-editor summary").click();
  await panel
    .locator(".bar-editor")
    .getByRole("button", { name: "c¹", exact: true })
    .click();
  await expect(panel.locator(".comparison.warning")).toContainText("c¹");
  await expect(status).toHaveClass(/warning/);
  await panel.locator(".primary").click();
  await expect(status).not.toHaveClass(/warning/);
  await panel.locator(".restore").click();
  await expect(status).toHaveClass(/warning/);
  await p.reload();
  await expect(p.locator(".song h2")).toHaveText("Adeste fideles");
  await expect(status).toHaveClass(/warning/);
});

test("practice reopens paused at the saved note and ends on returning to library", async ({
  page: p,
  context,
}) => {
  await p.goto("/");
  await p.locator(".card").first().click();
  const note = p.locator(".hit").nth(12);
  await note.click();
  const id = await note.getAttribute("data-note");
  await p.close();
  const reopened = await context.newPage();
  await reopened.goto("/");
  await expect(reopened.locator(".hit.current")).toHaveAttribute(
    "data-note",
    id!,
  );
  await expect(reopened.locator(".play")).toHaveAttribute("title", "Abspielen");
  await reopened.locator('[title="Nächste Note"]').click();
  await expect(reopened.locator(".hit").nth(13)).toHaveClass(/current/);
  await reopened.locator(".practice .heading button").first().click();
  await reopened.reload();
  await expect(reopened.locator(".library")).toBeVisible();
  await reopened.locator(".card").first().click();
  await reopened.locator("[title=Einstellungen]").click();
  await reopened
    .getByLabel("Beim Öffnen an der letzten Note fortsetzen")
    .uncheck();
  await reopened.reload();
  await expect(reopened.locator(".library")).toBeVisible();
});
test("an earlier import doesn't duplicate a bundled song or lose favourites", async ({
  page,
}) => {
  await page.goto("/");
  const cards = page.locator(".card");
  await cards.first().waitFor();
  const count = await cards.count();
  await page.locator(".heart").first().click();
  const old = JSON.parse(readFileSync("src/data/song-19.json", "utf8"));
  const canon = JSON.parse(readFileSync("src/data/song-02.json", "utf8"));
  const birthday = JSON.parse(readFileSync("src/data/song-05.json", "utf8"));
  birthday.title = "Happy Birthday";
  canon.title = "Bruder Jakob / Panie Janie";
  canon.measures[0].notes[0].chord = "C";
  await page.evaluate(
    (songs) => {
      const key = "glockenspiel-v1";
      const data = JSON.parse(localStorage.getItem(key)!);
      data.state.songs = songs;
      data.state.chords = true;
      localStorage.setItem(key, JSON.stringify(data));
    },
    [old, canon, birthday],
  );
  await page.reload();
  await expect(cards).toHaveCount(count);
  await expect(page.getByText(/Panie Janie|Happy Birthday/)).toHaveCount(0);
  await expect(cards.filter({ hasText: "Zum Geburtstag" })).toHaveCount(1);
  await expect(page.locator(".heart").first()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await cards.filter({ hasText: "Bruder Jakob" }).click();
  await expect(page.locator(".hit").first()).toBeVisible();
  await expect(page.locator(".chord-switch, .chord")).toHaveCount(0);
});

test("seasons combine with category and search, reset and persist teacher assignments", async ({
  page: p,
}) => {
  await p.goto("/");
  const cards = p.locator(".card");
  const season = p
    .locator(".tools")
    .getByRole("combobox", { name: "Pory roku" });
  await p.locator(".lang select").selectOption("1");
  await season.selectOption({ label: "Zima" });
  await expect(cards).toHaveCount(4);
  await p.locator(".search input").fill("adeste");
  await expect(cards).toHaveCount(1);
  await p
    .locator(".tools")
    .getByRole("combobox", { name: "Kategoria" })
    .selectOption({ label: "Filmowe" });
  await expect(cards).toHaveCount(0);
  await p.locator(".empty button").click();
  await expect(season).toHaveValue("0");
  await expect(cards).toHaveCount(19);
  await season.selectOption({ label: "Cały rok" });
  await expect(cards).toHaveCount(15);
  await p.locator(".mode").click();
  await cards.first().click();
  await p.locator('[title="Ustawienia"]').click();
  const section = p.locator("details").filter({ hasText: "Pory roku" }).first();
  await section.locator("summary").click();
  for (const name of ["Wiosna", "Lato"])
    await section.getByRole("button", { name }).click();
  await p.locator("aside .icon").first().click();
  await p.locator(".practice .heading button").first().click();
  await p.reload();
  for (const label of ["Wiosna", "Lato"]) {
    await season.selectOption({ label });
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText("Ode an die Freude");
  }
});

async function countSamples(p: Page) {
  await p.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer && this.buffer.duration > 0.5)
        document.body.dataset.attacks = String(
          Number(document.body.dataset.attacks || 0) + 1,
        );
      start.apply(this, args);
    };
  });
}

// Snapshot the count at the note boundary before another attack can be scheduled.
async function attacksAt(page: Page, id: string) {
  const count = await page.waitForFunction(
    (id) =>
      document.querySelector(".hit.current")?.getAttribute("data-note") ===
        id && document.body.dataset.attacks,
    id,
    { timeout: 8000, polling: "raf" },
  );
  return Number(await count.jsonValue());
}

test("guitar switch plays only on chord changes and persists", async ({
  page: p,
}) => {
  await countSamples(p);
  await p.goto("/");
  await p.locator(".card").filter({ hasText: "Jingle Bells" }).click();
  const toggle = p.getByRole("switch", { name: "Akkorde" });
  const first = p.locator('.hit[data-note="m0n0"]');
  await expect(toggle).not.toBeChecked();
  await expect(p.locator(".chord")).toHaveCount(0);
  await toggle.click();
  await expect(p.locator(".chord").first()).toHaveText("C");
  await p.reload();
  await expect(toggle).toBeChecked();
  await first.click();
  await expect(p.locator("body")).toHaveAttribute("data-attacks", "4");
  await p.locator('.hit[data-note="m0n1"]').click();
  await expect(p.locator("body")).toHaveAttribute("data-attacks", "5");
  await toggle.click();
  await first.click();
  await expect(p.locator("body")).toHaveAttribute("data-attacks", "6");
  await toggle.click();
  await p.locator(".play").click();
  await expect(p.locator("body")).toHaveAttribute("data-attacks", "10");
  expect(await attacksAt(p, "m0n1")).toBe(11);
  await toggle.click();
  await expect(p.locator(".chord")).toHaveCount(0);
  await expect(p.locator(".play")).toHaveAttribute("title", "Pause");
  await p.locator(".play").click();
  await toggle.click();
  await p.locator(".practice .heading button").first().click();
  await p.locator(".card").filter({ hasText: "Ode an die Freude" }).click();
  await expect(p.locator(".chord-switch, .chord")).toHaveCount(0);
  const before = Number(await p.locator("body").getAttribute("data-attacks"));
  await first.click();
  await expect(p.locator("body")).toHaveAttribute(
    "data-attacks",
    String(before + 1),
  );
});

test("only Christmas songs show the switch and aligned chord symbols", async ({
  page,
}) => {
  await page.goto("/");
  const cards = page.locator(".card");
  await cards.filter({ hasText: "Kling, Glöckchen" }).click();
  await page.locator(".chord-switch").click();
  await page.locator(".practice .heading button").first().click();
  const counts = new Map([
    ["Adeste fideles", 45],
    ["Kling, Glöckchen, klingelingeling", 17],
    ["In der Weihnachtsbäckerei", 28],
    ["Jingle Bells", 21],
  ]);
  await expect(cards).toHaveCount(19);
  for (let i = 0; i < (await cards.count()); i++) {
    await cards.nth(i).click();
    await page.locator(".staff svg").first().waitFor();
    const title = await page.locator(".song h2").innerText();
    const count = counts.get(title) ?? 0;
    await expect(page.locator(".chord-switch")).toHaveCount(count ? 1 : 0);
    await expect(page.locator("text.chord")).toHaveCount(count);
    if (count) {
      await expect(page.locator(".chord-switch")).toBeChecked();
      const errors = await page.locator(".staff svg").evaluateAll((svgs) =>
        svgs.flatMap((svg) => {
          const width = (svg as SVGSVGElement).viewBox.baseVal.width;
          let edge = 0;
          return Array.from(
            svg.querySelectorAll<SVGTextElement>("text.chord"),
          ).flatMap((mark) => {
            const box = mark.getBBox();
            const hit = svg.querySelector<SVGRectElement>(
              '.hit[data-note="' + mark.dataset.note + '"]',
            )!;
            const invalid =
              box.x < edge ||
              box.x + box.width > width ||
              Math.abs(mark.x.baseVal[0].value - hit.x.baseVal.value - 11) >
                0.1;
            edge = box.x + box.width;
            return invalid ? [mark.dataset.note] : [];
          });
        }),
      );
      expect(errors, title).toEqual([]);
    }
    await page.locator(".practice .heading button").first().click();
  }
});

test("Kling, Glöckchen keeps the suspension and return in practice and print", async ({
  page,
}) => {
  await page.goto("/");
  const cards = page.locator(".card");
  await cards.filter({ hasText: "Kling, Glöckchen" }).click();
  await page.locator(".chord-switch").click();
  async function checkScore() {
    await expect(page.locator('.chord[data-note="m10n2"]')).toHaveText("D");
    await expect(page.locator('.chord[data-note="m10n3"]')).toHaveCount(0);
    await expect(page.locator(".staff")).toHaveCount(4);
    await expect(page.locator(".score")).not.toContainText(/Fine|D\.C\./);
    await expect(page.locator('.chord[data-note="m12n0"]')).toHaveText("C");
  }
  await checkScore();
  await page.locator('.hit[data-note="m11n1"]').click();
  await page.locator('[title="Nächste Note"]').click();
  await expect(page.locator(".hit.current")).toHaveAttribute(
    "data-note",
    "m12n0",
  );
  await page.locator(".practice .heading button").first().click();
  await page.locator(".library .actions button").last().click();
  await cards.filter({ hasText: "Alle meine Entchen" }).click();
  await cards.filter({ hasText: "Kling, Glöckchen" }).click();
  await page.locator(".library .primary").click();
  await expect(page.locator(".paper")).toHaveCount(2);
  const ducks = page
    .locator(".paper")
    .filter({ hasText: "Alle meine Entchen" });
  await expect(ducks.locator(".chord")).toHaveCount(0);
  await expect(ducks.locator(".staff")).toHaveCount(2);
  const bells = page.locator(".paper").filter({ hasText: "Kling, Glöckchen" });
  await expect(bells.locator(".chord")).toHaveCount(17);
  await expect(bells.locator(".staff")).toHaveCount(4);
  await expect(bells).not.toContainText(/Fine|D\.C\./);
  await expect(bells.locator(".staff").last()).toHaveAttribute(
    "data-measures",
    "12,13,14,15",
  );
});

test("v2 practice ranges and bookmarks keep their written positions", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".card").first().waitFor();
  await page.evaluate(() => {
    const key = "glockenspiel-v1";
    const saved = JSON.parse(localStorage.getItem(key) ?? '{"state":{}}');
    saved.version = 2;
    saved.state.options = {
      "song-04": { from: 0, to: 9, breaks: [] },
      "song-17": { from: 5, to: 16, breaks: [9] },
    };
    localStorage.setItem(key, JSON.stringify(saved));
    localStorage.setItem(
      "glockenspiel-practice-v1",
      JSON.stringify({
        song: "song-04",
        index: 11,
        note: "m4n0",
      }),
    );
  });
  await page.reload();
  await expect(page.locator(".hit.current")).toHaveAttribute(
    "data-note",
    "m4n0",
  );
  await expect(page.locator(".staff")).toHaveCount(2);
  await expect(page.locator(".staff").first()).toHaveAttribute(
    "data-measures",
    "0,1,2,3,4,5",
  );
  await expect(page.locator(".staff").last()).toHaveAttribute(
    "data-measures",
    "6,7,8,9",
  );
  await page.locator('[title="Vorige Note"]').click();
  await expect(page.locator(".hit.current")).toHaveAttribute(
    "data-note",
    "m3n0",
  );
  const opts = await page.evaluate(
    () => JSON.parse(localStorage.getItem("glockenspiel-v1")!).state.options,
  );
  expect(opts["song-04"].to).toBe(9);
  expect(opts["song-17"]).toEqual({ from: 5, to: 16, breaks: [9] });
});

test("v3 bookmarks follow written returns and merged rests", async ({
  page,
}) => {
  for (const [song, index, note, updated] of [
    ["song-04", 11, "m2n0", "m4n0"],
    ["song-08", 37, "m0n0", "m12n0"],
    ["song-05", 9, "m3n1", "m3n0"],
    ["song-09", 102, "m26n2", "m26n1"],
  ] as const) {
    await page.goto("/");
    await page.locator(".hit,.card").first().waitFor();
    await page.evaluate(
      (bookmark) => {
        localStorage.setItem(
          "glockenspiel-v1",
          JSON.stringify({
            version: 3,
            state: {
              options: {
                "song-04": { from: 0, to: 7, breaks: [4] },
                "song-08": { from: 0, to: 11, breaks: [] },
                "song-16": { shift: -2 },
              },
            },
          }),
        );
        localStorage.setItem(
          "glockenspiel-practice-v1",
          JSON.stringify(bookmark),
        );
      },
      { song, index, note },
    );
    await page.reload();
    await expect(page.locator(".hit.current")).toHaveAttribute(
      "data-note",
      updated,
    );
    const opts = await page.evaluate(
      () => JSON.parse(localStorage.getItem("glockenspiel-v1")!).state.options,
    );
    expect(opts["song-04"]).toEqual({ from: 0, to: 9, breaks: [6] });
    expect(opts["song-08"].to).toBe(15);
    expect(opts["song-16"].shift).toBe(2);
  }
});

test("Space toggles play once per keypress, in both views, at up to 400 BPM", async ({
  page,
}) => {
  await page.goto("/");
  const search = page.locator(".search input");
  await search.fill("Axel");
  await search.press("Space");
  await expect(search).toHaveValue("Axel ");
  await page.locator(".card").click();
  const play = page.locator(".play");
  const speed = page.locator(".speed input");
  await speed.press("End");
  await expect(speed).toHaveValue("400");
  await page.locator('[title="+5"]').click();
  await expect(speed).toHaveValue("400");
  await page.keyboard.down("Space");
  await expect(play).toHaveAttribute("title", "Pause");
  await page.keyboard.down("Space");
  await page.keyboard.up("Space");
  await expect(page.locator(".hit.current")).not.toHaveAttribute(
    "data-note",
    "m0n0",
  );
  await expect(play).toHaveAttribute("title", "Pause");
  await page.keyboard.press("Space");
  await expect(play).toHaveAttribute("title", "Abspielen");
  await page.reload();
  await expect(speed).toHaveValue("400");
  await page.locator("[title=Vollbild]").click();
  await expect(page.locator(".practice")).toHaveClass(/presentation/);
  await page.keyboard.press("Space");
  await expect(play).toHaveAttribute("title", "Pause");
  await page.keyboard.press("Space");
  await expect(play).toHaveAttribute("title", "Abspielen");
});

test("library restores tab, filters, list and scroll; each score keeps its own cursor", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1150, height: 560 });
  await page.goto("/");
  await page.locator(".views button").last().click();
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.scrollTo(0, 320));
  const top = await page.evaluate(() => window.scrollY);
  expect(top).toBeGreaterThan(0);
  await page.reload();
  await expect(page.locator(".grid.list")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(top);
  const back = page.locator(".practice .heading button").first();
  for (const [title, id] of [
    ["Kling, Glöckchen", "m13n1"],
    ["Adeste", "m7n0"],
  ]) {
    await page.locator(".card").filter({ hasText: title }).click();
    await page.locator('.hit[data-note="' + id + '"]').click();
    await expect(page.locator(".hit.current")).toHaveAttribute("data-note", id);
    await back.click();
  }
  await page.locator("nav button").last().click();
  await page.getByLabel("Jahreszeiten").selectOption({ label: "Winter" });
  await page.locator(".search input").fill("Kling");
  await page.locator('[title="Filter"]').click();
  await page.locator(".filters input").check();
  await page.locator(".filters select").first().selectOption("1");
  await page.reload();
  await expect(page.locator("nav .active")).toHaveText("Zuletzt gespielt");
  await expect(page.locator(".search input")).toHaveValue("Kling");
  await expect(page.getByLabel("Jahreszeiten")).toHaveValue("4");
  await expect(page.locator(".filters input")).toBeChecked();
  await expect(page.locator(".filters select").first()).toHaveValue("1");
  await page.locator(".card").click();
  await expect(page.locator(".hit.current")).toHaveAttribute(
    "data-note",
    "m13n1",
  );
  await expect(page.locator(".play")).toHaveAttribute("title", "Abspielen");
  await back.click();
  await expect(page.locator(".search input")).toHaveValue("Kling");
  await page.locator(".filters button").click();
  await expect(page.locator(".card")).toHaveCount(2);
});

test("Axel F shows the upper voice above the lower and plays through tied notes once", async ({
  page,
}) => {
  await countSamples(page);
  await page.goto("/");
  await page.locator(".card").filter({ hasText: "Axel F" }).click();
  await expect(page.locator(".song")).toContainText("F-Moll");
  await expect(page.locator(".compat")).not.toHaveClass(/warning/);
  await expect(page.locator('text[data-note="m8n1"]')).toHaveText(["C", "F"]);
  await expect(page.locator('text[data-note="m0n2-tie"]')).toHaveCount(0);
  await page.locator(".speed input").press("Home");
  await page.keyboard.press("Space");
  expect(await attacksAt(page, "m0n2-tie")).toBe(3);
  expect(await attacksAt(page, "m0n3")).toBe(4);
});

test("A–B plays just the two selected notes repeatedly and remembers the selection", async ({
  page,
}) => {
  await countSamples(page);
  await page.goto("/");
  await page.locator(".card").first().click();
  const loop = page.locator(".loop-ab");
  const notes = await page.locator(".hit").count();
  await loop.click();
  await page.locator('.hit[data-note="m0n3"]').click();
  await expect(page.locator(".loop-band")).toHaveCount(1);
  await page.locator('.hit[data-note="m1n0"]').click();
  await expect(loop).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".play")).toHaveAttribute("title", "Pause");
  expect(await attacksAt(page, "m1n0")).toBe(2);
  expect(await attacksAt(page, "m0n3")).toBe(3);
  expect(await attacksAt(page, "m1n0")).toBe(4);
  await page.locator('[title="Stop"]').click();
  await expect(page.locator(".hit.current")).toHaveAttribute(
    "data-note",
    "m0n3",
  );
  await page.reload();
  await expect(page.locator(".play")).toHaveAttribute("title", "Abspielen");
  await expect(loop).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".loop-band")).toHaveCount(1);
  await page.keyboard.press("Space");
  expect(await attacksAt(page, "m1n0")).toBe(2);
  await page.keyboard.press("Space");
  await page.locator('[title="Drucken"]').click();
  await expect(page.locator(".paper .hit")).toHaveCount(notes);
  await expect(page.locator(".paper .loop-band")).toHaveCount(0);
});

test.describe("touch A–B", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 780 } });
  test("accepts either order across systems, reflows and clears", async ({
    page,
  }) => {
    await page.goto("/");
    await page.locator(".card").first().tap();
    const loop = page.locator(".loop-ab");
    await loop.tap();
    await page.locator('.hit[data-note="m1n0"]').tap();
    await page.locator(".loop-picker button").tap();
    await expect(page.locator(".loop-band")).toHaveCount(0);
    await loop.tap();
    await page.locator('.hit[data-note="m1n0"]').tap();
    await page.locator('.hit[data-note="m0n3"]').tap();
    await expect(page.locator(".play")).toHaveAttribute("title", "Pause");
    await page.locator('[title="Stop"]').tap();
    await expect(page.locator(".hit.current")).toHaveAttribute(
      "data-note",
      "m0n3",
    );
    await expect(page.locator(".loop-band")).toHaveCount(2);
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(page.locator(".loop-band")).toHaveCount(1);
    await loop.tap();
    await expect(page.locator(".loop-band")).toHaveCount(0);
    await page.reload();
    await expect(loop).toHaveAttribute("aria-pressed", "false");
  });
});

test("A–B temporarily overrides the selected bars", async ({ page }) => {
  await page.goto("/");
  await page.locator(".card").first().click();
  const settings = page.locator('.navigation [title="Einstellungen"]');
  const from = page.getByLabel("Von Takt");
  const to = page.getByLabel("Bis Takt");
  await settings.click();
  await from.selectOption({ label: "5" });
  await to.selectOption({ label: "6" });
  await page.keyboard.press("Escape");
  const loop = page.locator(".loop-ab");
  await loop.click();
  await page.locator('.hit[data-note="m0n2"]').click();
  await page.locator('.hit[data-note="m2n1"]').click();
  await settings.click();
  await expect(
    page.getByLabel("Abschnitt", { exact: true }).locator("option:checked"),
  ).toContainText("A–B");
  await expect(from).toHaveValue("0");
  await expect(to).toHaveValue("2");
  await page.keyboard.press("Escape");
  await loop.click();
  await page.locator('[title="Stop"]').click();
  await expect(page.locator(".hit.current")).toHaveAttribute(
    "data-note",
    "m4n0",
  );
  await settings.click();
  await expect(from).toHaveValue("4");
  await expect(to).toHaveValue("5");
});
