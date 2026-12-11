import { expect, test, type Locator, type Page } from "@playwright/test";
import { properties } from "../lib/properties";
import { offers } from "../data/offers";
import { cities } from "../data/locations";

/* ---------- helpers ---------- */

const usd = (n: number) =>
  new Intl.NumberFormat("es-UY", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

const norm = (s: string | null) => (s ?? "").replace(/\s+/g, " ").trim();
const count = (pred: (p: (typeof properties)[number]) => boolean) => properties.filter(pred).length;
const TOTAL = properties.length;
const PAGE = 12;

/** Collect console errors and uncaught exceptions for the whole test. */
function watchConsole(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
}

async function expectNoHorizontalOverflow(page: Page) {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(scroll, "page must not scroll horizontally").toBeLessThanOrEqual(client);
}

/** Record layout shifts NOT caused by user input (i.e. real CLS). */
async function recordLayoutShift(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __cls: number };
    w.__cls = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
        if (!e.hadRecentInput) w.__cls += e.value;
      }
    }).observe({ type: "layout-shift", buffered: false });
  });
}
const layoutShift = (page: Page) => page.evaluate(() => (window as unknown as { __cls: number }).__cls);

async function dayFromToday(page: Page, n: number) {
  return page.evaluate((offset) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    const p = (x: number) => String(x).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }, n);
}

/** Click a day in a calendar, paging forward through months as needed. */
async function pickDay(calendar: Locator, iso: string) {
  const day = calendar.locator(`button[data-date="${iso}"]`);
  await expect(calendar.locator("button[data-date]").first()).toBeVisible(); // mounted after hydration
  for (let i = 0; i < 3 && !(await day.isVisible()); i++) {
    await calendar.getByRole("button", { name: "Mes siguiente" }).click();
    await calendar.page().waitForTimeout(450);
  }
  await day.click();
}

async function waitForImages(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(async () => {
    const imgs = Array.from(document.images).filter((i) => {
      const r = i.getBoundingClientRect();
      return r.width > 0 && r.top < innerHeight && r.bottom > 0;
    });
    await Promise.all(imgs.map((i) => (i.complete ? null : new Promise((r) => (i.onload = i.onerror = r)))));
  });
}

const SLUG = "apartamento-faro-la-paloma"; // US$ 130/noche, limpieza 40, bloqueado +3..+5, oferta desde 5 noches
const TITLE = "Apartamento con vista al faro";
const PRICE = 130;
const CLEANING = 40;

/* ---------- catalog ---------- */

