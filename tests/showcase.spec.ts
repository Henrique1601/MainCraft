import { test, expect } from "@playwright/test";

test.describe("MainCraft Showcase 3D", () => {
  test("renders hero, 3D carousels, modal live preview, filters and zero console errors", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("pageerror", (err) => consoleErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/", { waitUntil: "domcontentloaded" });

    // 1. Hero
    await expect(
      page.getByRole("heading", {
        name: /Todos os meus projetos no ar, em um só lugar/i,
      })
    ).toBeVisible();

    // 2. Carrosséis 3D (3 seções)
    await expect(
      page.getByRole("heading", {
        name: /Produtos Digitais & Inteligência Artificial/i,
      })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: /Sites Comerciais & Vitrine de Marcas/i,
      })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: /Utilitários, PWAs & Ferramentas de Campo/i,
      })
    ).toBeVisible();

    // Avançar o primeiro carrossel 3D
    const nextBtn = page
      .getByRole("button", { name: "Próximo projeto" })
      .first();
    await nextBtn.click();

    // 3. Modal + Live Preview + Escape
    await page
      .locator('[data-active="true"]')
      .first()
      .getByRole("button", { name: "Resumo" })
      .click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    const liveBtn = dialog.getByRole("button", { name: "Ao vivo" });
    if (await liveBtn.isVisible()) {
      await liveBtn.click();
      await expect(dialog.locator("iframe")).toBeVisible();
      await dialog.getByRole("button", { name: "Modo Mobile" }).click();
    }

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    // 4. Catálogo: busca, filtro e ordenação
    const searchInput = page.getByPlaceholder("Buscar projeto ou tag...");
    await searchInput.fill("FrameCraft");
    await expect(
      page.getByRole("heading", { name: /FrameCraft Studio/i }).first()
    ).toBeVisible();

    await searchInput.fill("");
    const sortSelect = page.getByLabel("Ordenar projetos");
    await sortSelect.selectOption("az");
    await expect(sortSelect).toHaveValue("az");

    expect(consoleErrors).toEqual([]);
  });
});
