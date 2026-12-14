import { Page, Locator } from '@playwright/test';

export class AccountPage {
  readonly page: Page;
  readonly title: Locator;
  readonly successMessage: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1, name: 'Mon compte' });
    this.successMessage = page.getByRole('status');
    this.logoutButton = page.getByRole('main').getByRole('button', { name: 'Se déconnecter' });
  }

  async goto() {
    await this.page.goto('/compte.php');
  }

  async logout() {
    await this.logoutButton.click();
  }
}
