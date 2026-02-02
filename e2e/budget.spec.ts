import { test, expect } from "@playwright/test";

test.describe("Ka$h Budget App", () => {
  test.beforeEach(async ({ page }) => {
    // Clear localStorage before each test
    await page.goto("/");
    await page.evaluate(() => {
      localStorage.clear();
    });
    await page.reload();
    await page.waitForLoadState("networkidle");
  });

  test("should display the app title", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("Ka$h");
  });

  test("should show empty state when no budget is set", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Définissez votre budget")).toBeVisible();
    await expect(page.getByRole("button", { name: "Définir budget" })).toBeVisible();
  });

  test("should set a monthly budget", async ({ page }) => {
    await page.goto("/");

    // Click settings button
    await page.getByRole("button", { name: "Paramètres budget" }).click();

    // Verify modal is open
    await expect(page.getByRole("heading", { name: "Budget mensuel" })).toBeVisible();

    // Enter budget amount
    await page.locator('input[type="number"]').fill("1500");

    // Click save
    await page.getByRole("button", { name: "Enregistrer" }).click();

    // Verify budget ring is displayed
    await expect(page.getByText("RESTE")).toBeVisible();
    // Check that the remaining amount is displayed (1500 formatted)
    await expect(page.locator("text=1 500 €").first()).toBeVisible();
  });

  test("should add an expense", async ({ page }) => {
    await page.goto("/");

    // First set a budget
    await page.getByRole("button", { name: "Paramètres budget" }).click();
    await page.locator('input[type="number"]').fill("1000");
    await page.getByRole("button", { name: "Enregistrer" }).click();

    // Wait for modal to close
    await expect(page.getByRole("heading", { name: "Budget mensuel" })).not.toBeVisible();

    // Click FAB to add expense
    await page.getByRole("button", { name: "Ajouter une dépense" }).click();

    // Verify expense form is open
    await expect(page.getByText("Nouvelle dépense")).toBeVisible();

    // Enter amount
    await page.locator("#amount").fill("50");

    // Select category (Food is default, let's select Transport)
    await page.getByRole("button", { name: /Transport/ }).click();

    // Add a note
    await page.locator("#note").fill("Métro");

    // Submit - use exact match
    await page.getByRole("button", { name: "Ajouter", exact: true }).click();

    // Verify expense was added - check the expense appears in stats
    // The remaining budget should show 950 (1000 - 50)
    await expect(page.locator("text=950 €").first()).toBeVisible();
  });

  test("should navigate between months", async ({ page }) => {
    await page.goto("/");

    // Get current month text
    const monthSelector = page.locator("text=Février 2026").or(page.locator("text=février 2026"));
    await expect(monthSelector.first()).toBeVisible();

    // Click previous month
    await page.getByRole("button", { name: "Mois précédent" }).click();

    // Should show January
    await expect(page.getByText(/janvier/i)).toBeVisible();

    // Click next month to go back
    await page.getByRole("button", { name: "Mois suivant" }).click();

    // Should be back to February
    await expect(page.getByText(/février/i)).toBeVisible();
  });

  test("should switch between overview and history tabs", async ({ page }) => {
    await page.goto("/");

    // Set budget first
    await page.getByRole("button", { name: "Paramètres budget" }).click();
    await page.locator('input[type="number"]').fill("1000");
    await page.getByRole("button", { name: "Enregistrer" }).click();

    // Wait for budget modal to close
    await expect(page.getByRole("heading", { name: "Budget mensuel" })).not.toBeVisible();

    // Add an expense
    await page.getByRole("button", { name: "Ajouter une dépense" }).click();
    await expect(page.getByText("Nouvelle dépense")).toBeVisible();
    await page.locator("#amount").fill("25");
    await page.getByRole("button", { name: "Ajouter", exact: true }).click();

    // Should be on overview tab by default
    await expect(page.getByText("Par catégorie")).toBeVisible();

    // Click history tab
    await page.getByRole("button", { name: "Historique" }).click();

    // Should show expense item
    await expect(page.getByText("Alimentation")).toBeVisible();
    await expect(page.getByText("-25")).toBeVisible();
  });

  test("should delete an expense", async ({ page }) => {
    await page.goto("/");

    // Set budget
    await page.getByRole("button", { name: "Paramètres budget" }).click();
    await page.locator('input[type="number"]').fill("1000");
    await page.getByRole("button", { name: "Enregistrer" }).click();

    // Wait for budget modal to close
    await expect(page.getByRole("heading", { name: "Budget mensuel" })).not.toBeVisible();

    // Add expense
    await page.getByRole("button", { name: "Ajouter une dépense" }).click();
    await expect(page.getByText("Nouvelle dépense")).toBeVisible();
    await page.locator("#amount").fill("100");
    await page.getByRole("button", { name: "Ajouter", exact: true }).click();

    // Go to history
    await page.getByRole("button", { name: "Historique" }).click();

    // Click delete button (first click shows confirm)
    await page.getByRole("button", { name: "Supprimer" }).click();

    // Click again to confirm
    await page.getByRole("button", { name: "Confirmer suppression" }).click();

    // Should show empty state
    await expect(page.getByText("Aucune dépense")).toBeVisible();
  });

  test("should show category breakdown", async ({ page }) => {
    await page.goto("/");

    // Set budget
    await page.getByRole("button", { name: "Paramètres budget" }).click();
    await page.locator('input[type="number"]').fill("1000");
    await page.getByRole("button", { name: "Enregistrer" }).click();

    // Add multiple expenses in different categories
    // Expense 1: Food
    await page.getByRole("button", { name: "Ajouter une dépense" }).click();
    await page.locator("#amount").fill("50");
    await page.getByRole("button", { name: /Alimentation/ }).click();
    await page.getByRole("button", { name: "Ajouter", exact: true }).click();

    // Expense 2: Transport
    await page.getByRole("button", { name: "Ajouter une dépense" }).click();
    await page.locator("#amount").fill("30");
    await page.getByRole("button", { name: /Transport/ }).click();
    await page.getByRole("button", { name: "Ajouter", exact: true }).click();

    // Check category breakdown shows both categories
    await expect(page.getByText("Par catégorie")).toBeVisible();
    await expect(page.locator(".bg-card").getByText("Alimentation")).toBeVisible();
    await expect(page.locator(".bg-card").getByText("Transport")).toBeVisible();
  });

  test("should show spending chart and trend", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    // Wait for app to be ready
    await expect(page.locator("h1")).toContainText("Ka$h");

    // Set budget
    await page.getByRole("button", { name: "Paramètres budget" }).click();
    await page.locator('input[type="number"]').fill("1500");
    await page.getByRole("button", { name: "Enregistrer" }).click();

    // Add an expense
    await page.getByRole("button", { name: "Ajouter une dépense" }).click();
    await page.locator("#amount").fill("200");
    await page.getByRole("button", { name: "Ajouter", exact: true }).click();

    // Check charts are visible
    await expect(page.getByText("Évolution ce mois")).toBeVisible();
    await expect(page.getByText("Tendance 6 mois")).toBeVisible();
    await expect(page.getByText("Projection fin de mois")).toBeVisible();
  });

  test("should have export CSV button", async ({ page }) => {
    await page.goto("/");

    // Set budget
    await page.getByRole("button", { name: "Paramètres budget" }).click();
    await page.locator('input[type="number"]').fill("1000");
    await page.getByRole("button", { name: "Enregistrer" }).click();

    // Check export button exists
    await expect(page.getByRole("button", { name: /CSV/ })).toBeVisible();
  });
});

