// The map of ideas on the home page. REQ-23.
const { test, expect } = require("@playwright/test");
const { pageOverflows } = require("./helpers");

const idea = (page, slug) => page.locator(`[data-testid="idea"][data-slug="${slug}"]`);

test("pointing at an idea shows what it builds on and what it led to; leaving clears it", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('[data-testid="idea"]')).toHaveCount(16);
  await idea(page, "backpropagation").hover();
  await expect(idea(page, "backpropagation")).toHaveAttribute("data-relation", "self");
  for (const slug of ["artificial-neuron", "hebbian-learning", "perceptron", "perceptrons-critique"]) {
    await expect(idea(page, slug)).toHaveAttribute("data-relation", "before");
  }
  for (const slug of ["lstm", "alexnet", "attention", "transformer", "chatgpt-rlhf"]) {
    await expect(idea(page, slug)).toHaveAttribute("data-relation", "after");
  }
  await expect(idea(page, "word2vec")).toHaveAttribute("data-relation", "none");
  await page.locator("h1").hover();
  await expect(page.locator('[data-testid="arc"]:not([data-look="idle"])')).toHaveCount(0);
});

test("the keyboard does the same, and Enter opens the card", async ({ page }) => {
  await page.goto("/");
  await idea(page, "transformer").focus();
  await expect(idea(page, "attention")).toHaveAttribute("data-relation", "before");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/transformer\/$/);
});

test("fits a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(idea(page, "chatgpt-rlhf")).toBeVisible();
  expect(await pageOverflows(page)).toBe(false);
});
