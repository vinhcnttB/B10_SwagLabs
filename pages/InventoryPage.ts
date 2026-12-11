import type { Page } from "@playwright/test";

export class InventoryPage {
  constructor(private readonly page: Page) {}

  get title() {
    return this.page.locator('[data-test="title"]');
  }

  get prices() {
    return this.page.locator('[data-test="inventory-item-price"]');
  }

  get cartBadge() {
    return this.page.locator('[data-test="shopping-cart-badge"]');
  }

  async sortPriceLowToHigh() {
    await this.page
      .locator('[data-test="product-sort-container"]')
      .selectOption("lohi");
  }

  async addBackpackAndBikeLight() {
    await this.page
      .locator('[data-test="add-to-cart-sauce-labs-backpack"]')
      .click();
    await this.page
      .locator('[data-test="add-to-cart-sauce-labs-bike-light"]')
      .click();
  }

  async openCart() {
    await this.page.locator('[data-test="shopping-cart-link"]').click();
  }
}