test.describe("PWA Features", () => {
  test("should have manifest", async ({ page }) => {
    const response = await page.goto("/manifest.webmanifest");
    expect(response?.status()).toBe(200);

    const manifest = await response?.json();
    expect(manifest.name).toBe("Ka$h - Budget Simple");
    expect(manifest.short_name).toBe("Ka$h");
    expect(manifest.display).toBe("standalone");
  });

  test("should have service worker registered", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    // Wait a bit for SW to register
    await page.waitForTimeout(2000);

    const swRegistered = await page.evaluate(async () => {
      if (!("serviceWorker" in navigator)) return false;
      const registration = await navigator.serviceWorker.getRegistration();
      return !!registration;
    });

    expect(swRegistered).toBe(true);
  });

  test("should have offline page", async ({ page }) => {
    await page.goto("/offline");
    await expect(page.getByRole("heading", { name: "Hors ligne" })).toBeVisible();
    await expect(page.getByText("Ka$h fonctionne hors ligne")).toBeVisible();
  });
});

test.describe("Responsive Design", () => {
  test("should work on mobile viewport", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");

    // App should still be functional
    await expect(page.locator("h1")).toContainText("Ka$h");
    await expect(page.getByRole("button", { name: "Ajouter une dépense" })).toBeVisible();
  });
});