test.describe("Catálogo", () => {
  test("carga limpio, paginado de 12 en 12 y sin desbordamiento", async ({ page }, info) => {
    const errors = watchConsole(page);
    await page.goto("/");

    await expect(page.getByTestId("catalog-title")).toHaveText("Costa de Rocha");
    await expect(page.getByTestId("results-count")).toHaveText(`${TOTAL} alojamientos`);
    const cards = page.getByTestId("property-card");
    await expect(cards).toHaveCount(Math.min(PAGE, TOTAL));
    await expect(cards.first()).toContainText("US$");

    if (info.project.name === "desktop") {
      const ys = await cards.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
      expect(new Set(ys).size, "3 columns × 4 rows").toBe(4);
    }

    const pagination = page.getByTestId("pagination");
    await expect(pagination).toBeVisible();
    await expect(page.getByTestId("pagination-range")).toHaveText(`Mostrando 1–${PAGE} de ${TOTAL}`);
    await expect(pagination.getByRole("button", { name: "Página anterior" })).toBeDisabled();
    await expectNoHorizontalOverflow(page);

    if (info.project.name === "desktop") {
      await waitForImages(page);
      await page.screenshot({ path: "screenshots/apple-home-desktop.png" });
    }

    await pagination.getByRole("button", { name: "Página siguiente" }).click();
    await expect(cards).toHaveCount(TOTAL - PAGE);
    await expect(page.getByTestId("pagination-range")).toHaveText(
      `Mostrando ${PAGE + 1}–${TOTAL} de ${TOTAL}`,
    );
    await expect(pagination.getByRole("button", { name: "Página 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await pagination.getByRole("button", { name: "Página 1" }).click();
    await expect(cards).toHaveCount(PAGE);

    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("solo Rocha: sin referencias a España", async ({ page }) => {
    await page.goto("/");
    expect(cities.map((c) => c.slug)).toEqual(["rocha"]);
    expect(properties.every((p) => p.citySlug === "rocha")).toBe(true);
    const text = await page.locator("body").innerText();
    expect(text).not.toMatch(/Madrid|Barcelona|Málaga|España|€/);
  });

  test("filtra por los balnearios de Rocha sin saltos de diseño", async ({ page }) => {
    const errors = watchConsole(page);
    await page.goto("/");
    const cards = page.getByTestId("property-card");
    await expect(cards).toHaveCount(PAGE);
    await waitForImages(page);
    await recordLayoutShift(page);
    const title = page.getByTestId("catalog-title");

    await page.getByTestId("segment-zone").click();
    const panel = page.getByTestId("panel-zone");
    await expect(panel).toBeVisible();

    // Zones west to east.
    await expect(panel.getByRole("button").locator("visible=true")).toHaveText([
      "Todas las zonas",
      "La Paloma",
      "La Pedrera",
      "El Palenque",
      "Cabo Polonio",
      "Barra de Valizas",
      "Aguas Dulces",
      "Punta del Diablo",
    ]);

    await panel.getByRole("button", { name: "Punta del Diablo" }).click();
    await expect(cards).toHaveCount(count((p) => p.zoneSlug === "punta-del-diablo"));
    await expect(title).toHaveText("Punta del Diablo");
    await expect(page.getByTestId("location-eyebrow")).toHaveText("Rocha, Uruguay");
    await expect(page.getByTestId("zone-description")).toContainText("Playa de la Viuda");
    await expect(page.getByTestId("segment-zone")).toContainText("Punta del Diablo");

    await panel.getByRole("button", { name: "La Pedrera" }).click();
    await expect(cards).toHaveCount(count((p) => p.zoneSlug === "la-pedrera"));
    await expect(title).toHaveText("La Pedrera");

    await panel.getByRole("button", { name: "La Paloma" }).click();
    await expect(cards).toHaveCount(count((p) => p.zoneSlug === "la-paloma"));

    await panel.getByRole("button", { name: "Cabo Polonio" }).click();
    await expect(page.getByTestId("empty-state")).toBeVisible();

    await panel.getByRole("button", { name: "Todas las zonas" }).click();
    await expect(cards).toHaveCount(PAGE);
    await expect(title).toHaveText("Costa de Rocha");
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();

    // Guests, with boundary states.
    await page.getByTestId("segment-guests").click();
    const plus = page.getByTestId("panel-guests").getByRole("button", { name: "Añadir huésped" });
    const minus = page.getByTestId("panel-guests").getByRole("button", { name: "Quitar huésped" });
    await expect(minus).toBeDisabled();
    for (let i = 0; i < 6; i++) await plus.click();
    await expect(page.getByTestId("guest-count")).toHaveText("7");
    await expect(page.getByTestId("results-count")).toHaveText(`${count((p) => p.guests >= 7)} alojamientos`);
    await plus.click();
    await expect(plus).toBeDisabled();

    await page.waitForTimeout(600);
    expect(await layoutShift(page), "cumulative layout shift").toBeLessThan(0.1);
    await expectNoHorizontalOverflow(page);
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("navegación superior: categorías, inicio de sesión y buscador centrado", async ({ page }, info) => {
    const errors = watchConsole(page);
    await page.goto("/");
    const cards = page.getByTestId("property-card");
    await expect(cards).toHaveCount(PAGE);

    const nav = page.getByRole("navigation", { name: "Categorías" }).locator("visible=true");
    await expect(nav).toHaveCount(1);
    await expect(nav.getByRole("button")).toHaveText([
      "Todos",
      "Casas",
      "Apartamentos",
      "Experiencias",
      "Servicios",
    ]);
    await expect(nav.locator("svg")).toHaveCount(5);

    // Underwater navy surface, white ink, frosted white search bar.
    const header = page.locator("header").first();
    await expect(header).toHaveCSS("color", "rgb(255, 255, 255)");
    expect(await header.evaluate((el) => getComputedStyle(el).backgroundImage)).toContain("ocean-underwater");
    const toolbar = page.getByRole("toolbar", { name: "Filtros" });
    expect(await toolbar.evaluate((el) => getComputedStyle(el).backdropFilter)).toContain("blur");

    await nav.getByRole("button", { name: "Casas" }).click();
    await expect(page.getByTestId("results-count")).toHaveText(
      `${count((p) => p.type === "casa")} alojamientos`,
    );
    await nav.getByRole("button", { name: "Apartamentos" }).click();
    await expect(cards).toHaveCount(count((p) => p.type === "apartamento"));
    await nav.getByRole("button", { name: "Experiencias" }).click();
    await expect(page.getByTestId("coming-soon")).toBeVisible();
    await expect(cards).toHaveCount(0);
    await nav.getByRole("button", { name: "Todos" }).click();
    await expect(cards).toHaveCount(PAGE);

    const bar = (await page.getByTestId("filter-bar").boundingBox())!;
    const navBox = (await nav.boundingBox())!;
    expect(bar.y).toBeGreaterThan(navBox.y + navBox.height - 1);
    const vw = page.viewportSize()!.width;
    expect(Math.abs(bar.x + bar.width / 2 - vw / 2)).toBeLessThan(2);
    if (info.project.name === "desktop") expect(bar.width).toBeGreaterThan(700);

    // Sign-in: top right, on the content edge.
    const signIn = page.getByTestId("sign-in");
    await expect(signIn).toContainText("Iniciar sesión");
    await expect(signIn.locator("svg")).toHaveCount(1);
    const box = (await signIn.boundingBox())!;
    const inset = vw >= 768 ? 48 : vw >= 640 ? 24 : 12; // mobile padding is halved
    const edge = vw >= 1280 ? (vw + 1280) / 2 - inset : vw - inset;
    expect(Math.abs(box.x + box.width - edge)).toBeLessThan(2);
    expect(box.y).toBeLessThan(40);
    await signIn.click();
    await expect(page).toHaveURL(/\/acceso$/);
    await expect(page.getByRole("heading", { name: "Cuentas de huésped" })).toBeVisible();

    await expectNoHorizontalOverflow(page);
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("hero de ofertas: 5 diapositivas y enlace a la oferta", async ({ page }) => {
    const errors = watchConsole(page);
    await page.goto("/");
    const hero = page.getByTestId("offers-hero");
    await expect(hero).toBeVisible();
    expect((await hero.boundingBox())!.height).toBeLessThanOrEqual(420);

    const index = page.getByTestId("offer-index");
    expect(offers).toHaveLength(5);
    await expect(index).toHaveText("1 / 5");
    await hero.getByRole("button", { name: "Oferta siguiente" }).click();
    await expect(index).toHaveText("2 / 5");
    await expect(page.getByTestId("offer-slide")).toContainText(offers[1].title);
    await hero.getByRole("button", { name: "Oferta anterior" }).click();
    await hero.getByRole("button", { name: "Oferta anterior" }).click();
    await expect(index).toHaveText("5 / 5");

    await page.getByTestId("offer-cta").click();
    await expect(page).toHaveURL(new RegExp(`/property/${offers[4].propertySlug}$`));
    await expect(page.getByTestId("offer-hint").locator("visible=true").first()).toContainText(
      `−${offers[4].percent}%`,
    );
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("destinos de verano: slider horizontal que filtra el catálogo", async ({ page }) => {
    const errors = watchConsole(page);
    await page.goto("/");
    const summer = page.getByTestId("summer");
    await summer.scrollIntoViewIfNeeded();
    expect(await summer.getByTestId("destination-card").count()).toBe(7);
    expect(await page.getByTestId("summer-track").evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(
      true,
    );

    await summer.getByRole("button", { name: /Punta del Diablo/ }).click();
    await expect(page.getByTestId("catalog-title")).toHaveText("Punta del Diablo");
    await expect(page.getByTestId("property-card")).toHaveCount(
      count((p) => p.zoneSlug === "punta-del-diablo"),
    );
    await expectNoHorizontalOverflow(page);
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("navega a la ficha de un alojamiento", async ({ page }) => {
    const errors = watchConsole(page);
    await page.goto("/");
    await page.getByTestId("property-card").filter({ hasText: TITLE }).click();
    await expect(page).toHaveURL(new RegExp(`/property/${SLUG}$`));
    await expect(page.getByRole("heading", { level: 1, name: TITLE })).toBeVisible();
    await expectNoHorizontalOverflow(page);
    expect(errors, errors.join("\n")).toEqual([]);
  });
});

/* ---------- footer ---------- */

test.describe("Pie de página", () => {
  test("mismo fondo que la navegación, columnas en orden y fila legal", async ({ page }, info) => {
    const errors = watchConsole(page);
    for (const path of ["/", `/property/${SLUG}`]) {
      await page.goto(path);
      const footer = page.getByTestId("site-footer");
      await footer.scrollIntoViewIfNeeded();
      await expect(footer).toBeVisible();

      const header = page.locator("header").first();
      const style = (l: Locator, prop: "backgroundColor" | "backgroundImage") =>
        l.evaluate((el, p) => getComputedStyle(el)[p], prop);
      expect(await style(footer, "backgroundColor")).toBe(await style(header, "backgroundColor"));
      expect(await style(footer, "backgroundImage")).toContain("ocean-underwater");
      await expect(footer).toHaveCSS("color", "rgb(255, 255, 255)");

      // Brand → Social → Navigation → Contact.
      const cols = footer.locator("[data-footer-col]");
      expect(await cols.evaluateAll((els) => els.map((e) => e.getAttribute("data-footer-col")))).toEqual([
        "brand",
        "social",
        "navigation",
        "contact",
      ]);
      const boxes = await cols.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()));
      for (let i = 1; i < boxes.length; i++) {
        if (info.project.name === "desktop") expect(boxes[i].left).toBeGreaterThan(boxes[i - 1].left);
        else expect(boxes[i].top).toBeGreaterThan(boxes[i - 1].top);
      }

      for (const label of ["Instagram", "Facebook", "WhatsApp", "YouTube"]) {
        await expect(footer.getByRole("link", { name: label, exact: true })).toBeVisible();
      }
      await expect(page.getByTestId("footer-phone")).toHaveText("091 028 324");
      await expect(page.getByTestId("footer-phone").locator("span")).toHaveCSS(
        "font-variant-numeric",
        "tabular-nums",
      );
      await expect(footer).toContainText("Punta del Este, Maldonado, Uruguay");

      const legal = page.getByTestId("footer-legal");
      await expect(legal).toContainText("© 2026 Rentado. Todos los derechos reservados.");
      await expect(legal.getByRole("link", { name: "Política de privacidad" })).toHaveAttribute(
        "href",
        "/privacidad",
      );
      await expect(legal.getByRole("link", { name: "Términos de uso" })).toHaveAttribute("href", "/terminos");
      await expectNoHorizontalOverflow(page);
    }

    await page.getByTestId("footer-admin").click();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole("heading", { level: 1, name: "Administración" })).toBeVisible();
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("todas las rutas del pie existen", async ({ page }) => {
    for (const path of [
      "/privacidad",
      "/terminos",
      "/admin",
      "/zonas",
      "/como-reservar",
      "/preguntas-frecuentes",
    ]) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(200);
      await expect(page.locator("h1")).toBeVisible();
      await expectNoHorizontalOverflow(page);
    }
  });
});

/* ---------- property ---------- */

test.describe("Ficha del alojamiento", () => {
  test("la galería abre un lightbox navegable con teclado", async ({ page }, info) => {
    const errors = watchConsole(page);
    await page.goto(`/property/${SLUG}`);

    await page.getByTestId("open-lightbox").click();
    const lightbox = page.getByTestId("lightbox");
    await expect(lightbox).toBeVisible();
    const counter = page.getByTestId("lightbox-counter");
    await expect(counter).toHaveText("1 / 5");

    if (info.project.name === "desktop") {
      await page.keyboard.press("ArrowRight");
      await expect(counter).toHaveText("2 / 5");
      await page.keyboard.press("ArrowRight");
      await expect(counter).toHaveText("3 / 5");
      await page.keyboard.press("ArrowLeft");
      await expect(counter).toHaveText("2 / 5");
      await page.keyboard.press("ArrowLeft");
      await page.keyboard.press("ArrowLeft");
      await expect(counter).toHaveText("5 / 5");
      await page.keyboard.press("Escape");
    } else {
      await page.getByTestId("lightbox-close").click();
    }
    await expect(lightbox).toBeHidden();
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("alojamientos similares en un slider horizontal", async ({ page }) => {
    const errors = watchConsole(page);
    await page.goto("/property/casa-la-viuda");
    const similar = page.getByTestId("similar");
    await similar.scrollIntoViewIfNeeded();
    await expect(similar.getByRole("heading", { name: "Alojamientos similares" })).toBeVisible();
    const cards = similar.getByTestId("property-card");
    expect(await cards.count()).toBeGreaterThanOrEqual(4);
    await expect(cards.first()).toContainText("Punta del Diablo"); // same zone first
    await expect(cards.filter({ hasText: "Casa de madera frente a La Viuda" })).toHaveCount(0);
    expect(await page.getByTestId("similar-track").evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(
      true,
    );
    await expectNoHorizontalOverflow(page);
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("calendario, carrito en vivo y reserva completa", async ({ page }, info) => {
    const errors = watchConsole(page);
    await page.goto(`/property/${SLUG}`);
    const desktop = info.project.name === "desktop";

    const from = await dayFromToday(page, 6);
    const to = await dayFromToday(page, 9);
    const blocked = await dayFromToday(page, 4);
    const nights = 3;
    const total = PRICE * nights + CLEANING;

    let scope: Locator;
    if (desktop) {
      scope = page.getByTestId("booking-panel");
      await expect(scope.getByTestId("reserve-cta")).toBeDisabled();
    } else {
      await expect(page.getByTestId("mobile-bar")).toBeVisible();
      await page.getByTestId("mobile-reserve").click();
      scope = page.getByTestId("sheet");
      await expect(scope).toBeVisible();
    }
    const calendar = scope.getByTestId("calendar");

    await expect(calendar.locator("button[data-date]").first()).toBeVisible();
    const blockedBtn = calendar.locator(`button[data-date="${blocked}"]`);
    if (await blockedBtn.isVisible()) {
      await expect(blockedBtn).toBeDisabled();
      await expect(blockedBtn).toHaveCSS("text-decoration-line", "line-through");
    }

    await pickDay(calendar, from);
    await expect(scope.getByTestId("field-llegada")).not.toHaveText("Añadir");
    await pickDay(calendar, to);
    await expect(scope.getByTestId("field-salida")).not.toHaveText("Añadir");

    const totalEl = scope.getByTestId("total");
    await expect(totalEl).toHaveAttribute("data-value", String(total));
    await expect.poll(async () => norm(await totalEl.textContent())).toBe(norm(usd(total)));
    await expect(scope.getByTestId("subtotal")).toHaveAttribute("data-value", String(PRICE * nights));
    await expect(scope.getByTestId("price-summary")).toContainText(`× ${nights} noches`);
    await expect(scope.getByTestId("discount")).toHaveCount(0); // offer starts at 5 nights
    expect(await totalEl.evaluate((el) => getComputedStyle(el).fontVariantNumeric)).toContain("tabular-nums");

    if (desktop) {
      await page.waitForTimeout(600);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(300);
      await waitForImages(page);
      await page.screenshot({ path: "screenshots/apple-property-desktop.png", fullPage: true });
      await scope.getByTestId("reserve-cta").click();
    } else {
      await scope.getByTestId("sheet-reserve-cta").click();
    }

    const sheet = page.getByTestId("sheet");
    const form = sheet.getByTestId("checkout-form");
    await expect(form).toBeVisible();
    await expect(sheet.getByTestId("order-recap")).toContainText("3 noches");

    await form.getByTestId("submit-reservation").click();
    await expect(form.getByRole("alert")).toHaveCount(3);

    await form.getByLabel("Nombre y apellidos").fill("Lucía Fernández");
    await form.getByLabel("WhatsApp o teléfono").fill("099 123 456");
    await form.getByLabel("Correo electrónico").fill("lucia@correo.com.uy");
    await form.getByLabel("Nota de llegada (opcional)").fill("Llegamos hacia las 18:00.");
    await expect(form.getByRole("alert")).toHaveCount(0);
    await form.getByTestId("submit-reservation").click();

    const confirmation = sheet.getByTestId("confirmation");
    await expect(confirmation).toBeVisible();
    await expect(confirmation).toContainText("Reserva solicitada");
    await expect(confirmation).toContainText("Gracias, Lucía");
    await expect(confirmation.getByTestId("reservation-ref")).toHaveText(/^RT-[A-Z0-9]{6}$/);
    expect(norm(await confirmation.textContent())).toContain(norm(usd(total)));

    await sheet.getByTestId("done").click();
    await expect(sheet).toBeHidden();

    if (!desktop) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(400);
      await waitForImages(page);
      await page.screenshot({ path: "screenshots/apple-property-mobile.png" });
    }

    await expectNoHorizontalOverflow(page);
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("la oferta especial se aplica en el carrito", async ({ page }, info) => {
    const errors = watchConsole(page);
    const offer = offers.find((o) => o.propertySlug === "casa-la-barranca")!;
    const p = properties.find((x) => x.slug === offer.propertySlug)!;
    await page.goto(`/property/${p.slug}`);

    let scope: Locator;
    if (info.project.name === "desktop") scope = page.getByTestId("booking-panel");
    else {
      await page.getByTestId("mobile-reserve").click();
      scope = page.getByTestId("sheet");
    }
    const calendar = scope.getByTestId("calendar");
    let start = 1; // first free run of minNights
    while (Array.from({ length: offer.minNights }, (_, i) => start + i).some((d) => p.blocked.includes(d)))
      start++;
    await pickDay(calendar, await dayFromToday(page, start));
    await pickDay(calendar, await dayFromToday(page, start + offer.minNights));

    const subtotal = p.price * offer.minNights;
    const discount = Math.round((subtotal * offer.percent) / 100);
    const total = subtotal - discount + p.cleaning;
    await expect(scope.getByTestId("discount")).toBeVisible();
    await expect
      .poll(async () => norm(await scope.getByTestId("discount").textContent()))
      .toBe(norm(`−${usd(discount)}`));
    await expect(scope.getByTestId("total")).toHaveAttribute("data-value", String(total));
    await expect
      .poll(async () => norm(await scope.getByTestId("total").textContent()))
      .toBe(norm(usd(total)));
    expect(errors, errors.join("\n")).toEqual([]);
  });
});
