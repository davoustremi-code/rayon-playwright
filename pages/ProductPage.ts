import { Page, Locator } from '@playwright/test';

export class ProductPage {
  readonly page: Page;
  readonly mainContent: Locator;
  readonly title: Locator;
  readonly reviewsLink: Locator;
  readonly price: Locator;
  readonly stockStatus: Locator;
  readonly addToCartButton: Locator;
  readonly addedToCartMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.mainContent = page.getByRole('main');
    this.title = page.getByRole('heading', { level: 1 });
    this.reviewsLink = page.getByRole('link', { name: /avis/ });
    this.price = page.getByTestId('product-price');
    this.stockStatus = page.getByTestId('stock-status');
    this.addToCartButton = page.getByRole('button', { name: 'Ajouter au panier' });
    // le message disparaît seul après 4 secondes : Playwright attend qu'il apparaisse
    this.addedToCartMessage = page.getByText('Ajouté au panier');
  }

  async addToCart() {
    await this.addToCartButton.click();
  }

  async goto(slug: string) {
    await this.page.goto('/produit.php?slug=' + slug);
  }

  // la marque change selon le produit, on la passe en paramètre
  getBrandLink(brand: string) {
    return this.page.getByRole('link', { name: brand, exact: true });
  }
}
