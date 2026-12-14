import { Page, Locator } from '@playwright/test';

export class AdminProductPage {
  // 1. Propriétés : la page + les locators
  readonly page: Page;
  readonly stockInput: Locator;
  readonly saveButton: Locator;
  readonly successMessage: Locator;

  // 2. Constructeur : on définit les locators
  constructor(page: Page) {
    this.page = page;
    this.stockInput = page.getByLabel('Stock', { exact: true });
    // exact: true car la bannière cookies a aussi un bouton « Enregistrer mes choix »
    this.saveButton = page.getByRole('button', { name: 'Enregistrer', exact: true });
    this.successMessage = page.getByText('Produit enregistré.');
  }

  // 3. Méthodes : les actions
  // l'id du produit dans l'admin, ex. 35 pour le Vase en grès Terra
  async goto(productId: number) {
    await this.page.goto('/admin/produit.php?id=' + productId);
  }

  async updateStock(stock: string) {
    await this.stockInput.fill(stock);
    await this.saveButton.click();
  }
}
