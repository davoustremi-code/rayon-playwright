import { Page, Locator } from '@playwright/test';

// Les pages d'information (FAQ, livraison, CGV, mentions légales...) et la page d'erreur 404.
export class InfoPage {
  readonly page: Page;
  readonly title: Locator;
  readonly sectionTitles: Locator;
  // Page d'erreur 404
  readonly errorCode: Locator;
  readonly errorTitle: Locator;
  readonly backHomeButton: Locator;
  readonly browseCatalogButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    this.sectionTitles = page.getByRole('main').getByRole('heading', { level: 2 });
    this.errorCode = page.getByText('404', { exact: true });
    this.errorTitle = page.getByRole('heading', { level: 1, name: 'Ce rayon est vide' });
    // exact: true car le logo s'appelle « Rayon, retour à l'accueil »
    this.backHomeButton = page.getByRole('link', { name: "Retour à l'accueil", exact: true });
    this.browseCatalogButton = page.getByRole('link', { name: 'Parcourir le catalogue' });
  }

  // le nom de la page tel qu'il est écrit dans l'adresse, ex. 'cgv', 'faq'
  async goto(pageName: string) {
    await this.page.goto('/page.php?p=' + pageName);
  }

  // FAQ : une question est un bloc qu'on ouvre ou ferme en cliquant dessus
  async clickQuestion(question: string) {
    await this.page.getByText(question, { exact: true }).click();
  }

  async clickBackHome() {
    await this.backHomeButton.click();
  }

  async clickBrowseCatalog() {
    await this.browseCatalogButton.click();
  }
}
