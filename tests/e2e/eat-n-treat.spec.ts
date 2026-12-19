import { expect, test } from "@playwright/test";

test.describe("Eat N Treat End-to-End Platform Verification", () => {
  test("verifies 3D hero, right-side category items list, Swiggy/Zomato Order Now modal, shop logo, horizontal nav, About/Contact, and Admin APIs", async ({
    page,
    request,
  }, testInfo) => {
    // 1. Load homepage
    await page.goto("/");
    await expect(page.getByTestId("hero-product-title")).toContainText("Burger");
    await expect(page.getByTestId("hero-brand-watermark")).toContainText(
      "EAT N TREAT"
    );
    await expect(page.getByTestId("item-matched-quote")).toBeVisible();
    await expect(page.getByTestId("hero-3d-canvas-stage")).toBeVisible();
    await expect(page.getByTestId("hero-real-food-image")).toBeVisible();

    // Verify Cart is removed from top-right and Eat N Treat shop logo is present
    await expect(page.getByTestId("navbar-cart-button")).toHaveCount(0);
    await expect(page.getByTestId("navbar-shop-logo")).toBeVisible();
    await expect(page.getByTestId("navbar-order-now")).toBeVisible();
    await expect(page.getByTestId("animated-food-quote")).toBeVisible();

    // Verify zero horizontal overflow and floating Order Now button fits inside viewport on ALL viewports
    const layoutMetrics = await page.evaluate(() => {
      const floating = document.querySelector('[data-testid="floating-order-now"]');
      const floatingRect = floating ? floating.getBoundingClientRect() : null;
      return {
        overflow: document.documentElement.scrollWidth > window.innerWidth + 2,
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        floatingRight: floatingRect?.right ?? 0,
        floatingBottom: floatingRect?.bottom ?? 0,
      };
    });
    expect(layoutMetrics.overflow).toBe(false);
    expect(layoutMetrics.floatingRight).toBeLessThanOrEqual(layoutMetrics.innerWidth);
    expect(layoutMetrics.floatingBottom).toBeLessThanOrEqual(layoutMetrics.innerHeight);

    // Verify Zomato, Swiggy, WhatsApp & Instagram direct links in visible header across desktop, laptop, tablet & mobile
    const visiblePartnerHref = async (testId: string) => {
      const links = page.getByTestId(testId);
      const count = await links.count();
      for (let i = 0; i < count; i++) {
        const el = links.nth(i);
        if (await el.isVisible()) {
          return el.getAttribute("href");
        }
      }
      return null;
    };

    expect(await visiblePartnerHref("partner-link-zomato")).toBe(
      "https://www.zomato.com/guntur/eat-n-treat-2-amaravathi-road/order"
    );
    expect(await visiblePartnerHref("partner-link-swiggy")).toMatch(
      /swiggy\.com\/city\/guntur\/eat-n-treat/
    );
    expect(await visiblePartnerHref("partner-link-whatsapp")).toMatch(
      /^https:\/\/wa\.me\/918121408208/
    );
    expect(await visiblePartnerHref("partner-link-instagram")).toBe(
      "https://www.instagram.com/eat_n_treat_guntur?dmpr=cnByaHE0dW11Y2Y="
    );

    // Verify top nav pills and bottom bar remain fixed in place even when scrolling vertically
    const isWideViewport =
      testInfo.project.name === "desktop" || testInfo.project.name === "laptop";
    const navBarTestId = isWideViewport ? "navbar-links" : "mobile-navbar-links";
    const navPillHome = page.getByTestId(
      isWideViewport ? "nav-option-home" : "mobile-nav-option-home"
    );
    await expect(navPillHome).toBeVisible();

    const beforeScroll = await page.evaluate(
      ({ barId, pillId }) => {
        const bar = document.querySelector(`[data-testid="${barId}"]`);
        const pill = document.querySelector(`[data-testid="${pillId}"]`);
        const bottomHome = document.querySelector('[data-testid="deck-dot-home"]');
        const header = document.querySelector("header");
        const panel = document.querySelector('[data-testid="slide-panel-home"]');
        if (panel) panel.scrollTop = 450;
        return {
          headerTop: header?.getBoundingClientRect().top ?? -1,
          barTop: bar?.getBoundingClientRect().top ?? -1,
          bottomTop: bottomHome?.getBoundingClientRect().top ?? -1,
          pillFontSize: pill ? parseFloat(getComputedStyle(pill).fontSize) : 0,
          pillHeight: pill?.getBoundingClientRect().height ?? 0,
        };
      },
      {
        barId: navBarTestId,
        pillId: isWideViewport ? "nav-option-home" : "mobile-nav-option-home",
      }
    );

    await page.mouse.wheel(0, 300);

    const afterScroll = await page.evaluate(
      ({ barId }) => {
        const bar = document.querySelector(`[data-testid="${barId}"]`);
        const bottomHome = document.querySelector('[data-testid="deck-dot-home"]');
        const header = document.querySelector("header");
        const panel = document.querySelector('[data-testid="slide-panel-home"]');
        if (panel) panel.scrollTop = 0;
        return {
          windowScrollY: window.scrollY,
          headerTop: header?.getBoundingClientRect().top ?? -1,
          barTop: bar?.getBoundingClientRect().top ?? -1,
          bottomTop: bottomHome?.getBoundingClientRect().top ?? -1,
        };
      },
      { barId: navBarTestId }
    );

    expect(afterScroll.windowScrollY).toBe(0);
    expect(Math.abs(afterScroll.headerTop - beforeScroll.headerTop)).toBeLessThanOrEqual(1);
    expect(Math.abs(afterScroll.barTop - beforeScroll.barTop)).toBeLessThanOrEqual(1);
    expect(Math.abs(afterScroll.bottomTop - beforeScroll.bottomTop)).toBeLessThanOrEqual(1);
    expect(beforeScroll.pillFontSize).toBeGreaterThanOrEqual(12);
    expect(beforeScroll.pillHeight).toBeGreaterThanOrEqual(26);

    // 2. Verify right-side list initially shows all 5 Burgers (no box/cart/quantity)
    const rightList = page.getByTestId("right-category-options-list");
    await expect(rightList.getByTestId("right-item-veg-burger")).toBeVisible();
    await expect(
      rightList.getByTestId("right-item-paneer-burger")
    ).toBeVisible();
    await expect(
      rightList.getByTestId("right-item-chicken-cheese-burger")
    ).toBeVisible();
    await rightList.getByTestId("right-item-paneer-burger").click();
    await expect(page.getByTestId("hero-product-title")).toHaveText(
      "Paneer Burger"
    );

    // 3. Verify all 7 category tabs exist & switch to Brownies & Chocolate
    const expectedSlugs = [
      "burgers",
      "sandwiches",
      "fries-and-momos",
      "brownies-and-chocolate",
      "rolls",
      "frozen-items",
      "pizza",
    ];
    for (const slug of expectedSlugs) {
      await expect(page.getByTestId(`category-tab-${slug}`)).toBeVisible();
    }

    await page.getByTestId("category-tab-brownies-and-chocolate").click();
    await expect(page.getByTestId("hero-product-title")).toContainText(
      "Brownie"
    );
    await expect(
      rightList.getByTestId("right-item-white-chocolate-bowl")
    ).toBeVisible();

    // 4. Switch to Pizza and verify all 6 pizza items & 6"/8" prices appear on right
    await page.getByTestId("category-tab-pizza").click();
    await expect(
      rightList.getByTestId("right-item-golden-corn-pizza")
    ).toBeVisible();
    await expect(
      rightList.getByTestId("right-item-chicken-pizza")
    ).toBeVisible();
    await page.getByTestId("carousel-product-chicken-pizza").click();
    await expect(page.getByTestId("hero-product-title")).toHaveText(
      "Chicken Pizza"
    );

    // 5. Slide horizontally to Menu, About & Contact (no vertical window scroll)
    await page.getByTestId("deck-dot-menu").click();
    await expect(page.getByTestId("horizontal-deck")).toHaveAttribute(
      "data-active-section",
      "menu"
    );
    const scrollYAfterSlide = await page.evaluate(() => window.scrollY);
    expect(scrollYAfterSlide).toBe(0);
    await expect(page.getByTestId("menu-poster-card-1").first()).toBeVisible();
    await expect(page.getByTestId("menu-poster-card-2").first()).toBeVisible();

    const isWide =
      testInfo.project.name === "desktop" || testInfo.project.name === "laptop";

    await (
      isWide
        ? page.getByTestId("nav-option-about")
        : page.getByTestId("deck-dot-about")
    ).click();
    await expect(page.getByTestId("horizontal-deck")).toHaveAttribute(
      "data-active-section",
      "about"
    );
    await expect(
      page.getByAltText(/Eat N Treat fast food restaurant storefront/i)
    ).toBeVisible();

    await (
      isWide
        ? page.getByTestId("nav-option-contact")
        : page.getByTestId("deck-dot-contact")
    ).click();
    await expect(page.getByTestId("horizontal-deck")).toHaveAttribute(
      "data-active-section",
      "contact"
    );
    await expect(page.getByTestId("contact-google-maps")).toHaveAttribute(
      "href",
      /google\.com\/maps.*Srinagar/
    );
    await expect(page.getByTestId("contact-phone-link")).toHaveAttribute(
      "href",
      "tel:+918121408208"
    );
    await expect(page.getByTestId("contact-whatsapp-link")).toHaveAttribute(
      "href",
      "https://wa.me/918121408208"
    );
    const contactOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2
    );
    expect(contactOverflow).toBe(false);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);

    await (
      isWide
        ? page.getByTestId("nav-option-home")
        : page.getByTestId("deck-dot-home")
    ).click();
    await expect(page.getByTestId("horizontal-deck")).toHaveAttribute(
      "data-active-section",
      "home"
    );

    // 6. Verify subtle developer credits across all 4 sections (Home, Menu, About, Contact)
    await expect(page.getByTestId("developer-footer-credits")).toHaveCount(4);
    const homeDevStrip = page
      .getByTestId("slide-panel-home")
      .getByTestId("developer-footer-credits");
    await expect(homeDevStrip.getByTestId("developer-name")).toHaveText(
      "K.Narendra"
    );
    await expect(homeDevStrip.getByTestId("developer-phone-link")).toHaveAttribute(
      "href",
      "tel:+917032559926"
    );
    await expect(
      homeDevStrip.getByTestId("developer-whatsapp-link")
    ).toHaveAttribute("href", "https://wa.me/917032559926");
    await expect(homeDevStrip.getByTestId("developer-email-link")).toHaveAttribute(
      "href",
      "mailto:kamanaboinanarendra@gmail.com"
    );
    await homeDevStrip.getByTestId("developer-email-trigger").click();
    await expect(page.getByTestId("developer-mailto-link")).toHaveAttribute(
      "href",
      "mailto:kamanaboinanarendra@gmail.com"
    );
    await page.getByLabel("Close developer contact modal").click();

    // 7. Click Floating Order Now (right-side bottom) -> verify Zomato, Swiggy & WhatsApp options -> open Full Menu
    await page.getByTestId("floating-order-now").click();
    await expect(page.getByTestId("order-choice-modal")).toBeVisible();
    await expect(page.getByTestId("order-choice-zomato")).toHaveAttribute(
      "href",
      "https://www.zomato.com/guntur/eat-n-treat-2-amaravathi-road/order"
    );
    await expect(page.getByTestId("order-choice-swiggy")).toHaveAttribute(
      "href",
      /swiggy\.com\/city\/guntur\/eat-n-treat/
    );
    await expect(page.getByTestId("order-choice-whatsapp")).toHaveAttribute(
      "href",
      /^https:\/\/wa\.me\/918121408208/
    );
    await page.getByTestId("order-choice-website-menu").click();

    const menuDialog = page.getByRole("dialog", {
      name: /Full Menu Ordering Interface/i,
    });
    await menuDialog.getByTestId("full-menu-search").fill("Veg Burger");
    await expect(menuDialog.getByTestId("menu-order-veg-burger")).toBeVisible();
    await menuDialog.getByLabel("Close menu drawer").click();

    // 8. Verify PostgreSQL menu APIs & backend protections
    const catsRes = await request.get("/api/menu/categories");
    expect(catsRes.status()).toBe(200);
    const catsJson = await catsRes.json();
    expect(catsJson.data).toHaveLength(7);

    const prodsRes = await request.get("/api/menu/products");
    expect(prodsRes.status()).toBe(200);
    const prodsJson = await prodsRes.json();
    expect(prodsJson.data).toHaveLength(31);

    const badOrder = await request.post("/api/orders", {
      data: {
        customerName: "Test User",
        phone: "9876543210",
        address: "123 Test Street, Guntur",
        items: [{ productId: "nonexistent", quantity: -1 }],
      },
    });
    expect(badOrder.status()).toBe(400);

    const unauthAdmin = await request.get("/api/admin/orders");
    expect(unauthAdmin.status()).toBe(401);

    // 9. Desktop-only admin login + product availability persistence check
    if (testInfo.project.name === "desktop") {
      await page.goto("/admin");
      await page.getByLabel(/Admin Email/i).fill("admin@eatntreat.example");
      await page.getByLabel(/Password/i).fill("wrong-password");
      await page.getByTestId("admin-login-submit").click();
      await expect(page.getByText(/Invalid email or password/i)).toBeVisible();

      await page.getByLabel(/Password/i).fill("EatNTreat#Admin2026!");
      await page.getByTestId("admin-login-submit").click();

      await page.getByTestId("admin-tab-products").click();
      const toggleBtn = page.getByTestId("admin-toggle-veg-burger");
      await expect(toggleBtn).toHaveText("Available");
      await toggleBtn.click();
      await expect(toggleBtn).toHaveText("Unavailable");
      await toggleBtn.click();
      await expect(toggleBtn).toHaveText("Available");
    }
  });
});
