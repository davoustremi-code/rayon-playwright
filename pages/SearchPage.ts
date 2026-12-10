import { Page, Locator } from '@playwright/test';

// Page de résultats de recherche (recherche.php) : aussi « Tout le catalogue », « Promotions » et « Nouveautés »
export class SearchPage {
  readonly page: Page;
  readonly title: Locator;
  readonly productCount: Locator;
  readonly productCards: Locator;
  readonly productNames: Locator;
  readonly productBrands: Locator;
  readonly sortSelect: Locator;
  readonly noResultTitle: Locator;
  readonly spellingAdvice: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    this.productCount = page.getByRole('status');
    this.productCards = page.getByTestId('product-card');
    this.productNames = this.productCards.getByRole('heading', { level: 3 });
    this.productBrands = this.productCards.getByTestId('brand');
    this.sortSelect = page.getByLabel('Trier par');
    this.noResultTitle = page.getByRole('heading', { name: 'Aucun produit ne correspond' });
    this.spellingAdvice = page.getByText("Vérifiez l'orthographe ou essayez un terme plus général");
  }

  async goto() {
    await this.page.goto('/recherche.php');
  }
}
