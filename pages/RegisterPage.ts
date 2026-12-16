import { Page, Locator } from '@playwright/test';

export class RegisterPage {
  readonly page: Page;
  readonly title: Locator;
  readonly errorSummary: Locator;
  readonly madameRadio: Locator;
  readonly misterRadio: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly showPasswordButton: Locator;
  readonly hidePasswordButton: Locator;
  readonly passwordRules: Locator;
  readonly lengthRule: Locator;
  readonly upperCaseRule: Locator;
  readonly digitRule: Locator;
  readonly passwordConfirmInput: Locator;
  readonly birthdateInput: Locator;
  readonly newsletterCheckbox: Locator;
  readonly termsCheckbox: Locator;
  readonly createAccountButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    // encadré rouge en haut du formulaire : « 6 champs sont à corriger. »
    this.errorSummary = page.getByRole('alert');
    this.madameRadio = page.getByLabel('Madame');
    this.misterRadio = page.getByLabel('Monsieur');
    this.firstNameInput = page.getByLabel('Prénom');
    this.lastNameInput = page.getByLabel('Nom', { exact: true });
    this.emailInput = page.getByLabel('Adresse e-mail');
    // exact: true car le bouton « Afficher le mot de passe » contient aussi « mot de passe »
    this.passwordInput = page.getByLabel('Mot de passe', { exact: true });
    // le même bouton œil change de nom quand on clique dessus
    this.showPasswordButton = page.getByRole('button', { name: 'Afficher le mot de passe' });
    this.hidePasswordButton = page.getByRole('button', { name: 'Masquer le mot de passe' });
    // les 3 règles sous le mot de passe, qui passent en vert pendant la saisie
    this.passwordRules = page.getByRole('list', { name: 'Règles du mot de passe' });
    this.lengthRule = this.passwordRules.getByText('8 caractères minimum');
    this.upperCaseRule = this.passwordRules.getByText('1 majuscule');
    this.digitRule = this.passwordRules.getByText('1 chiffre');
    this.passwordConfirmInput = page.getByLabel('Confirmer le mot de passe');
    this.birthdateInput = page.getByLabel('Date de naissance');
    this.newsletterCheckbox = page.getByLabel('Je souhaite recevoir la newsletter Rayon');
    this.termsCheckbox = page.getByRole('checkbox', { name: /conditions d'utilisation/ });
    this.createAccountButton = page.getByRole('button', { name: 'Créer mon compte' });
  }

  async goto() {
    await this.page.goto('/inscription.php');
  }

  async chooseMister() {
    await this.misterRadio.check();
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

  // remplit le mot de passe et sa confirmation avec la même valeur
  async fillPassword(password: string) {
    await this.passwordInput.fill(password);
    await this.passwordConfirmInput.fill(password);
  }

  // remplit seulement le premier champ (pour voir les règles changer en direct)
  async typePassword(password: string) {
    await this.passwordInput.fill(password);
  }

  async fillPasswordConfirm(passwordConfirm: string) {
    await this.passwordConfirmInput.fill(passwordConfirm);
  }

  // date au format AAAA-MM-JJ (ex. 2011-12-03)
  async fillBirthdate(birthdate: string) {
    await this.birthdateInput.fill(birthdate);
  }

  async checkNewsletter() {
    await this.newsletterCheckbox.check();
  }

  async clickShowPassword() {
    await this.showPasswordButton.click();
  }

  async clickHidePassword() {
    await this.hidePasswordButton.click();
  }

  async acceptTerms() {
    await this.termsCheckbox.check();
  }

  async clickCreateAccount() {
    await this.createAccountButton.click();
  }

  // remplit civilité, prénom, nom, e-mail et mot de passe, sans cocher les conditions ni valider
  // (utilisé dans les tests d'erreur, où on change ensuite une seule donnée)
  async fillRegisterFields(firstName: string, lastName: string, email: string, password: string) {
    await this.misterRadio.check();
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.passwordConfirmInput.fill(password);
  }

  // remplit tout le formulaire et crée le compte (utilisé dans beaucoup de tests)
  async fillRegisterForm(firstName: string, lastName: string, email: string, password: string) {
    await this.fillRegisterFields(firstName, lastName, email, password);
    await this.termsCheckbox.check();
    await this.createAccountButton.click();
  }
}
