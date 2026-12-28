import { Page, Locator } from '@playwright/test';

// Back-office : la page d'une commande (on l'ouvre depuis la liste « Commandes »)
export class AdminOrderPage {
  // 1. Propriétés : la page + les locators
  readonly page: Page;
  readonly title: Locator;
  readonly statusSelect: Locator;
  readonly notifyCheckbox: Locator;
  readonly updateButton: Locator;
  readonly successMessage: Locator;

  // 2. Constructeur : on définit les locators
  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    this.statusSelect = page.getByLabel('Nouveau statut');
    this.notifyCheckbox = page.getByLabel('Prévenir le client par e-mail');
    this.updateButton = page.getByRole('button', { name: 'Mettre à jour' });
    this.successMessage = page.getByText('Statut mis à jour :');
  }

  // 3. Méthodes : les actions
  // ouvre la liste des commandes puis clique sur la référence (ex. RY-2026-0003)
  async openOrder(reference: string) {
    await this.page.goto('/admin/commandes.php');
    await this.page.getByRole('link', { name: reference }).click();
  }

  async chooseShippedStatus() {
    await this.statusSelect.selectOption('Expédiée');
  }

  async choosePreparingStatus() {
    await this.statusSelect.selectOption('En préparation');
  }

  async chooseCancelledStatus() {
    await this.statusSelect.selectOption('Annulée');
  }

  async clickUpdate() {
    await this.updateButton.click();
  }
}
