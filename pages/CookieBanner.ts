import { Page, Locator } from '@playwright/test';

export class CookieBanner {
  readonly page: Page;
  readonly acceptAllButton: Locator;
  readonly refuseAllButton: Locator;
  readonly customizeButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.acceptAllButton = page.getByRole('button', { name: 'Tout accepter' });
    this.refuseAllButton = page.getByRole('button', { name: 'Tout refuser' });
    this.customizeButton = page.getByRole('button', { name: 'Personnaliser' });
  }

  async acceptAll() {
    await this.acceptAllButton.click();
  }

  async refuseAll() {
    await this.refuseAllButton.click();
  }
}
