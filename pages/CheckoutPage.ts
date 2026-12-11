import type { Page } from "@playwright/test";

export class CheckoutPage {
  constructor(private readonly page: Page) {}

  get firstName() {
    return this.page.locator('[data-test="firstName"]');
  }

  get lastName() {
    return this.page.locator('[data-test="lastName"]');
  }

  get postalCode() {
    return this.page.locator('[data-test="postalCode"]');
  }

  async fillCustomerInfo(
    firstName: string,
    lastName: string,
    postalCode: string,
  ) {
    await this.firstName.fill(firstName);
    await this.lastName.fill(lastName);
    await this.postalCode.fill(postalCode);
  }

  async continue() {
    await this.page.locator('[data-test="continue"]').click();
  }

  async finish() {
    await this.page.locator('[data-test="finish"]').click();
  }

  get error() {
    return this.page.locator('[data-test="error"]');
  }

  get subtotal() {
    return this.page.locator('[data-test="subtotal-label"]');
  }

  get tax() {
    return this.page.locator('[data-test="tax-label"]');
  }

  get total() {
    return this.page.locator('[data-test="total-label"]');
  }

  get confirmation() {
    return this.page.locator('[data-test="complete-header"]');
  }
}
