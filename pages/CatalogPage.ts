import { Page, Locator } from '@playwright/test';

export class CatalogPage {
  readonly page: Page;
  readonly title: Locator;
  readonly productCount: Locator;
  readonly productCards: Locator;
  readonly breadcrumbItems: Locator;
  readonly subCategories: Locator;
  readonly allChip: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    this.productCount = page.getByRole('status');
    this.productCards = page.getByTestId('product-card');
    this.breadcrumbItems = page.getByRole('navigation', { name: "Fil d'Ariane" }).getByRole('listitem');
    this.subCategories = page.getByRole('navigation', { name: 'Sous-rayons' });
    this.allChip = this.subCategories.getByRole('link', { name: 'Tout', exact: true });
  }

  async goto(rayon: string) {
    await this.page.goto('/rayon.php?c=' + rayon);
  }
}
