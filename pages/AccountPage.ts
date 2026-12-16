import { Page, Locator } from '@playwright/test';

export class AccountPage {
  readonly page: Page;
  readonly mainContent: Locator;
  readonly title: Locator;
  readonly successMessage: Locator;
  readonly favoritesTitle: Locator;
  readonly newsletterCheckbox: Locator;
  // rubrique « Mes commandes »
  readonly orderDetailLinks: Locator;
  readonly noOrderTitle: Locator;
  // détail d'une commande
  readonly orderStatus: Locator;

  constructor(page: Page) {
    this.page = page;
    this.mainContent = page.getByRole('main');
    // exact: true car le titre de l'inscription « Créer mon compte » contient aussi « mon compte »
    this.title = page.getByRole('heading', { level: 1, name: 'Mon compte', exact: true });
    this.successMessage = page.getByRole('status');
    this.favoritesTitle = page.getByRole('heading', { level: 2, name: 'Mes favoris' });
    // rubrique « Mes informations »
    this.newsletterCheckbox = page.getByLabel('Recevoir la newsletter');
    // un lien « Détail » par commande, nommé « Voir la commande RY-... »
    this.orderDetailLinks = page.getByRole('link', { name: 'Voir la commande' });
    this.noOrderTitle = page.getByRole('heading', { name: 'Aucune commande pour le moment' });
    this.orderStatus = page.getByTestId('order-status');
  }

  async goto() {
    await this.page.goto('/compte.php');
  }

  // une rubrique du compte : 'commandes', 'informations', 'adresses', 'favoris'
  async gotoSection(section: string) {
    await this.page.goto('/compte.php?section=' + section);
  }

  // le détail d'une commande à partir de sa référence (ex. RY-2026-0006)
  async gotoOrder(reference: string) {
    await this.page.goto('/compte.php?section=commande&ref=' + reference);
  }
}
