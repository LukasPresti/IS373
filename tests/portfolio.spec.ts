import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const routes = [
  "/",
  "/about",
  "/work",
  "/work/individual-final",
  "/work/portfolio-career-research",
  "/rag",
  "/work/rag-policy-assistant",
  "/work/collaborative-content-engine",
  "/work/campus-compass",
  "/work/independent-press",
  "/work/everyday-objects",
  "/learn",
  "/learn/design-styles",
  "/learn/persuasion",
  "/learn/archetypes",
  "/studio",
];

test("all pages and local illustrations load without browser errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(200);
    await expect(page.locator("main h1")).toHaveCount(1);
    for (const img of await page.locator("main img").all()) {
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          img.evaluate(
            (el: HTMLImageElement) => el.complete && el.naturalWidth > 0,
          ),
        )
        .toBe(true);
    }
  }
  expect(errors).toEqual([]);
  expect((await page.goto("/work/missing-project"))?.status()).toBe(404);
});

test("themes persist through navigation, reload, and synchronize across tabs", async ({
  page,
  context,
}) => {
  await page.goto("/studio");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "brutalist");
  await page.getByRole("button", { name: /Swiss Precise/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "swiss");
  await page.goto("/work");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "swiss");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "swiss");
  const second = await context.newPage();
  await second.goto("/studio");
  await expect(second.locator("html")).toHaveAttribute("data-theme", "swiss");
  await second.getByRole("button", { name: /Punk Dark paper/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "punk");
  await page.goto("/studio");
  await page.getByRole("button", { name: /Base A quiet/ }).click();
  await expect(second.locator("html")).toHaveAttribute("data-theme", "base");
});

test("invalid stored theme falls back and switching works without storage", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("is373-theme-v2", "not-a-theme"),
  );
  await page.goto("/studio");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "brutalist");
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("Storage blocked");
      },
    });
  });
  await page.reload();
  await page.getByRole("button", { name: /Swiss Precise/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "swiss");
});

test("history filters and brand brief reflect student choices", async ({
  page,
}) => {
  await page.goto("/learn/design-styles");
  await expect(page.locator(".style-entry")).toHaveCount(10);
  await page.getByRole("button", { name: "Reactions & experiments" }).click();
  await expect(page.locator(".style-entry")).toHaveCount(4);
  await expect(
    page.getByRole("heading", { name: "New Wave / Swiss Punk" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "All", exact: true }).click();
  await expect(page.locator(".style-entry")).toHaveCount(10);
  await page.goto("/learn/archetypes");
  await page.getByLabel("Primary archetype").selectOption("Sage");
  await page.getByLabel("Who do you want to reach?").fill("a research team");
  await page
    .getByLabel("What real project supports this promise?")
    .fill("My campus interview study");
  await expect(page.locator(".brief-preview")).toContainText("a research team");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download your brief" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("portfolio-brand-brief.txt");
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream!) chunks.push(Buffer.from(chunk));
  expect(Buffer.concat(chunks).toString()).toContain(
    "My campus interview study",
  );
});

for (const theme of ["brutalist", "base", "swiss", "punk"]) {
  test(`${theme}: responsive layout and accessible page controls`, async ({
    page,
  }) => {
    await page.addInitScript((selectedTheme) => {
      localStorage.setItem("is373-theme-v2", selectedTheme);
    }, theme);
    for (const width of [1440, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of [
        "/",
        "/rag",
        "/studio",
        "/learn/design-styles",
        "/learn/archetypes",
      ]) {
        await page.goto(route);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `${theme} ${route} at ${width}`,
        ).toBe(true);
      }
    }
    await page.setViewportSize({ width: 1280, height: 900 });
    for (const route of [
      "/",
      "/rag",
      "/work/individual-final",
      "/studio",
      "/learn/archetypes",
      "/learn/persuasion",
    ]) {
      await page.goto(route);
      const accessibility = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(accessibility.violations, `${theme} ${route}`).toEqual([]);
    }
  });
}

test("skip link is reachable by keyboard", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});

test("OnboardIQ SQLite RAG API passes 5-query benchmark, answers department role queries, and supports live DB upsert + reset", async ({
  request,
}) => {
  const invalidImport = await request.post("/api/rag/import", { data: {} });
  expect(invalidImport.status()).toBe(400);

  const evalRes = await request.get("/api/rag/eval");
  expect(evalRes.status()).toBe(200);
  const evalJson = await evalRes.json();
  expect(evalJson.passCount).toBe(5);
  expect(evalJson.totalCount).toBe(5);
  expect(evalJson.meta.storageBackend).toBe("node:sqlite");

  const queryRes = await request.post("/api/rag/query", {
    data: { query: "What does each individual role in the department own?" },
  });
  expect(queryRes.status()).toBe(200);
  const queryJson = await queryRes.json();
  expect(queryJson.status).toBe("grounded");
  expect(queryJson.citations[0].docId).toBe("DOC-002");

  // Live Knowledge DB upsert + retrieval + clean reset
  const upsertRes = await request.post("/api/rag/import", {
    data: {
      action: "upsert",
      documents: [
        {
          id: "DOC-006",
          title: "Friday Team Lunch Guide",
          author: "Operations Lead",
          content:
            "Every Friday at 12:30 PM Eastern, the department gathers at Ironbound Cafe on Central Avenue for team lunch.",
        },
      ],
    },
  });
  expect(upsertRes.status()).toBe(200);

  const customQuery = await request.post("/api/rag/query", {
    data: { query: "Where does the department gather for Friday team lunch?" },
  });
  const customJson = await customQuery.json();
  expect(customJson.status).toBe("grounded");
  expect(customJson.citations[0].docId).toBe("DOC-006");

  const resetRes = await request.post("/api/rag/import", {
    data: { action: "reset" },
  });
  expect(resetRes.status()).toBe(200);
});
