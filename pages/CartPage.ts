import { Page, Locator } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  readonly cartLines: Locator;
  readonly summary: Locator;
  readonly subtotal: Locator;
  readonly total: Locator;
  readonly checkoutButton: Locator;
  readonly title: Locator;
  readonly quantityInputs: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    this.quantityInputs = page.getByRole('spinbutton', { name: 'Quantité' });
    this.cartLines = page.getByTestId('cart-line');
    this.summary = page.getByTestId('cart-summary');
    this.subtotal = page.getByTestId('summary-subtotal');
    this.total = page.getByTestId('summary-total');
    this.checkoutButton = page.getByRole('link', { name: 'Passer la commande' });
  }

  async goto() {
    await this.page.goto('/panier.php');
  }

  async clickCheckout() {
    await this.checkoutButton.click();
  }
}
