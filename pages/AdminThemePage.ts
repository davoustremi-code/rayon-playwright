import { Page, Locator } from '@playwright/test';

// Back-office : le choix du thème du site (Noël, Saint-Valentin, Pâques, Été, aucun décor...)
export class AdminThemePage {
  // 1. Propriétés : la page + les locators
  readonly page: Page;
  readonly title: Locator;
  readonly automaticRadio: Locator;
  readonly noneRadio: Locator;
  readonly christmasRadio: Locator;
  readonly valentineRadio: Locator;
  readonly easterRadio: Locator;
  readonly summerRadio: Locator;
  readonly backToSchoolRadio: Locator;
  readonly halloweenRadio: Locator;
  readonly saveButton: Locator;
  readonly successMessage: Locator;
  readonly currentTheme: Locator;

  // 2. Constructeur : on définit les locators
  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    this.automaticRadio = page.getByRole('radio', { name: 'Automatique' });
    this.noneRadio = page.getByRole('radio', { name: 'Aucun' });
    this.christmasRadio = page.getByRole('radio', { name: 'Noël' });
    this.valentineRadio = page.getByRole('radio', { name: 'Saint-Valentin' });
    this.easterRadio = page.getByRole('radio', { name: 'Pâques' });
    this.summerRadio = page.getByRole('radio', { name: 'Été' });
    this.backToSchoolRadio = page.getByRole('radio', { name: 'Rentrée' });
    this.halloweenRadio = page.getByRole('radio', { name: 'Halloween' });
    // exact: true car la bannière cookies a aussi un bouton « Enregistrer mes choix »
    this.saveButton = page.getByRole('button', { name: 'Enregistrer', exact: true });
    this.successMessage = page.getByText('Thème enregistré.');
    // le thème affiché en ce moment sur la boutique
    this.currentTheme = page.getByTestId('current-theme');
  }

  // 3. Méthodes : les actions
  async goto() {
    await this.page.goto('/admin/theme.php');
  }

  async saveAutomatic() {
    await this.automaticRadio.check();
    await this.saveButton.click();
  }

  async saveNone() {
    await this.noneRadio.check();
    await this.saveButton.click();
  }

  async saveChristmas() {
    await this.christmasRadio.check();
    await this.saveButton.click();
  }

  async saveValentine() {
    await this.valentineRadio.check();
    await this.saveButton.click();
  }

  async saveEaster() {
    await this.easterRadio.check();
    await this.saveButton.click();
  }

  async saveSummer() {
    await this.summerRadio.check();
    await this.saveButton.click();
  }

  async saveBackToSchool() {
    await this.backToSchoolRadio.check();
    await this.saveButton.click();
  }

  async saveHalloween() {
    await this.halloweenRadio.check();
    await this.saveButton.click();
  }
}
