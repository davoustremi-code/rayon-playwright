import { Page, Locator } from '@playwright/test';

// Back-office : la liste des produits
export class AdminProductsPage {
  // 1. Propriétés : la page + les locators
  readonly page: Page;
  readonly title: Locator;
  readonly searchInput: Locator;
  readonly filterButton: Locator;
  readonly newProductLink: Locator;
  readonly removedMessage: Locator;

  // 2. Constructeur : on définit les locators
  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    // la barre de recherche de l'admin, pas celle de la boutique
    this.searchInput = page.getByPlaceholder('Nom, référence, marque');
    this.filterButton = page.getByRole('button', { name: 'Filtrer' });
    this.newProductLink = page.getByRole('link', { name: 'Nouveau produit' });
    // message affiché dans la liste après « Retirer de la boutique »
    this.removedMessage = page.getByText('Produit retiré de la boutique (désactivé).');
  }

  // 3. Méthodes : les actions
  async goto() {
    await this.page.goto('/admin/produits.php');
  }

  async clickNewProduct() {
    await this.newProductLink.click();
  }

  async searchProduct(name: string) {
    await this.searchInput.fill(name);
    await this.filterButton.click();
  }

  // la ligne du tableau d'un produit, retrouvée avec son nom
  getProductRow(name: string) {
    return this.page.getByRole('row').filter({ hasText: name });
  }
}
