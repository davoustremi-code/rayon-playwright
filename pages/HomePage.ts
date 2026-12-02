import { Page, Locator } from '@playwright/test';

export class HomePage {
  readonly page: Page;
  readonly mainTitle: Locator;
  readonly promosButton: Locator;
  readonly newProductsButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.mainTitle = page.getByRole('heading', { level: 1 });
    // exact: true car « Toutes les promos » et « Voir toutes les nouveautés » existent aussi
    this.promosButton = page.getByRole('link', { name: 'Voir les promos', exact: true });
    this.newProductsButton = page.getByRole('link', { name: 'Les nouveautés', exact: true });
  }

  async goto() {
    await this.page.goto('/');
  }
}
