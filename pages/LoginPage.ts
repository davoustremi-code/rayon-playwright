import { Page, Locator } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly title: Locator;
  readonly redirectMessage: Locator;
  readonly rememberMeCheckbox: Locator;
  readonly createAccountLink: Locator;
  readonly forgotPasswordLink: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    // ce message s'affiche seulement quand on est renvoyé vers la connexion (page réservée aux clients)
    this.redirectMessage = page.getByText('Connectez-vous pour accéder à cette page.');
    this.emailInput = page.getByLabel('Adresse e-mail');
    // exact: true car le bouton « Afficher le mot de passe » contient aussi « mot de passe »
    this.passwordInput = page.getByLabel('Mot de passe', { exact: true });
    // un bouton, car l'en-tête contient un lien « Se connecter »
    this.loginButton = page.getByRole('button', { name: 'Se connecter' });
    this.errorMessage = page.getByRole('alert');
    // message vert, par exemple après un changement de mot de passe
    this.successMessage = page.getByRole('status');
    this.rememberMeCheckbox = page.getByLabel('Rester connecté');
    this.createAccountLink = page.getByRole('main').getByRole('link', { name: 'Créer mon compte' });
    this.forgotPasswordLink = page.getByRole('link', { name: 'Mot de passe oublié ?' });
  }

  async goto() {
    await this.page.goto('/connexion.php');
  }

  // la connexion avec une page de retour (paramètre redirect), comme quand on vient d'une page réservée
  async gotoWithRedirect(redirect: string) {
    await this.page.goto('/connexion.php?redirect=' + redirect);
  }

  async fillEmail(email: string) {
    await this.emailInput.fill(email);
  }

  async fillPassword(password: string) {
    await this.passwordInput.fill(password);
  }

  async clickLogin() {
    await this.loginButton.click();
  }

  async checkRememberMe() {
    await this.rememberMeCheckbox.check();
  }

  async goToCreateAccount() {
    await this.createAccountLink.click();
  }

  async goToForgotPassword() {
    await this.forgotPasswordLink.click();
  }

  // remplit le formulaire et se connecte (utilisé dans beaucoup de tests)
  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
