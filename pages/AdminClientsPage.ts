import { Page, Locator } from '@playwright/test';

// Back-office : la liste des clients
export class AdminClientsPage {
  // 1. Propriétés : la page + les locators
  readonly page: Page;
  readonly title: Locator;
  readonly successMessage: Locator;

  // 2. Constructeur : on définit les locators
  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    this.successMessage = page.getByText('Statut du compte modifié.');
  }

  // 3. Méthodes : les actions
  async goto() {
    await this.page.goto('/admin/clients.php');
  }

  // la ligne du tableau d'un client, retrouvée avec son e-mail
  getClientRow(email: string) {
    return this.page.getByRole('row').filter({ hasText: email });
  }

  // exact: true car « Débloquer » contient aussi « bloquer »
  async blockClient(email: string) {
    await this.getClientRow(email).getByRole('button', { name: 'Bloquer', exact: true }).click();
  }

  async unblockClient(email: string) {
    await this.getClientRow(email).getByRole('button', { name: 'Débloquer', exact: true }).click();
  }
}
