import { Page, Locator } from '@playwright/test';

// Back-office (admin/) : pour l'instant seulement l'ouverture du tableau de bord
export class AdminPage {
  readonly page: Page;
  readonly title: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
  }

  async goto() {
    await this.page.goto('/admin/');
  }
}
