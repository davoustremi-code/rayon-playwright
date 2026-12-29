import { Page, Locator } from '@playwright/test';

// Back-office : le tableau de bord (admin/)
export class AdminPage {
  // 1. Propriétés : la page + les locators
  readonly page: Page;
  readonly title: Locator;
  readonly adminBanner: Locator;
  readonly revenueLabel: Locator;
  readonly ordersLabel: Locator;
  readonly toShipLabel: Locator;
  readonly clientsLabel: Locator;
  readonly lastOrdersTitle: Locator;
  readonly lowStockTitle: Locator;

  // 2. Constructeur : on définit les locators
  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    this.adminBanner = page.getByText('Mode administrateur');
    // les 4 chiffres en haut de la page (exact: true car le menu a aussi « Commandes » et « Clients »)
    this.revenueLabel = page.getByText("chiffre d'affaires", { exact: true });
    this.ordersLabel = page.getByText('commandes', { exact: true });
    this.toShipLabel = page.getByText('à expédier', { exact: true });
    this.clientsLabel = page.getByText('clients', { exact: true });
    this.lastOrdersTitle = page.getByRole('heading', { name: 'Dernières commandes' });
    this.lowStockTitle = page.getByRole('heading', { name: 'Stock faible ou épuisé' });
  }

  // 3. Méthodes : les actions
  async goto() {
    await this.page.goto('/admin/');
  }
}
