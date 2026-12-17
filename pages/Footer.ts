import { Page, Locator } from '@playwright/test';

// Le pied de page, présent sur toutes les pages : newsletter et liens d'information.
export class Footer {
  readonly page: Page;
  readonly footer: Locator;
  readonly newsletterInput: Locator;
  readonly subscribeButton: Locator;
  readonly manageCookiesButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.footer = page.getByRole('contentinfo');
    this.newsletterInput = page.getByLabel('E-mail pour la newsletter');
    this.subscribeButton = page.getByRole('button', { name: "S'inscrire" });
    this.manageCookiesButton = page.getByRole('button', { name: 'Gérer les cookies' });
  }

  // saisit l'adresse et clique sur « S'inscrire »
  async subscribeNewsletter(email: string) {
    await this.newsletterInput.fill(email);
    await this.subscribeButton.click();
  }

  async clickManageCookies() {
    await this.manageCookiesButton.click();
  }

  // un lien du pied de page par son texte exact, ex. « Mentions légales »
  async clickLink(name: string) {
    await this.footer.getByRole('link', { name: name, exact: true }).click();
  }
}
