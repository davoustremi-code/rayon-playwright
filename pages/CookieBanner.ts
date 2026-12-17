import { Page, Locator } from '@playwright/test';

// La bannière de cookies (en bas de page à la première visite) et la fenêtre « Vos préférences de cookies ».
export class CookieBanner {
  readonly page: Page;
  readonly banner: Locator;
  readonly bannerTitle: Locator;
  readonly acceptAllButton: Locator;
  readonly refuseAllButton: Locator;
  readonly customizeButton: Locator;
  // Fenêtre des préférences
  readonly preferencesDialog: Locator;
  readonly necessaryCheckbox: Locator;
  readonly analyticsCheckbox: Locator;
  readonly adsCheckbox: Locator;
  readonly saveChoicesButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.banner = page.getByRole('region', { name: 'Gestion des cookies' });
    this.bannerTitle = this.banner.getByText('On utilise quelques cookies');
    this.acceptAllButton = page.getByRole('button', { name: 'Tout accepter' });
    this.refuseAllButton = page.getByRole('button', { name: 'Tout refuser' });
    this.customizeButton = page.getByRole('button', { name: 'Personnaliser' });

    this.preferencesDialog = page.getByRole('dialog', { name: 'Vos préférences de cookies' });
    this.necessaryCheckbox = this.preferencesDialog.getByLabel('Nécessaires');
    this.analyticsCheckbox = this.preferencesDialog.getByLabel("Mesure d'audience");
    this.adsCheckbox = this.preferencesDialog.getByLabel('Publicité personnalisée');
    this.saveChoicesButton = this.preferencesDialog.getByRole('button', { name: 'Enregistrer mes choix' });
    this.cancelButton = this.preferencesDialog.getByRole('button', { name: 'Annuler' });
  }

  async acceptAll() {
    await this.acceptAllButton.click();
  }

  async refuseAll() {
    await this.refuseAllButton.click();
  }

  async customize() {
    await this.customizeButton.click();
  }

  async checkAnalytics() {
    await this.analyticsCheckbox.check();
  }

  async saveChoices() {
    await this.saveChoicesButton.click();
  }

  async cancel() {
    await this.cancelButton.click();
  }
}
