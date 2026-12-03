import { Page, Locator } from '@playwright/test';

// Une seule adresse pour 3 écrans : la demande du lien, le message « Vérifiez votre boîte mail »
// et le formulaire « Nouveau mot de passe » (quand on arrive avec le lien reçu par e-mail).
export class ForgotPasswordPage {
  readonly page: Page;
  readonly title: Locator;
  // Écran 1 : demander un lien
  readonly emailInput: Locator;
  readonly sendLinkButton: Locator;
  // Écran 2 : lien envoyé
  readonly sentMessage: Locator;
  // Écran 3 : choisir un nouveau mot de passe
  readonly newPasswordInput: Locator;
  readonly passwordConfirmInput: Locator;
  readonly savePasswordButton: Locator;
  // Lien expiré ou inventé
  readonly expiredMessage: Locator;
  readonly askNewLinkButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });

    this.emailInput = page.getByLabel('Adresse e-mail');
    this.sendLinkButton = page.getByRole('button', { name: 'Envoyer le lien' });

    this.sentMessage = page.getByRole('status');

    this.newPasswordInput = page.getByLabel('Nouveau mot de passe');
    this.passwordConfirmInput = page.getByLabel('Confirmer le mot de passe');
    this.savePasswordButton = page.getByRole('button', { name: 'Enregistrer le mot de passe' });

    this.expiredMessage = page.getByRole('alert');
    this.askNewLinkButton = page.getByRole('link', { name: 'Demander un nouveau lien' });
  }

  async goto() {
    await this.page.goto('/mot-de-passe-oublie.php');
  }

  // ouvre la page avec un jeton écrit à la main (ex. un faux jeton)
  async gotoWithToken(token: string) {
    await this.page.goto('/mot-de-passe-oublie.php?token=' + token);
  }

  // ouvre le lien complet reçu dans l'e-mail
  async openResetLink(resetLink: string) {
    await this.page.goto(resetLink);
  }

  async fillEmail(email: string) {
    await this.emailInput.fill(email);
  }

  async clickSendLink() {
    await this.sendLinkButton.click();
  }

  // saisit l'e-mail et envoie la demande (utilisé dans beaucoup de tests)
  async askResetLink(email: string) {
    await this.emailInput.fill(email);
    await this.sendLinkButton.click();
  }

  // saisit le nouveau mot de passe, sa confirmation, puis enregistre
  async saveNewPassword(newPassword: string, passwordConfirm: string) {
    await this.newPasswordInput.fill(newPassword);
    await this.passwordConfirmInput.fill(passwordConfirm);
    await this.savePasswordButton.click();
  }
}
