import type { Page } from "@playwright/test";

export class CartPage {
  constructor(private readonly page: Page) {}

  get productNames() {
    return this.page.locator('[data-test="inventory-item-name"]');
  }

  get badge() {
    return this.page.locator('[data-test="shopping-cart-badge"]');
  }

  async removeBackpack() {
    await this.page.locator('[data-test="remove-sauce-labs-backpack"]').click();
  }

  async checkout() {
    await this.page.locator('[data-test="checkout"]').click();
  }
}
