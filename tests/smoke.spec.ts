import { test, expect, type Page } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { InventoryPage } from "../pages/InventoryPage";
import { CartPage } from "../pages/CartPage";
import { CheckoutPage } from "../pages/CheckoutPage";

async function openCartWithTwoProducts(page: Page) {
  const login = new LoginPage(page);
  await login.open();
  await login.loginAs("standard_user", "secret_sauce");

  const inventory = new InventoryPage(page);
  await inventory.addBackpackAndBikeLight();
  await inventory.openCart();

  return new CartPage(page);
}

test("ST01 - Đăng nhập thành công", async ({ page }) => {
  const login = new LoginPage(page);
  await login.open();
  await login.loginAs("standard_user", "secret_sauce");

  const inventory = new InventoryPage(page);
  await expect(page).toHaveURL(/\/inventory\.html$/);
  await expect(inventory.title).toHaveText("Products");
});

test("ST02 - Tài khoản bị khóa", async ({ page }) => {
  const login = new LoginPage(page);
  await login.open();
  await login.loginAs("locked_out_user", "secret_sauce");

  await expect(login.error).toContainText(
    "Sorry, this user has been locked out.",
  );
});

test("ST03 - Sai mật khẩu", async ({ page }) => {
  const login = new LoginPage(page);
  await login.open();
  await login.loginAs("standard_user", "wrong_password");

  await expect(login.error).toContainText(
    "Username and password do not match any user in this service",
  );
});

test("ST04 - Sắp xếp giá thấp đến cao", async ({ page }) => {
  const login = new LoginPage(page);
  await login.open();
  await login.loginAs("standard_user", "secret_sauce");

  const inventory = new InventoryPage(page);
  await expect(inventory.title).toHaveText("Products");
  await inventory.sortPriceLowToHigh();

  await expect
    .poll(async () => {
      const labels = await inventory.prices.allTextContents();
      const prices = labels.map((label) =>
        Number(label.replace("$", "").trim()),
      );

      return (
        prices.length > 1 &&
        prices.every(Number.isFinite) &&
        prices.every(
          (price, index) => index === 0 || prices[index - 1] <= price,
        )
      );
    })
    .toBe(true);
});

test("ST05 - Thêm hai sản phẩm vào giỏ", async ({ page }) => {
  const login = new LoginPage(page);
  await login.open();
  await login.loginAs("standard_user", "secret_sauce");

  const inventory = new InventoryPage(page);
  await inventory.addBackpackAndBikeLight();
  await expect(inventory.cartBadge).toHaveText("2");

  await inventory.openCart();
  const cart = new CartPage(page);

  await expect(cart.productNames).toHaveText([
    "Sauce Labs Backpack",
    "Sauce Labs Bike Light",
  ]);
});

test("ST06 - Xóa sản phẩm khỏi giỏ", async ({ page }) => {
  const cart = await openCartWithTwoProducts(page);
  await cart.removeBackpack();

  await expect(cart.productNames).toHaveText(["Sauce Labs Bike Light"]);
  await expect(cart.badge).toHaveText("1");
});

test("ST07 - Thanh toán thiếu Postal Code", async ({ page }) => {
  const cart = await openCartWithTwoProducts(page);
  await cart.checkout();

  const checkout = new CheckoutPage(page);
  await checkout.fillCustomerInfo("An", "Nguyen", "");

  await expect(checkout.firstName).toHaveValue("An");
  await expect(checkout.lastName).toHaveValue("Nguyen");
  await expect(checkout.postalCode).toHaveValue("");

  await checkout.continue();

  await expect(checkout.error).toHaveText("Error: Postal Code is required");
});

test("ST08 - Mua hàng đầu cuối", async ({ page }) => {
  const cart = await openCartWithTwoProducts(page);
  await cart.checkout();

  const checkout = new CheckoutPage(page);
  await checkout.fillCustomerInfo("An", "Nguyen", "700000");
  await checkout.continue();

  await expect(checkout.subtotal).toHaveText("Item total: $39.98");
  await expect(checkout.tax).toHaveText("Tax: $3.20");
  await expect(checkout.total).toHaveText("Total: $43.18");

  await checkout.finish();
  await expect(checkout.confirmation).toHaveText("Thank you for your order!");
});
