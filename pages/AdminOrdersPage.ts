import { Page, Locator } from '@playwright/test';

// Back-office : la liste des commandes
export class AdminOrdersPage {
  // 1. Propriétés : la page + les locators
  readonly page: Page;
  readonly title: Locator;
  readonly statusFilter: Locator;
  readonly filterButton: Locator;
  readonly orderRows: Locator;

  // 2. Constructeur : on définit les locators
  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    this.statusFilter = page.getByLabel('Statut', { exact: true });
    this.filterButton = page.getByRole('button', { name: 'Filtrer' });
    // les lignes du tableau qui ont une référence (donc sans la ligne des titres)
    this.orderRows = page.getByRole('row').filter({ hasText: 'RY-' });
  }

  // 3. Méthodes : les actions
  async goto() {
    await this.page.goto('/admin/commandes.php');
  }

  async chooseDeliveredStatus() {
    await this.statusFilter.selectOption('Livrée');
  }

  async clickFilter() {
    await this.filterButton.click();
  }
}
