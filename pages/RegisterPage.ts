import { Page, Locator } from '@playwright/test';

export class RegisterPage {
  readonly page: Page;
  readonly title: Locator;
  readonly misterRadio: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly passwordConfirmInput: Locator;
  readonly termsCheckbox: Locator;
  readonly createAccountButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    this.misterRadio = page.getByLabel('Monsieur');
    this.firstNameInput = page.getByLabel('Prénom');
    this.lastNameInput = page.getByLabel('Nom', { exact: true });
    this.emailInput = page.getByLabel('Adresse e-mail');
    // exact: true car le bouton « Afficher le mot de passe » contient aussi « mot de passe »
    this.passwordInput = page.getByLabel('Mot de passe', { exact: true });
    this.passwordConfirmInput = page.getByLabel('Confirmer le mot de passe');
    this.termsCheckbox = page.getByRole('checkbox', { name: /conditions d'utilisation/ });
    this.createAccountButton = page.getByRole('button', { name: 'Créer mon compte' });
  }

  async goto() {
    await this.page.goto('/inscription.php');
  }

  async fillFirstName(firstName: string) {
    await this.firstNameInput.fill(firstName);
  }

  async fillLastName(lastName: string) {
    await this.lastNameInput.fill(lastName);
  }

  async fillEmail(email: string) {
    await this.emailInput.fill(email);
  }

  async fillPassword(password: string) {
    await this.passwordInput.fill(password);
    await this.passwordConfirmInput.fill(password);
  }

  async acceptTerms() {
    await this.termsCheckbox.check();
  }

  async clickCreateAccount() {
    await this.createAccountButton.click();
  }

  // remplit tout le formulaire et crée le compte (utilisé dans beaucoup de tests)
  async fillRegisterForm(firstName: string, lastName: string, email: string, password: string) {
    await this.misterRadio.check();
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.passwordConfirmInput.fill(password);
    await this.termsCheckbox.check();
    await this.createAccountButton.click();
  }
}
