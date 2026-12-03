import { Page, Locator } from '@playwright/test';

export class AccountPage {
  readonly page: Page;
  readonly title: Locator;
  readonly successMessage: Locator;
  readonly favoritesTitle: Locator;
  readonly newsletterCheckbox: Locator;

  constructor(page: Page) {
    this.page = page;
    // exact: true car le titre de l'inscription « Créer mon compte » contient aussi « mon compte »
    this.title = page.getByRole('heading', { level: 1, name: 'Mon compte', exact: true });
    this.successMessage = page.getByRole('status');
    this.favoritesTitle = page.getByRole('heading', { level: 2, name: 'Mes favoris' });
    // rubrique « Mes informations »
    this.newsletterCheckbox = page.getByLabel('Recevoir la newsletter');
  }

  async goto() {
    await this.page.goto('/compte.php');
  }

  // une rubrique du compte : 'commandes', 'informations', 'adresses', 'favoris'
  async gotoSection(section: string) {
    await this.page.goto('/compte.php?section=' + section);
  }
}
