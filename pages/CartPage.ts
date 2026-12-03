import { Page, Locator } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  readonly title: Locator;
  readonly emptyCartTitle: Locator;
  readonly discoverProductsLink: Locator;
  readonly cartLines: Locator;
  readonly lineTotals: Locator;
  readonly quantityInputs: Locator;
  readonly continueShoppingLink: Locator;
  readonly clearCartButton: Locator;
  readonly checkoutButton: Locator;
  // récapitulatif à droite
  readonly summary: Locator;
  readonly subtotal: Locator;
  readonly discount: Locator;
  readonly total: Locator;
  // code promo
  readonly couponInput: Locator;
  readonly applyCouponButton: Locator;
  readonly removeCouponButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    this.emptyCartTitle = page.getByRole('heading', { name: 'Votre panier est vide' });
    this.discoverProductsLink = page.getByRole('link', { name: 'Découvrir les produits' });
    this.cartLines = page.getByTestId('cart-line');
    this.lineTotals = page.getByTestId('line-total');
    this.quantityInputs = page.getByRole('spinbutton', { name: 'Quantité' });
    this.continueShoppingLink = page.getByRole('link', { name: 'Continuer mes achats' });
    this.clearCartButton = page.getByRole('button', { name: 'Vider le panier' });
    this.checkoutButton = page.getByRole('link', { name: 'Passer la commande' });

    this.summary = page.getByTestId('cart-summary');
    this.subtotal = page.getByTestId('summary-subtotal');
    this.discount = page.getByTestId('summary-discount');
    this.total = page.getByTestId('summary-total');

    this.couponInput = page.getByLabel('Code promo');
    this.applyCouponButton = page.getByRole('button', { name: 'Appliquer' });
    this.removeCouponButton = page.getByRole('button', { name: 'Retirer' });
  }

  async goto() {
    await this.page.goto('/panier.php');
  }

  async clickCheckout() {
    await this.checkoutButton.click();
  }

  getLine(productName: string) {
    return this.cartLines.filter({ hasText: productName });
  }

  async increaseQuantity(productName: string) {
    await this.getLine(productName).getByRole('button', { name: 'Augmenter la quantité' }).click();
  }

  async decreaseQuantity(productName: string) {
    await this.getLine(productName).getByRole('button', { name: 'Diminuer la quantité' }).click();
  }

  async removeLine(productName: string) {
    await this.page.getByRole('button', { name: 'Supprimer ' + productName + ' du panier' }).click();
  }

  async clickClearCart() {
    await this.clearCartButton.click();
  }

  async continueShopping() {
    await this.continueShoppingLink.click();
  }

  // saisit le code puis clique sur « Appliquer » (utilisé dans tous les tests de codes promo)
  async applyCoupon(code: string) {
    await this.couponInput.fill(code);
    await this.applyCouponButton.click();
  }

  async removeCoupon() {
    await this.removeCouponButton.click();
  }
}
