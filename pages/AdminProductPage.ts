import { Page, Locator } from '@playwright/test';

// Back-office : le formulaire d'un produit (création et modification)
export class AdminProductPage {
  // 1. Propriétés : la page + les locators
  readonly page: Page;
  readonly title: Locator;
  readonly nameInput: Locator;
  readonly brandInput: Locator;
  readonly subCategorySelect: Locator;
  readonly priceInput: Locator;
  readonly stockInput: Locator;
  readonly shortDescriptionInput: Locator;
  readonly onlineCheckbox: Locator;
  readonly saveButton: Locator;
  readonly removeButton: Locator;
  readonly successMessage: Locator;
  readonly createdMessage: Locator;

  // 2. Constructeur : on définit les locators
  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    this.nameInput = page.getByLabel('Nom', { exact: true });
    this.brandInput = page.getByLabel('Marque', { exact: true });
    this.subCategorySelect = page.getByLabel('Sous-rayon');
    this.priceInput = page.getByLabel('Prix (€)');
    this.stockInput = page.getByLabel('Stock', { exact: true });
    this.shortDescriptionInput = page.getByLabel('Accroche');
    this.onlineCheckbox = page.getByLabel('En ligne');
    // exact: true car la bannière cookies a aussi un bouton « Enregistrer mes choix »
    this.saveButton = page.getByRole('button', { name: 'Enregistrer', exact: true });
    this.removeButton = page.getByRole('button', { name: 'Retirer de la boutique' });
    this.successMessage = page.getByText('Produit enregistré.');
    this.createdMessage = page.getByText('Produit créé.');
  }

  // 3. Méthodes : les actions
  // l'id du produit dans l'admin, ex. 35 pour le Vase en grès Terra
  async goto(productId: number) {
    await this.page.goto('/admin/produit.php?id=' + productId);
  }

  async fillProductForm(name: string, brand: string, subCategory: string, price: string, stock: string, shortDescription: string) {
    await this.nameInput.fill(name);
    await this.brandInput.fill(brand);
    await this.subCategorySelect.selectOption(subCategory);
    await this.priceInput.fill(price);
    await this.stockInput.fill(stock);
    await this.shortDescriptionInput.fill(shortDescription);
  }

  // la case « En ligne » est cochée par défaut pour un nouveau produit
  async uncheckOnline() {
    await this.onlineCheckbox.uncheck();
  }

  async checkOnline() {
    await this.onlineCheckbox.check();
  }

  async clickSave() {
    await this.saveButton.click();
  }

  // une fenêtre de confirmation s'ouvre : il faut l'accepter dans le test
  async clickRemove() {
    await this.removeButton.click();
  }

  // change le prix sans enregistrer
  async fillPrice(price: string) {
    await this.priceInput.fill(price);
  }

  async updateStock(stock: string) {
    await this.stockInput.fill(stock);
    await this.saveButton.click();
  }
}
