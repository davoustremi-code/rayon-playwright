import { Page, Locator } from '@playwright/test';

export class AccountPage {
  readonly page: Page;
  readonly title: Locator;
  readonly successMessage: Locator;
  readonly favoritesTitle: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1, name: 'Mon compte' });
    this.successMessage = page.getByRole('status');
    this.favoritesTitle = page.getByRole('heading', { level: 2, name: 'Mes favoris' });
  }

  async goto() {
    await this.page.goto('/compte.php');
  }

  // une rubrique du compte : 'commandes', 'informations', 'adresses', 'favoris'
  async gotoSection(section: string) {
    await this.page.goto('/compte.php?section=' + section);
  }
}
