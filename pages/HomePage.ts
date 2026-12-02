import { Page, Locator } from '@playwright/test';

export class HomePage {
  readonly page: Page;
  readonly mainTitle: Locator;
  readonly promosButton: Locator;
  readonly newProductsButton: Locator;
  readonly heroText: Locator;
  readonly quickAccessMenu: Locator;
  readonly quickAccessTiles: Locator;
  readonly quickAccessIcons: Locator;
  readonly highTechTile: Locator;

  constructor(page: Page) {
    this.page = page;
    this.mainTitle = page.getByRole('heading', { level: 1 });
    this.heroText = page.getByText('139 produits choisis dans huit rayons');
    // exact: true car « Toutes les promos » et « Voir toutes les nouveautés » existent aussi
    this.promosButton = page.getByRole('link', { name: 'Voir les promos', exact: true });
    this.newProductsButton = page.getByRole('link', { name: 'Les nouveautés', exact: true });
    this.quickAccessMenu = page.getByRole('navigation', { name: 'Accès rapide' });
    this.quickAccessTiles = this.quickAccessMenu.getByRole('link');
    // les icônes des tuiles sont des dessins (svg), pas des images
    this.quickAccessIcons = this.quickAccessMenu.locator('svg');
    // pas le compteur dans le nom : il change si un produit est ajouté
    this.highTechTile = this.quickAccessMenu.getByRole('link', { name: 'High-tech' });
  }

  async goto() {
    await this.page.goto('/');
  }

  async goToPromos() {
    await this.promosButton.click();
  }

  async goToHighTechTile() {
    await this.highTechTile.click();
  }
}
